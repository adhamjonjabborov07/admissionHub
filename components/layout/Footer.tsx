import Link from 'next/link';
import Image from 'next/image';
import { getTranslations } from 'next-intl/server';

export async function Footer() {
  const [tNav, tCommon, tBrand] = await Promise.all([
    getTranslations('nav'), getTranslations('common'), getTranslations('brand'),
  ]);

  return (
    <footer className="border-t border-border bg-background pb-20 md:pb-10">
      <div className="container mx-auto max-w-7xl px-4 py-10">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="space-y-3 md:col-span-6">
            <div className="flex items-center gap-2.5">
              <Image src="/logo.svg" alt="UniPath" width={30} height={30} className="rounded-lg" />
              <span className="font-display text-base font-bold tracking-tight">UniPath</span>
            </div>
            <p className="max-w-md text-sm text-muted-foreground">{tBrand('tagline')}</p>
            <p className="rounded-2xl border border-border bg-card px-4 py-3 text-xs text-muted-foreground">
              {tCommon('disclaimer')}
            </p>
          </div>

          <div className="space-y-2 text-sm md:col-span-3">
            <p className="bento-label">{tNav('universities')}</p>
            <ul className="space-y-2 pt-1 text-muted-foreground">
              <li>
                <Link href="/universities" className="hover:text-foreground">
                  {tNav('universities')}
                </Link>
              </li>
              <li>
                <Link href="/calculator" className="hover:text-foreground">
                  {tNav('calculator')}
                </Link>
              </li>
              <li>
                <Link href="/compare" className="hover:text-foreground">
                  {tNav('compare')}
                </Link>
              </li>
              <li>
                <Link href="/saved" className="hover:text-foreground">
                  {tNav('saved')}
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2 text-sm md:col-span-3">
            <p className="bento-label">{tNav('about')}</p>
            <ul className="space-y-2 pt-1 text-muted-foreground">
              <li>
                <Link href="/map" className="hover:text-foreground">
                  Xarita
                </Link>
              </li>
              <li>
                <Link href="/essays/submit" className="hover:text-foreground">
                  Essay yuborish
                </Link>
              </li>
              <li>
                <Link href="/methodology" className="hover:text-foreground">
                  {tNav('methodology')}
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-foreground">
                  Maxfiylik siyosati
                </Link>
              </li>
              <li>
                <Link href="/content-policy" className="hover:text-foreground">
                  Kontent qoidalari
                </Link>
              </li>
              <li>
                <Link href="/report-copyright" className="hover:text-foreground">
                  Mualliflik shikoyati
                </Link>
              </li>
              <li><Link href="/settings" className="hover:text-foreground">Sozlamalar / Settings</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-2 border-t border-border pt-6 font-mono text-xs text-muted-foreground sm:flex-row sm:items-center">
          <span>© {new Date().getFullYear()} UniPath — Bakalavriat qabuli yo‘riqnomasi</span>
          <span>UZ / RU / EN</span>
        </div>
      </div>
    </footer>
  );
}
