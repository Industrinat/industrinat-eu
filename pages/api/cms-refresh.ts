// pages/api/cms-refresh.ts
//
// Flowen anropar adressen efter en publicering, så att redan nästa besökare får
// de nya texterna. POST { "page": "miljo", "locale": "sv" }. page "gemensamt"
// betyder alla sidor i PAGES.
//
//   200  { refreshed: true }   nästa besökare får den nya sidan
//   202  { refreshed: false }  köad, eller inte klar inom 7 sekunder. Arbetet
//                              fortsätter, och sidan byts när det är klart.
//   503  { refreshed: false }  det gick inte, den gamla sidan ligger kvar
//   400, 405, 413              fel innehåll, fel metod, för stort
//
// Ligger i pages/ och inte i app/ för att res.revalidate bara finns här. Den
// bygger den nya sidan först och byter ut den gamla bara om det lyckas, och den
// läser inte Nexts sparade hämtningar. revalidatePath gör tvärtom: den kastar
// den gamla sidan direkt, och är Flowen nere får nästa besökare ett fel.
//
// Ingen nyckel behövs: anropet får bara sajten att hämta redan publicerade
// texter, och högst en gång per sida var femte sekund.

import type { NextApiRequest, NextApiResponse } from 'next'
import { cmsLastRequest } from '@/lib/cms'

export const config = { api: { bodyParser: { sizeLimit: '1kb' } } }

/** Sidans namn i Flowen -> adress. Adresser tas aldrig från anropet. */
const PAGES = new Map([
  ['miljo', '/miljo'],
  ['omoss', '/omoss'],
  ['referenser', '/referenser'],
])
const LOCALE = 'sv'
const ALL_PAGES = 'gemensamt'
const MIN_INTERVAL_MS = 5000
/** Flowen väntar 8 sekunder. Nya bilder kan ta längre tid än så att hämta. */
const ANSWER_WITHIN_MS = 7000

type Revalidate = (path: string) => Promise<void>
type Result = 'refreshed' | 'queued' | 'failed'
type State = { startedAt: number; running: Promise<Result> | null; queued: boolean }

const states = new Map<string, State>()

async function rebuild(page: string, path: string, revalidate: Revalidate): Promise<Result> {
  // Pågår redan den vanliga förnyelsen av sidan väntar Next in den i stället för
  // att börja om. Den kan ha hämtat texterna före publiceringen. Har ingen ny
  // hämtning startat efter anropet görs därför ett försök till.
  for (let attempt = 1; attempt <= 2; attempt++) {
    const startedAt = performance.now()
    let ok = true
    try {
      await revalidate(path)
    } catch (error) {
      ok = false
      console.error(`[cms-refresh] ${page}: ${error instanceof Error ? error.message : 'okänt fel'}`)
    }
    if ((cmsLastRequest.get(page) ?? -1) >= startedAt) return ok ? 'refreshed' : 'failed'
  }
  return 'failed'
}

function start(state: State, page: string, path: string, revalidate: Revalidate): Promise<Result> {
  state.startedAt = performance.now()
  state.running = rebuild(page, path, revalidate).finally(() => {
    state.running = null
  })
  return state.running
}

async function refresh(page: string, path: string, revalidate: Revalidate): Promise<Result> {
  let state = states.get(page)
  if (!state) states.set(page, (state = { startedAt: -Infinity, running: null, queued: false }))
  const current = state

  // Den som redan står i kön har inte börjat hämta och får med även den här.
  if (current.queued) return 'queued'
  const wait = () => current.startedAt + MIN_INTERVAL_MS - performance.now()
  if (!current.running && wait() <= 0) return start(current, page, path, revalidate)

  current.queued = true
  void (async () => {
    await current.running
    await new Promise((resolve) => setTimeout(resolve, Math.max(0, wait())))
    current.queued = false
    await start(current, page, path, revalidate)
  })()
  return 'queued'
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { page, locale } = Object(req.body) as Record<string, unknown>
  const pages = [...PAGES].filter(([name]) => page === ALL_PAGES || page === name)
  if (locale !== LOCALE || pages.length === 0) return res.status(400).json({ error: 'Bad request' })

  const revalidate: Revalidate = (path) => res.revalidate(path)
  const work = Promise.all(pages.map(([name, path]) => refresh(name, path, revalidate)))
  let timer: ReturnType<typeof setTimeout> | undefined
  const late = new Promise<Result[]>((resolve) => {
    timer = setTimeout(() => resolve(['queued']), ANSWER_WITHIN_MS)
  })
  const results = await Promise.race([work, late])
  clearTimeout(timer)
  const status = results.includes('failed') ? 503 : results.includes('queued') ? 202 : 200
  return res.status(status).json({ refreshed: status === 200 })
}
