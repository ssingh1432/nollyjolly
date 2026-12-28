import Link from 'next/link';
import { LanguageSwitcher } from '@/components/language-switcher';
import { SearchBox } from '@/components/search-box';
import { requestLang } from '@/lib/request-lang';
import { cartCount } from '@/lib/shop/orders';
import { readGuest, signedIn, testShop } from '@/lib/shop/session';
import { shopWords } from '@/lib/shop/words';

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const [{ lang, t }, w, account, items] = await Promise.all([requestLang(), shopWords(), signedIn(), readGuest(cartCount)]);
  return (
    <>
        <p className="bg-amber-100 px-4 py-1 text-center text-xs">{t.sample}</p>
        <header className="mx-auto flex max-w-5xl flex-col gap-3 p-4">
          <div className="flex items-center justify-between">
            {/* Text stand-in until the approved logo file is supplied. */}
            <Link href="/" className="text-2xl font-bold">NollyJolly</Link>
            <LanguageSwitcher current={lang} />
          </div>
          <SearchBox label={t.search} button={t.go} />
          <nav className="flex flex-wrap gap-2">
            {(['cart', 'wishlist', 'compare', 'orders', 'support'] as const).map((k) => <Link key={k} href={`/${k}`} className="chip">{w(k)}{k === 'cart' && items > 0 && ` (${items})`}</Link>)}
            {account ? <Link href="/account" className="chip">{w('account')}</Link> : testShop() && <Link href="/sign-in" className="chip">{w('signIn')}</Link>}
          </nav>
        </header>
        <main className="mx-auto max-w-5xl space-y-8 px-4 pb-12">{children}</main>
    </>
  );
}
