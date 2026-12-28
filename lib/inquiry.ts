// lib/inquiry.ts
//
// Gemensamt för förfrågningarna från formulären (/api/quote och /api/contact):
// spärrord, gräns per avsändare och utskick via Microsoft Graph. Bara server.
//
// Ingen riktig förfrågan får försvinna tyst. Misstänkt skräp skickas därför med
// SUSPECT_PREFIX i ämnesraden, och en förfrågan som nekas ger alltid ett fel som
// kunden ser. Bara ett ifyllt dolt fält stoppas utan besked.

export const SUSPECT_PREFIX = '[Misstänkt skräp] '

const SUSPICIOUS_PATTERNS = [
  /viagra/i,
  /cialis/i,
  /casino/i,
  /crypto/i,
  /bitcoin/i,
  /\b(buy|sell)\s+(cheap|now)\b/i,
  /click\s+here/i,
  /(http|https):\/\/.*\.(ru|cn|tk|ml)/i,
  /(\w)\1{10,}/,
]

/** Det som träffade spärren, på en rad, eller null. */
export function findSuspiciousContent(text: string): string | null {
  for (const pattern of SUSPICIOUS_PATTERNS) {
    const hit = pattern.exec(text)
    if (hit) return hit[0].replace(/\s+/g, ' ').slice(0, 60)
  }
  return null
}

export function hasOddUserAgent(headers: Headers): boolean {
  return (headers.get('user-agent') ?? '').length < 10
}

// ── Gräns per avsändare ─────────────────────────────────────────────────────

const HOUR_MS = 60 * 60 * 1000
/** Gemensam gräns när avsändaren är okänd. Högre, eftersom alla kunder då delar den. */
const UNKNOWN_SENDER_LIMIT = 60
const LOCAL_ADDRESS = /^(::1$|(::ffff:)?(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.))/i

/**
 * Avsändarens adress, eller null när den inte går att avgöra. Sista adressen i
 * x-forwarded-for är den som nginx skrev dit. De före kan avsändaren hitta på.
 */
function senderAddress(headers: Headers): string | null {
  const candidates = [headers.get('x-forwarded-for')?.split(',').at(-1), headers.get('x-real-ip')]
  for (const candidate of candidates) {
    const address = candidate?.trim()
    if (address && !LOCAL_ADDRESS.test(address)) return address
  }
  return null
}

/**
 * Högst `perHour` skickade förfrågningar per avsändare och timme. Räknas i minnet
 * och börjar om när sajten startas om. Svaret är null när gränsen är nådd, annars
 * en funktion som lämnar tillbaka platsen: anropa den när utskicket misslyckas.
 */
export function createSenderLimit(perHour: number): (headers: Headers) => (() => void) | null {
  const sent = new Map<string, number[]>()
  return (headers) => {
    const since = Date.now() - HOUR_MS
    for (const [key, times] of sent) {
      if (times[times.length - 1] <= since) sent.delete(key)
    }
    const address = senderAddress(headers)
    const key = address ?? 'okänd'
    const times = (sent.get(key) ?? []).filter((time) => time > since)
    if (times.length >= (address ? perHour : UNKNOWN_SENDER_LIMIT)) return null
    const now = Date.now()
    sent.set(key, [...times, now])
    return () => {
      const left = [...(sent.get(key) ?? [])]
      const index = left.indexOf(now)
      if (index !== -1) left.splice(index, 1)
      if (left.length > 0) sent.set(key, left)
      else sent.delete(key)
    }
  }
}

// ── Utskick ─────────────────────────────────────────────────────────────────

/** Per anrop. Utan gräns kan kunden bli stående vid "Skickar…" utan besked. */
const MAIL_TIMEOUT_MS = 20_000

const oneLine = (text: string) => text.replace(/\s+/g, ' ').trim()

/** Kastar när mejlet inte gick iväg. Felet innehåller inga personuppgifter. */
export async function sendInquiryMail(mail: {
  subject: string
  text: string
  replyTo: { address: string; name: string }
}): Promise<void> {
  const tokenResponse = await fetch(`https://login.microsoftonline.com/${process.env.TENANT_ID}/oauth2/v2.0/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: process.env.CLIENT_ID!,
      client_secret: process.env.CLIENT_SECRET!,
      scope: 'https://graph.microsoft.com/.default',
      grant_type: 'client_credentials',
    }),
    signal: AbortSignal.timeout(MAIL_TIMEOUT_MS),
  })
  if (!tokenResponse.ok) throw new Error(`Kunde inte hämta access token (${tokenResponse.status})`)
  const { access_token } = await tokenResponse.json()

  const mailResponse = await fetch(`https://graph.microsoft.com/v1.0/users/${process.env.MAIL_FROM}/sendMail`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${access_token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: {
        subject: oneLine(mail.subject),
        body: { contentType: 'Text', content: mail.text },
        toRecipients: [{ emailAddress: { address: process.env.MAIL_TO || 'info@industrinat.se' } }],
        replyTo: [{ emailAddress: { address: mail.replyTo.address, name: oneLine(mail.replyTo.name) } }],
      },
    }),
    signal: AbortSignal.timeout(MAIL_TIMEOUT_MS),
  })
  if (!mailResponse.ok) throw new Error(`Kunde inte skicka e-post (${mailResponse.status})`)
}
