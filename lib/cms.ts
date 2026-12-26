// lib/cms.ts
//
// Texter från Flowen CMS. Används bara på servern, i sidor med
// `export const revalidate = 60`. Sidans egna texter är alltid reserv.
//
//   const cms = await getCmsFields('miljo')
//   cmsText(cms, 'hero.rubrik', 'Miljö & HSE')
//
// Så hanteras fel i getCmsFields:
//   404                  avstängt i Flowen: inga fält, sidan visar kodens text.
//   annat fel vid bygge  inga fält, sidan byggs med kodens text.
//   annat fel i drift    kastar. Next behåller då den sida som redan är sparad,
//                        med de senast hämtade texterna, och försöker igen inom
//                        en halv minut. Fånga alltså inte felet i sidan: då
//                        sparas kodens text över den senast hämtade.

const CMS_URL = 'https://flowen.eu/api/public/cms'
/** Publik nyckel: ger bara publicerat innehåll och är ingen hemlighet. */
const CMS_KEY = 'cms_K9uuEiFN4HvPu8n6lF1plAeY'
const TIMEOUT_MS = 3000

type Obj = Record<string, unknown>
/** Fältets nyckel -> { type, value }. Innehållet är okontrollerat. */
export type CmsFields = Obj

const isObject = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v)

async function requestFields(page: string, locale: string, signal: AbortSignal): Promise<CmsFields> {
  const query = new URLSearchParams({ key: CMS_KEY, page, locale })
  const res = await fetch(`${CMS_URL}?${query}`, { next: { revalidate: 60 }, signal })
  if (res.status === 404) return {}
  if (!res.ok) throw new Error(`status ${res.status}`)
  const body: unknown = await res.json()
  if (!isObject(body) || !isObject(body.fields)) throw new Error('oväntat svar')
  return body.fields
}

/**
 * När senaste hämtningen för en sida startade (performance.now). Läses av
 * pages/api/cms-refresh.ts. På globalThis: Next ger sidan och routen varsin
 * kopia av den här filen.
 */
const shared = globalThis as unknown as { cmsLastRequest?: Map<string, number> }
export const cmsLastRequest = (shared.cmsLastRequest ??= new Map())

export async function getCmsFields(page: string, locale = 'sv'): Promise<CmsFields> {
  cmsLastRequest.set(page, performance.now())
  // signal räcker inte: Next tar bort den när en sparad hämtning förnyas
  // (patch-fetch.js), och ett svar som aldrig kommer skulle då stoppa alla
  // senare förnyelser av sidan. Därför även en egen tidsgräns.
  const abort = new AbortController()
  let timer: ReturnType<typeof setTimeout> | undefined
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      const error = new Error(`inget svar inom ${TIMEOUT_MS} ms`)
      reject(error)
      abort.abort(error)
    }, TIMEOUT_MS)
  })
  try {
    return await Promise.race([requestFields(page, locale, abort.signal), timeout])
  } catch (error) {
    const message = `[cms] ${page}: ${error instanceof Error ? error.message : 'okänt fel'}`
    const keepsSavedPage = process.env.NODE_ENV === 'production' && process.env.NEXT_PHASE !== 'phase-production-build'
    if (keepsSavedPage) throw new Error(message)
    console.error(`${message}. Kodens text används.`)
    return {}
  } finally {
    clearTimeout(timer)
  }
}

// ── Värden ──────────────────────────────────────────────────────────────────
// Allt lämnas som vanlig text. Rita det som {text}, aldrig som HTML.

function valueOf(fields: CmsFields, key: string): unknown {
  const field = fields[key]
  return isObject(field) ? field.value : undefined
}

/** Texten i { text }, eller null när formen är fel. */
function textOf(value: unknown): string | null {
  return isObject(value) && typeof value.text === 'string' ? value.text : null
}

/** Bara blanksteg och osynliga tecken räknas som tomt. */
const isBlank = (text: string) => text.replace(/[\s\u200b-\u200f\u2060]/g, '') === ''

/** Text som måste finnas. Saknad, felaktig eller tom ger kodens text. */
export function cmsText(fields: CmsFields, key: string, fallback: string): string {
  const text = textOf(valueOf(fields, key))
  return text === null || isBlank(text) ? fallback : text
}

/** Text som får lämnas tom. Publicerad som tom ger null: rita inget element. */
export function cmsOptionalText(fields: CmsFields, key: string, fallback: string): string | null {
  const text = textOf(valueOf(fields, key))
  if (text === null) return fallback
  return isBlank(text) ? null : text
}

/** Bara /sida, https:, mailto: och tel:. Inte //, \, blanksteg eller styrtecken. */
export function isSafeHref(href: unknown): href is string {
  return (
    typeof href === 'string' &&
    /^(\/(?!\/)|https:\/\/[^/]|mailto:[^/]|tel:[+\d])/.test(href) &&
    !/[\s\\"<>`\u0000-\u001f\u007f]/.test(href)
  )
}

export type CmsButton = { text: string; href: string }

/** Text och adress hör ihop: är någon av dem ogiltig används kodens knapp. */
export function cmsButton(fields: CmsFields, key: string, fallback: CmsButton): CmsButton {
  const value = valueOf(fields, key)
  const text = textOf(value)
  if (text === null || isBlank(text) || !isObject(value) || !isSafeHref(value.href)) return fallback
  return { text, href: value.href }
}

/**
 * Lista med låst antal. Kodens lista styr antal, ordning och allt som inte är
 * text, till exempel ikoner. Texterna i `parts` hämtas från raden med samma id.
 * Saknas raden, eller är någon av dess texter ogiltig, används kodens rad.
 */
export function cmsList<P extends string, T extends { id: string } & Record<P, unknown>>(
  fields: CmsFields,
  key: string,
  parts: readonly P[],
  fallback: readonly T[]
): T[] {
  const value = valueOf(fields, key)
  const items: unknown[] = isObject(value) && Array.isArray(value.items) ? value.items : []
  return fallback.map((row) => {
    const item = items.find((i) => isObject(i) && i.id === row.id)
    const values = isObject(item) ? item.values : undefined
    if (!isObject(values)) return row
    const texts: Obj = {}
    for (const part of parts) {
      const text = textOf(values[part])
      if (text === null || isBlank(text)) return row
      texts[part] = text
    }
    return { ...row, ...texts }
  })
}
