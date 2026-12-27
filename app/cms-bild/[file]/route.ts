// app/cms-bild/[file]/route.ts
//
// En bild från Flowen CMS, från sajtens egen disk (lib/cms-image.ts).
//
//   200  bilden. Får sparas i ett år: en ny bild får alltid ett nytt filnamn.
//   404  fel filnamn, eller en bild som inte går att hämta just nu
//
// Bilderna är normalt redan hämtade när sidan visas. Undantaget är en bild som
// publicerades strax före en deploy, eftersom sidan då byggs på en annan dator.
// Den hämtas här vid första besöket. Taket gör att påhittade filnamn inte kan
// skapa hur många anrop till Flowen som helst.

import { fetchCmsImage, isCmsImageFile, savedCmsImage } from '@/lib/cms-image'

export const dynamic = 'force-dynamic'

const MAX_PER_MINUTE = 60
let minute = 0
let fetches = 0

function mayFetch(): boolean {
  const now = Math.floor(Date.now() / 60_000)
  if (now !== minute) [minute, fetches] = [now, 0]
  return ++fetches <= MAX_PER_MINUTE
}

const notFound = () => new Response(null, { status: 404, headers: { 'Cache-Control': 'no-store' } })

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params
  if (!isCmsImageFile(file)) return notFound()

  let image = await savedCmsImage(file)
  if (!image) {
    if (!mayFetch()) return notFound()
    try {
      image = await fetchCmsImage(file)
    } catch (error) {
      console.error(`[cms-bild] ${file}: ${error instanceof Error ? error.message : 'okänt fel'}`)
      return notFound()
    }
  }
  return new Response(new Uint8Array(image), {
    headers: {
      'Content-Type': 'image/webp',
      'Content-Length': String(image.length),
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
