import { ProductGrid } from '@/components/product-card';
import { byCodes } from '@/lib/catalog';
import { requestLang } from '@/lib/request-lang';
import { sharedCodes } from '@/lib/shop/orders';
import { readGuest } from '@/lib/shop/session';
import { shopWords } from '@/lib/shop/words';

export default async function SharedWishlistPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const [codes, w, { lang, t }] = await Promise.all([readGuest((tx) => sharedCodes(tx, token.slice(0, 64))), shopWords(), requestLang()]);
  const items = await byCodes(codes, lang);
  return (
    <>
      <h1 className="title">{w('wishlist')}</h1>
      {items.length ? <ProductGrid items={items} lang={lang} t={t} /> : <p>{w('notShared')}</p>}
    </>
  );
}
