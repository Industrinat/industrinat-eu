// lib/cms-image.ts
//
// Bilder från Flowen CMS. Sajten sparar dem på sin egen disk och visar dem på
// /cms-bild/<fil> (app/cms-bild/[file]/route.ts). Bara server.
//
//   savedCmsImage  bilden från disken, eller null
//   fetchCmsImage  hämtar bilden från Flowen och sparar den
//
// getCmsFields i lib/cms.ts hämtar en sidas bilder innan den nya sidan börjar
// gälla. Adressen till Flowen är fast och byggs bara av filnamnet, som måste ha
// exakt form. Ett filnamn byter aldrig innehåll: en ny bild får ett nytt namn.
//
// Går mappen inte att skriva i ligger bilderna i minnet tills sajten startas om.
// Filer tas aldrig bort här. En utbytt bild ligger kvar, så att sidor som redan
// är öppna hos besökare inte tappar den.

import { randomUUID } from 'node:crypto'
import { mkdir, readFile, rename, unlink, writeFile } from 'node:fs/promises'
import { Agent, get } from 'node:https'

export const CMS_URL = 'https://flowen.eu/api/public/cms'
/** Publik nyckel: ger bara publicerat innehåll och är ingen hemlighet. */
export const CMS_KEY = 'cms_K9uuEiFN4HvPu8n6lF1plAeY'

/** Utanför .next, som byts ut vid varje deploy. */
const DIR = process.env.CMS_IMAGE_DIR || '/var/www/industrinat/cms-bilder'
const FILE = /^[a-f0-9]{40}\.webp$/
const MAX_BYTES = 5 * 1024 * 1024
const TIMEOUT_MS = 10_000
const MAX_IN_MEMORY = 20

export const isCmsImageFile = (file: unknown): file is string => typeof file === 'string' && FILE.test(file)

// På globalThis: Next ger sidan och routen varsin kopia av den här filen.
type State = { running: Map<string, Promise<Buffer>>; unsaved: Map<string, Buffer>; agent: Agent }
const shared = globalThis as unknown as { cmsImages?: State }
const state = (shared.cmsImages ??= { running: new Map(), unsaved: new Map(), agent: new Agent({ maxSockets: 6 }) })

/** Början av filen, och längden som står i den. En avklippt fil godkänns alltså inte. */
function isWebp(image: Buffer): boolean {
  return (
    image.length > 20 &&
    image.toString('latin1', 0, 4) === 'RIFF' &&
    image.toString('latin1', 8, 12) === 'WEBP' &&
    image.readUInt32LE(4) + 8 === image.length
  )
}

export async function savedCmsImage(file: string): Promise<Buffer | null> {
  if (!isCmsImageFile(file)) return null
  try {
    const image = await readFile(`${DIR}/${file}`)
    if (isWebp(image)) return image
  } catch {
    // Finns inte, eller går inte att läsa.
  }
  return state.unsaved.get(file) ?? null
}

/** Kastar när bilden inte går att hämta. Samma bild hämtas en gång åt gången. */
export async function fetchCmsImage(file: string): Promise<Buffer> {
  if (!isCmsImageFile(file)) throw new Error('fel filnamn')
  let running = state.running.get(file)
  if (!running) {
    running = download(file)
      .then(async (image) => {
        await save(file, image)
        return image
      })
      .finally(() => state.running.delete(file))
    state.running.set(file, running)
  }
  return running
}

// node:https och inte fetch: Nexts fetch sparar svaret i sin egen cache och tar
// bort tidsgränsen när en sida förnyas. get följer inte omdirigeringar.
function download(file: string): Promise<Buffer> {
  let timer: ReturnType<typeof setTimeout> | undefined
  const image = new Promise<Buffer>((resolve, reject) => {
    const fail = (reason: string) => {
      reject(new Error(reason))
      request.destroy()
    }
    const request = get(`${CMS_URL}/image/${CMS_KEY}/${file}`, { agent: state.agent }, (res) => {
      res.on('error', reject)
      if (res.statusCode !== 200) return fail(`status ${res.statusCode}`)
      if (!/^image\/webp\b/i.test(res.headers['content-type'] ?? '')) return fail('inte WebP')
      if (Number(res.headers['content-length']) > MAX_BYTES) return fail('för stor')
      const chunks: Buffer[] = []
      let size = 0
      res.on('data', (chunk: Buffer) => {
        size += chunk.length
        if (size > MAX_BYTES) return fail('för stor')
        chunks.push(chunk)
      })
      res.on('end', () => {
        const all = Buffer.concat(chunks)
        if (isWebp(all)) resolve(all)
        else reject(new Error('trasig bild'))
      })
    })
    request.on('error', reject)
    timer = setTimeout(() => fail(`inte klar inom ${TIMEOUT_MS} ms`), TIMEOUT_MS)
  })
  return image.finally(() => clearTimeout(timer))
}

/** Kastar aldrig. Filen får sitt riktiga namn först när den är hel. */
async function save(file: string, image: Buffer): Promise<void> {
  const temporary = `${DIR}/.${file}.${randomUUID()}.tmp`
  try {
    await mkdir(DIR, { recursive: true })
    await writeFile(temporary, image)
    await rename(temporary, `${DIR}/${file}`)
    state.unsaved.delete(file)
  } catch (error) {
    console.error(`[cms-bild] kunde inte sparas: ${error instanceof Error ? error.message : 'okänt fel'}`)
    await unlink(temporary).catch(() => undefined)
    state.unsaved.set(file, image)
    if (state.unsaved.size > MAX_IN_MEMORY) state.unsaved.delete(state.unsaved.keys().next().value!)
  }
}
