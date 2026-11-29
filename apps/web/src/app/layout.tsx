import type { Metadata, Viewport } from 'next';
import { Suspense } from 'react';
import { serverEnv } from '@/lib/env';
import '@fontsource-variable/inter';
import '@fontsource-variable/bricolage-grotesque';
import './globals.css';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { AreaNav, AreaNavList } from '@/components/area-nav';
import { THEME_INIT_SCRIPT } from '@/components/theme-toggle';
import { Toaster } from '@/components/toaster';
import { ConfirmedToast } from '@/components/confirmed-toast';

export const metadata: Metadata = {
  metadataBase: new URL(serverEnv.webUrl),
  title: {
    default: 'Markterl – Kleinanzeigen für Österreich',
    template: '%s | Markterl',
  },
  description:
    'Kostenlos inserieren und finden: Marktplatz, Auto & Motor, Immobilien, Jobs, Deals und Dienstleistungen in ganz Österreich.',
  applicationName: 'Markterl',
  openGraph: { type: 'website', locale: 'de_AT', siteName: 'Markterl' },
  twitter: { card: 'summary_large_image' },
  // Bestätigung für die Google Search Console (GOOGLE_SITE_VERIFICATION in der Server-.env, siehe docs/betrieb.md)
  ...(serverEnv.googleSiteVerification ? { verification: { google: serverEnv.googleSiteVerification } } : {}),
  // Vor dem offiziellen Start nicht indexieren (ALLOW_INDEXING, siehe next.config.ts)
  ...(serverEnv.allowIndexing ? {} : { robots: { index: false, follow: false } }),
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#1e2f5c' },
    { media: '(prefers-color-scheme: dark)', color: '#111a30' },
  ],
  width: 'device-width',
  initialScale: 1,
  // Die Seite darf bis unter Notch und Home-Leiste reichen; die Abstände dazu setzen wir selbst (safe-area-inset)
  viewportFit: 'cover',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    // data-theme setzt das Skript im <head> vor dem Rendern; React soll den Unterschied nicht bemängeln
    <html lang="de-AT" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col">
        <a
          href="#inhalt"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-surface focus:px-4 focus:py-2 focus:font-semibold focus:shadow-lg"
        >
          Zum Inhalt springen
        </a>
        <SiteHeader />
        <Suspense fallback={<AreaNavList active={null} />}>
          <AreaNav />
        </Suspense>
        <main id="inhalt" className="flex-1">
          {children}
        </main>
        <SiteFooter />
        <Toaster />
        <Suspense fallback={null}>
          <ConfirmedToast />
        </Suspense>
      </body>
    </html>
  );
}
