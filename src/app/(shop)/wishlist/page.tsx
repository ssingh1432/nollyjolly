import { ProductGrid } from '@/components/product-card';
import { Notice, type Search } from '@/components/shop';
import { byCodes } from '@/lib/catalog';
import { requestLang } from '@/lib/request-lang';
import { wishlistCodes } from '@/lib/shop/orders';
import { readGuest } from '@/lib/shop/session';
import { shopWords } from '@/lib/shop/words';
import { siteUrl } from '@/lib/site';
import { shareList, stopSharing } from '../actions';
import { SubmitButton } from '@/components/submit-button';

export default async function WishlistPage({ searchParams }: { searchParams: Search }) {
  const [codes, w, { lang, t }, search] = await Promise.all([readGuest(wishlistCodes), shopWords(), requestLang(), searchParams]);
  const items = await byCodes(codes, lang);
  const link = /^[\w-]{32}$/.test(search.link ?? '') ? `${siteUrl()}/wishlist/shared/${search.link}` : null;
  return (
    <>
      <h1 className="title">{w('wishlist')}</h1>
      <Notice search={search} />
      {items.length ? <ProductGrid items={items} lang={lang} t={t} /> : <p>{w('empty')}</p>}
      {link && <p className="notice-success break-all">{w('shareLink')} {link}</p>}
      {items.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <form action={shareList}><SubmitButton className="btn-secondary">{w('share')}</SubmitButton></form>
          <form action={stopSharing}><SubmitButton className="btn-danger">{w('stopShare')}</SubmitButton></form>
        </div>
      )}
    </>
  );
}
