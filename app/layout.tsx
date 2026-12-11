import type { Metadata } from 'next';
import Script from 'next/script';
import localFont from 'next/font/local';
import { ClientLocaleProvider } from '@/lib/client-locale';
import { getLocale, getMessages } from 'next-intl/server';
import { getAppSession } from '@/lib/auth';
import { Providers } from '@/components/layout/Providers';
import { Navbar } from '@/components/layout/Navbar';
import { MobileTabBar } from '@/components/layout/MobileTabBar';
import { Footer } from '@/components/layout/Footer';
import './globals.css';
import '@/lib/motion/tokens.css';

const interLatin = localFont({
  src: './fonts/inter-latin.woff2',
  variable: '--font-inter-latin',
  weight: '100 900',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: 'unicode-range', value: 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+0300-036F,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD' }],
});

const interCyrillic = localFont({
  src: './fonts/inter-cyrillic.woff2',
  variable: '--font-inter-cyrillic',
  weight: '100 900',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: 'unicode-range', value: 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116' }],
});

export const metadata: Metadata = {
  title: {
    default: 'UniPath — Bakalavriat qabuli va moslik kalkulyatori',
    template: '%s | UniPath',
  },
  description:
    'O‘zbekistonlik abituriyentlar uchun bakalavriat qabuli talablari, muddatlari, kontrakt narxlari va taxminiy moslik kalkulyatori.',
  metadataBase: new URL(process.env.NEXTAUTH_URL || 'http://localhost:3000'),
  icons: {
    icon: '/favicon.svg',
  },
  openGraph: {
    title: 'UniPath — Bakalavriat qabuli va moslik kalkulyatori',
    description:
      'Rasmiy qabul talablari, muddatlar va shaxsiy profilingizga asoslangan moslik kalkulyatori.',
    images: ['/og-image.svg'],
    type: 'website',
  },
  alternates: {
    languages: {
      uz: '/?lang=uz',
      ru: '/?lang=ru',
      en: '/?lang=en',
    },
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [locale, messages, session] = await Promise.all([
    getLocale(),
    getMessages().then((messages) => Object.fromEntries(
      Object.entries(messages).filter(([namespace]) => namespace !== 'summer')
    )),
    getAppSession(),
  ]);

  return (
    <html
      lang={locale}
      className={`${interLatin.variable} ${interCyrillic.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: "try{if(localStorage.getItem('unipath_reduce_motion')==='1')document.documentElement.setAttribute('data-reduce-motion','')}catch{}" }} />
      </head>
      <body className="flex min-h-screen flex-col bg-background font-sans text-foreground">
        <Script src="/unipath-shell.js" strategy="lazyOnload" />
        <ClientLocaleProvider locale={locale} messages={messages}>
          <Providers session={session}>
            <a
              href="#main-content"
              className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-2xl focus:bg-primary focus:px-4 focus:py-2 focus:font-semibold focus:text-primary-foreground"
            >
              Skip to content
            </a>
            <Navbar />
            <main id="main-content" className="flex-1">
              {children}
            </main>
            <Footer />
            <MobileTabBar />
          </Providers>
        </ClientLocaleProvider>
      </body>
    </html>
  );
}
