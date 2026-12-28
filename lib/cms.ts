// lib/cms.ts
//
// Texter och bilder från Flowen CMS. Används bara på servern, i sidor med
// `export const revalidate = 60`. Sidans egna texter är alltid reserv.
//
//   const cms = await getCmsFields('miljo')
//   cmsText(cms, 'hero.rubrik', 'Miljö & HSE')
//
// Så hanteras fel i getCmsFields:
//   404                  avstängt i Flowen: inga fält, sidan visar kodens text.
//   annat fel vid bygge  kastar. Bygget stoppas och inget nytt läggs ut.
//   annat fel i drift    kastar. Next behåller då den sida som redan är sparad,
//                        med de senast hämtade texterna, och försöker igen inom
//                        en halv minut. Fånga alltså inte felet i sidan: då
//                        sparas kodens text över den senast hämtade.
//
// Sidans bilder hämtas till sajtens egen disk innan fälten lämnas (lib/cms-image.ts).
// Går en bild inte att hämta gäller samma sak: bygget stoppas, i drift ligger den
// gamla sidan kvar. Bara i utveckling (next dev) används kodens text och bild.

import { CMS_KEY, CMS_URL, fetchCmsImage, isCmsImageFile, savedCmsImage } from '@/lib/cms-image'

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
  let fields: CmsFields
  try {
    fields = await Promise.race([requestFields(page, locale, abort.signal), timeout])
  } catch (error) {
    keepSavedPageOr('Kodens text används.', page, error)
    return {}
  } finally {
    clearTimeout(timer)
  }
  return withSavedImages(page, fields)
}

/** Kastar vid bygge och i drift, se överst i filen. I utveckling bara en rad i loggen. */
function keepSavedPageOr(otherwise: string, where: string, error: unknown): void {
  const message = `[cms] ${where}: ${error instanceof Error ? error.message : 'okänt fel'}`
  if (process.env.NEXT_PHASE === 'phase-production-build') {
    throw new Error(`${message}. Bygget stoppas: Flowen måste svara när sajten byggs.`)
  }
  if (process.env.NODE_ENV === 'production') throw new Error(message)
  console.error(`${message}. ${otherwise}`)
}

/** Hämtar bilderna som inte redan är sparade. Tar högst 10 sekunder (lib/cms-image.ts). */
async function withSavedImages(page: string, fields: CmsFields): Promise<CmsFields> {
  const usable = { ...fields }
  await Promise.all(
    Object.keys(fields).map(async (key) => {
      const image = imageOf(fields, key)
      if (!image) return
      try {
        const files = [...image.desktop, ...(image.mobile ?? [])].map((copy) => copy.file)
        await Promise.all(files.map(async (file) => (await savedCmsImage(file)) ?? (await fetchCmsImage(file))))
      } catch (error) {
        keepSavedPageOr('Kodens bild används.', `${page} ${key}`, error)
        delete usable[key]
      }
    })
  )
  return usable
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

export type CmsRow<P extends string, O extends string = never> = { id: string } & Record<P, string> &
  Record<O, string | null>

/**
 * Lista som kunden kan bygga ut. Flowens rader gäller, i Flowens ordning, och en
 * tom lista ger inga rader: rita då inte avsnittet. Texterna i `parts` måste
 * finnas. De i `optionalParts` är null när de är tomma: rita inget element.
 * Saknas fältet, eller är någon rad felaktig, används kodens rader i stället för
 * alla. En halv lista visas alltså aldrig.
 */
export function cmsRows<P extends string, O extends string = never>(
  fields: CmsFields,
  key: string,
  parts: readonly P[],
  optionalParts: readonly O[],
  fallback: readonly CmsRow<P, O>[]
): readonly CmsRow<P, O>[] {
  const value = valueOf(fields, key)
  if (!isObject(value) || !Array.isArray(value.items)) return fallback
  const rows = new Map<string, CmsRow<P, O>>()
  for (const item of value.items as unknown[]) {
    if (!isObject(item) || typeof item.id !== 'string' || !isObject(item.values)) return fallback
    const texts: Record<string, string | null> = {}
    for (const part of parts) {
      const text = textOf(item.values[part])
      if (text === null || isBlank(text)) return fallback
      texts[part] = text
    }
    for (const part of optionalParts) {
      const raw = item.values[part]
      const text = raw === undefined ? '' : textOf(raw)
      if (text === null) return fallback
      texts[part] = isBlank(text) ? null : text
    }
    if (rows.has(item.id)) return fallback
    rows.set(item.id, { ...texts, id: item.id } as CmsRow<P, O>)
  }
  return [...rows.values()]
}

/** Bara adressen, utan mailto:. Tecken som betyder något i en länk godkänns inte. */
export function cmsEmail(fields: CmsFields, key: string, fallback: string): string {
  const text = textOf(valueOf(fields, key))?.trim() ?? ''
  return /^[a-z0-9_+-]+(\.[a-z0-9_+-]+)*@([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i.test(text) ? text : fallback
}

// ── Formaterad text ─────────────────────────────────────────────────────────

export type CmsSpan = { text: string; bold?: boolean; href?: string }
/** Ett stycke, eller en punktlista med en rad per punkt. */
export type CmsBlock = { type: 'paragraph'; spans: CmsSpan[] } | { type: 'list'; items: CmsSpan[][] }

const contentOf = (node: unknown): unknown[] => (isObject(node) && Array.isArray(node.content) ? node.content : [])

/** null när något är av fel sort. En otillåten länk blir vanlig text. */
function spansOf(paragraph: unknown): CmsSpan[] | null {
  if (!isObject(paragraph) || paragraph.type !== 'paragraph') return null
  const spans: CmsSpan[] = []
  for (const node of contentOf(paragraph)) {
    if (!isObject(node) || node.type !== 'text' || typeof node.text !== 'string') return null
    const span: CmsSpan = { text: node.text }
    for (const mark of Array.isArray(node.marks) ? node.marks : []) {
      if (!isObject(mark)) continue
      if (mark.type === 'bold') span.bold = true
      if (mark.type === 'link' && isObject(mark.attrs) && isSafeHref(mark.attrs.href)) span.href = mark.attrs.href
    }
    spans.push(span)
  }
  return spans
}

const hasText = (spans: CmsSpan[]) => spans.some((span) => !isBlank(span.text))

function blocksOf(value: unknown): CmsBlock[] | null {
  if (!isObject(value) || value.type !== 'doc' || !Array.isArray(value.content)) return null
  const blocks: CmsBlock[] = []
  for (const node of value.content) {
    if (isObject(node) && node.type === 'bulletList') {
      const items: CmsSpan[][] = []
      for (const item of contentOf(node)) {
        const lines = contentOf(item).map(spansOf)
        if (!lines.every((line) => line !== null)) return null
        // Flera stycken i samma punkt skrivs efter varandra.
        items.push(lines.flatMap((line, i) => (i === 0 ? line : [{ text: ' ' }, ...line])))
      }
      if (items.some(hasText)) blocks.push({ type: 'list', items: items.filter(hasText) })
      continue
    }
    const spans = spansOf(node)
    if (!spans) return null
    if (hasText(spans)) blocks.push({ type: 'paragraph', spans })
  }
  return blocks
}

/** Text med fetstil, länkar och punktlistor. Publicerad som tom ger en tom lista. */
export function cmsRichText(fields: CmsFields, key: string, fallback: CmsBlock[]): CmsBlock[] {
  return blocksOf(valueOf(fields, key)) ?? fallback
}

// ── Bilder ──────────────────────────────────────────────────────────────────

type ImageCopy = { file: string; width: number; height: number }
type ImageValue = { alt: string; desktop: ImageCopy[]; mobile?: ImageCopy[] }

const isSize = (v: unknown) => Number.isInteger(v) && (v as number) > 0 && (v as number) <= 10_000

const isCopies = (v: unknown): v is ImageCopy[] =>
  Array.isArray(v) &&
  v.length > 0 &&
  v.length <= 10 &&
  v.every((c) => isObject(c) && isCmsImageFile(c.file) && isSize(c.width) && isSize(c.height))

/** Bildfältet, eller null när något filnamn eller mått är fel. Då hämtas inget. */
function imageOf(fields: CmsFields, key: string): ImageValue | null {
  const field = fields[key]
  const value = isObject(field) && field.type === 'image' ? field.value : undefined
  if (!isObject(value) || !isCopies(value.desktop)) return null
  if (value.mobile !== undefined && !isCopies(value.mobile)) return null
  return { alt: typeof value.alt === 'string' ? value.alt : '', desktop: value.desktop, mobile: value.mobile }
}

export type CmsSource = { src: string; srcSet: string; width: number; height: number }
/** mobile saknas när datorns utsnitt ska användas på alla skärmar. */
export type CmsImage = { alt: string; desktop: CmsSource; mobile?: CmsSource }

function sourceOf(copies: ImageCopy[]): CmsSource {
  const url = (copy: ImageCopy) => `/cms-bild/${copy.file}`
  const [first] = copies
  return {
    src: url(first),
    srcSet: copies.map((copy) => `${url(copy)} ${copy.width}w`).join(', '),
    width: first.width,
    height: first.height,
  }
}

/** null: visa kodens egen bild. */
export function cmsImage(fields: CmsFields, key: string): CmsImage | null {
  const image = imageOf(fields, key)
  if (!image) return null
  return { alt: image.alt, desktop: sourceOf(image.desktop), mobile: image.mobile && sourceOf(image.mobile) }
}
