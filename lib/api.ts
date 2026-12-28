// lib/api.ts
// Hämta nyheter från Flowen API

const FLOWEN_API = 'https://flowen.eu/api/public/news'
const TEAM_SLUG = 'industrinat-ab'
const TIMEOUT_MS = 10_000

/**
 * Svarar inte Flowen kastas felet vidare. Vid bygge stoppas bygget, så att en
 * sajt utan nyheter aldrig läggs ut. I drift behåller Next den sparade sidan och
 * försöker igen senare. Bara i utveckling (next dev) visas sidan utan nyheter.
 */
function throwUnlessDev(error: unknown): void {
  if (process.env.NODE_ENV !== 'production') return
  const timedOut = error instanceof Error && error.name === 'TimeoutError'
  const reason = timedOut ? `inget svar inom ${TIMEOUT_MS} ms` : error instanceof Error ? error.message : 'okänt fel'
  const isBuild = process.env.NEXT_PHASE === 'phase-production-build'
  throw new Error(`[nyheter] ${reason}${isBuild ? '. Bygget stoppas: Flowen måste svara när sajten byggs.' : ''}`)
}

// Konvertera full URL till relativ sökväg för lokala bilder
function toLocalImagePath(imageUrl: string | null): string | null {
  if (!imageUrl) return null;
  
  // Om bilden är från industrinat.se, gör om till relativ sökväg
  const industrinatPrefix = 'https://industrinat.se';
  if (imageUrl.startsWith(industrinatPrefix)) {
    return imageUrl.replace(industrinatPrefix, '');
  }
  
  return imageUrl;
}

export interface NewsItem {
  id: string
  slug: string
  title: string
  excerpt: string | null
  content: string
  image: string | null
  published: boolean
  publishedAt: string | null
  createdAt: string
  videos?: Array<{ url: string; title?: string }> | null
}

export async function getNews(limit?: number): Promise<NewsItem[]> {
  try {
    const url = limit 
      ? `${FLOWEN_API}?teamSlug=${TEAM_SLUG}&limit=${limit}`
      : `${FLOWEN_API}?teamSlug=${TEAM_SLUG}`
    
    const res = await fetch(url, {
      next: { revalidate: 60 }, // ISR - uppdatera var 60:e sekund
      signal: AbortSignal.timeout(TIMEOUT_MS)
    })
    
    if (!res.ok) {
      throw new Error(`status ${res.status}`)
    }
    
    const news = await res.json()
    // Konvertera bildURLs till lokala sökvägar
    return news.map((item: NewsItem) => ({
      ...item,
      image: toLocalImagePath(item.image)
    }))
  } catch (error) {
    throwUnlessDev(error)
    console.error('Error fetching news:', error)
    return []
  }
}

export async function getNewsItem(slug: string): Promise<NewsItem | null> {
  try {
    const url = `${FLOWEN_API}?teamSlug=${TEAM_SLUG}&slug=${slug}`
    
    const res = await fetch(url, {
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(TIMEOUT_MS)
    })
    
    if (res.status === 404) return null // nyheten finns inte
    if (!res.ok) {
      throw new Error(`status ${res.status}`)
    }
    
    const item = await res.json()
    // Konvertera bildURL till lokal sökväg
    return {
      ...item,
      image: toLocalImagePath(item.image)
    }
  } catch (error) {
    throwUnlessDev(error)
    console.error('Error fetching news item:', error)
    return null
  }
}

export async function getAllNewsSlugs(): Promise<string[]> {
  const news = await getNews()
  return news.map(item => item.slug)
}

export function formatDate(dateString: string | null): string {
  if (!dateString) return ''
  return new Date(dateString).toLocaleDateString('sv-SE', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}