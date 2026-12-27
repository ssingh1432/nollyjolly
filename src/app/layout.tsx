import type { Metadata } from 'next';
import Link from 'next/link';
import { LanguageSwitcher } from '@/components/language-switcher';
import { SearchBox } from '@/components/search-box';
import { requestLang } from '@/lib/request-lang';
import { siteUrl } from '@/lib/site';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: 'NollyJolly', template: '%s | NollyJolly' },
  // Not to be indexed until launch is approved.
  robots: { index: false, follow: false },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { lang, t } = await requestLang();
  return (
    <html lang={lang}>
      <body>
        <p className="bg-amber-100 px-4 py-1 text-center text-xs">{t.sample}</p>
        <header className="mx-auto flex max-w-5xl flex-col gap-3 p-4">
          <div className="flex items-center justify-between">
            {/* Text stand-in until the approved logo file is supplied. */}
            <Link href="/" className="text-2xl font-bold">NollyJolly</Link>
            <LanguageSwitcher current={lang} />
          </div>
          <SearchBox label={t.search} button={t.go} />
        </header>
        <main className="mx-auto max-w-5xl space-y-8 px-4 pb-12">{children}</main>
      </body>
    </html>
  );
}
