'use client';

import { useEffect } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { showToast } from '@/lib/toast';

/**
 * Nach dem Bestätigungslink landet man dort, wo man hinwollte (z. B. beim Inserieren oder auf einer Anzeige).
 * Dort sagt ein kurzer Hinweis, dass die E-Mail-Adresse bestätigt ist; /konto zeigt eine eigene, ausführlichere
 * Meldung.
 */
export function ConfirmedToast() {
  const params = useSearchParams();
  const pathname = usePathname();
  const confirmed = params.get('bestaetigt') === '1';
  useEffect(() => {
    if (!confirmed || pathname.startsWith('/konto') || pathname.startsWith('/admin')) return;
    showToast({ message: 'Deine E-Mail-Adresse ist bestätigt. Willkommen bei Markterl!' });
    // Beim Neuladen oder Teilen der Adresse nicht noch einmal zeigen
    const url = new URL(window.location.href);
    url.searchParams.delete('bestaetigt');
    window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash);
  }, [confirmed, pathname]);
  return null;
}
