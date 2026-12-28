'use client';

import { useEffect, useRef, useState } from 'react';

// Det som är lika när priskalkylatorerna skickar till /api/quote: spamskyddets
// dolda fält och tid, spärr mot dubbeltryck och felet som kunden ser.

const HONEYPOT = 'website';

export function useQuoteSubmit() {
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  // Två tryck kan komma innan knappen hinner ritas om som avstängd.
  const busy = useRef(false);
  const shownAt = useRef(0);

  useEffect(() => {
    shownAt.current = performance.now();
  }, []);

  /** true när förfrågan är mottagen. Annars visar QuoteSubmitError varför. */
  const send = async (form: HTMLFormElement, data: FormData): Promise<boolean> => {
    if (busy.current) return false;
    busy.current = true;
    setSending(true);
    setError('');

    data.append(HONEYPOT, String(new FormData(form).get(HONEYPOT) ?? ''));
    // Tiden mäts här och inte på servern: kundens klocka kan gå fel.
    data.append('elapsedMs', String(Math.round(performance.now() - shownAt.current)));

    try {
      const response = await fetch('/api/quote', { method: 'POST', body: data });
      if (response.ok) return true;
      // Serverns egen text bara när kunden kan göra något åt felet.
      const body = response.status < 500 ? await response.json().catch(() => null) : null;
      setError(body?.error ?? 'Förfrågan kunde inte skickas. Försök igen.');
    } catch {
      setError('Förfrågan kunde inte skickas. Kontrollera uppkopplingen och försök igen.');
    } finally {
      busy.current = false;
      setSending(false);
    }
    return false;
  };

  return { send, sending, error };
}

/**
 * ref för tack och fel. Formuläret blir kortare när det skickats, och på mobil
 * hamnar beskedet annars utanför skärmen.
 */
export const showOnScreen = (element: HTMLElement | null) => element?.scrollIntoView({ block: 'center' });

/** Dolt för kunden. Är det ifyllt är det en robot. */
export function QuoteHoneypot() {
  return <input type="text" name={HONEYPOT} className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" />;
}

export function QuoteSubmitError({ message }: { message: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
      {message} Du kan också ringa oss på{' '}
      <a href="tel:+46317884512" data-tel-location="content" className="font-semibold underline">
        031-788 45 12
      </a>
      .
    </p>
  );
}

/** Dolt fält, eventuellt fel och Skicka-knappen. */
export function QuoteSubmit({ sending, error }: { sending: boolean; error: string }) {
  return (
    <>
      <QuoteHoneypot />
      <QuoteSubmitError message={error} />
      <button
        type="submit"
        disabled={sending}
        className="w-full bg-orange-500 hover:bg-orange-600 disabled:bg-orange-300 text-white font-medium py-3 px-6 rounded-lg"
      >
        {sending ? 'Skickar…' : 'Skicka'}
      </button>
    </>
  );
}
