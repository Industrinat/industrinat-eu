import { NextRequest, NextResponse } from 'next/server';
import { createSenderLimit, findSuspiciousContent, hasOddUserAgent, sendInquiryMail, SUSPECT_PREFIX } from '@/lib/inquiry';

const takeSlot = createSenderLimit(5)

// Etiketterna i listan "Välj ärende" i ContactForm.
const CONTACT_SUBJECTS = new Map([
  ['skyddsnat', 'Skyddsnät'],
  ['fallskyddsnat', 'Fallskyddsnät'],
  ['fagelskyddsnat', 'Fågelskyddsnät'],
  ['installation', 'Installation'],
  ['besiktning', 'Besiktning'],
  ['radgivning', 'Rådgivning'],
  ['ovrigt', 'Övrigt'],
])

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get('x-forwarded-for') || 
               request.headers.get('x-real-ip') || 
               'unknown'
    
    console.log('📧 Kontaktformulär från IP:', ip)
    
    const body = await request.json()
    const { name, company, email, phone, product, area, material, formType, message, website, startTime } = body
    const isAccessories = formType === 'tillbehor'
    // Misstänkta förfrågningar skickas markerade i stället för att slängas.
    const suspectReasons: string[] = []
    
    // Honeypot
    if (website) {
      console.log('🚫 Honeypot! Bot:', { name, email })
      return NextResponse.json({ success: true, message: 'Tack! Vi kontaktar dig snart.' })
    }
    
    // Time check
    // Negativ tid: kundens klocka går före. Det säger inget om en robot.
    const elapsed = Date.now() - startTime
    if (startTime && elapsed >= 0 && elapsed < 3000) {
      suspectReasons.push('Skickat på under 3 sekunder')
    }
    
    // Validate
    if (!name || !email || !message) {
      return NextResponse.json({ error: 'Namn, e-post och meddelande krävs' }, { status: 400 })
    }
    
    // Suspicious content
    for (const [label, value] of [['namnet', name], ['e-posten', email], ['meddelandet', message]]) {
      const hit = findSuspiciousContent(value)
      if (hit) suspectReasons.push(`Spärrord i ${label}: ${hit}`)
    }
    
    // User-Agent
    const userAgent = request.headers.get('user-agent') || ''
    if (hasOddUserAgent(request.headers)) {
      suspectReasons.push('Saknar eller har för kort User-Agent')
    }
    
    // Length checks
    if (name.length > 100 || email.length > 200 || message.length > 5000) {
      return NextResponse.json({ error: 'Ett eller flera fält är för långa' }, { status: 400 })
    }
    
    if (message.length < 10) {
      return NextResponse.json({ error: 'Meddelandet är för kort (minst 10 tecken)' }, { status: 400 })
    }

    if (suspectReasons.length > 0) {
      console.log('⚠️ Misstänkt skräp:', { name, email, suspectReasons })
    } else {
      console.log('✅ Giltig förfrågan:', { name, email, product })
    }

    const suspectPrefix = suspectReasons.length > 0 ? SUSPECT_PREFIX : ''
    const suspectLine = suspectReasons.length > 0 ? `Orsak till markeringen: ${suspectReasons.join('; ')}\n\n` : ''
    const details = isAccessories
      ? `Infästning i: ${material || '-'}\n\nBeskriv projektet:\n${message}`
      : `Ärende: ${CONTACT_SUBJECTS.get(product) ?? (product || '-')}\nYta (kvm): ${area || '-'}\n\nMeddelande:\n${message}`

    // Räknas först här, så att ett inskick som nekats ovan inte tar en plats.
    const releaseSlot = takeSlot(request.headers)
    if (!releaseSlot) {
      console.log('⚠️ Rate limit för IP:', ip)
      return NextResponse.json(
        { error: 'För många förfrågningar. Försök igen senare.' },
        { status: 429 }
      )
    }

    try {
      await sendInquiryMail({
        subject: `${suspectPrefix}${isAccessories ? 'Tillbehörsförfrågan' : 'Webbförfrågan'}: ${name}${company ? ` (${company})` : ''}`,
        text: `${suspectLine}Namn: ${name}\nFöretag: ${company || '-'}\nE-post: ${email}\nTelefon: ${phone || '-'}\n${details}\n\n---\nIP: ${ip}\nUser-Agent: ${userAgent}`,
        replyTo: { address: email, name },
      })
    } catch (error) {
      releaseSlot()
      throw error
    }

    return NextResponse.json({ success: true, message: 'Tack! Vi kontaktar dig snart.' });
  } catch (error) {
    console.error('Kontaktformulär fel:', error);
    return NextResponse.json({ error: 'Kunde inte skicka meddelandet' }, { status: 500 });
  }
}
