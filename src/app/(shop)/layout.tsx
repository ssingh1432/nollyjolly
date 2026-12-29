import Link from 'next/link';
import { cookies } from 'next/headers';
import { LanguageSwitcher } from '@/components/language-switcher';
import { SearchBox } from '@/components/search-box';
import { ThemeSwitcher } from '@/components/theme-switcher';
import { requestLang } from '@/lib/request-lang';
import { cartCount } from '@/lib/shop/orders';
import { readGuest, signedIn, testShop } from '@/lib/shop/session';
import { shopWords } from '@/lib/shop/words';
import { pickTheme } from '@/lib/theme';

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const [{ lang, t }, w, account, items] = await Promise.all([requestLang(), shopWords(), signedIn(), readGuest(cartCount)]);
  const theme = pickTheme((await cookies()).get('theme')?.value);
  return (
    <>
        <p className="bg-warning-bg text-warning px-4 py-1 text-center text-xs">{t.sample}</p>
        <header className="mx-auto flex max-w-5xl flex-col gap-2 px-4 pb-1 pt-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {/* Text stand-in until the approved logo file is supplied. */}
            <Link href="/" className="text-2xl font-bold text-brand-ink">NollyJolly</Link>
            <div className="flex gap-2">
              <ThemeSwitcher current={theme} lang={lang} />
              <LanguageSwitcher current={lang} />
            </div>
          </div>
          <SearchBox label={t.search} button={t.go} />
          <nav className="scroll-row">
            {account && <Link href="/account" className="chip font-semibold">{w('account')}</Link>}
            {(['cart', 'wishlist', 'compare', 'orders', 'support'] as const).map((k) => <Link key={k} href={`/${k}`} className="chip">{w(k)}{k === 'cart' && items > 0 && ` (${items})`}</Link>)}
            {!account && testShop() && <Link href="/sign-in" className="chip">{w('signIn')}</Link>}
          </nav>
        </header>
        <main className="mx-auto max-w-5xl space-y-4 px-4 pb-8">{children}</main>
        <footer className="bg-brand-ink text-white">
          <nav className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 p-4 text-sm">
            <span className="font-semibold">NollyJolly</span>
            {(['help', 'support', 'orders'] as const).map((k) => <Link key={k} href={`/${k}`} className="inline-flex min-h-11 items-center underline">{w(k)}</Link>)}
          </nav>
        </footer>
    </>
  );
}
