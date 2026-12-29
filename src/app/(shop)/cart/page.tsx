import Link from 'next/link';
import { Notice, type Search } from '@/components/shop';
import { formatPrice } from '@/lib/i18n';
import { requestLang } from '@/lib/request-lang';
import { cart } from '@/lib/shop/orders';
import { readGuest } from '@/lib/shop/session';
import { shopWords } from '@/lib/shop/words';
import { setQuantity } from '../actions';
import { SubmitButton } from '@/components/submit-button';

export default async function CartPage({ searchParams }: { searchParams: Search }) {
  const { lang } = await requestLang();
  const [{ lines, total }, w, search] = await Promise.all([readGuest((tx) => cart(tx, lang)), shopWords(), searchParams]);
  return (
    <>
      <h1 className="title">{w('cart')}</h1>
      <Notice search={search} />
      {lines.length === 0 ? <p>{w('empty')}</p> : (
        <>
          {lines.map((l) => (
            <div key={l.variant} className="panel">
              <p className="font-semibold">{l.name} · {l.price ? formatPrice(l.price, lang) : '—'}</p>
              {!l.available && <p className="notice-error">{w('short')}</p>}
              <div className="flex items-end gap-2">
                <form action={setQuantity} className="flex items-end gap-2">
                  <input type="hidden" name="variant" value={l.variant} />
                  <label className="label">{w('quantity')}<input name="quantity" type="number" min={1} max={100} defaultValue={l.quantity} className="field w-24" /></label>
                  <SubmitButton className="btn-secondary">{w('update')}</SubmitButton>
                </form>
                <form action={setQuantity}>
                  <input type="hidden" name="variant" value={l.variant} /><input type="hidden" name="quantity" value="0" />
                  <SubmitButton className="btn-danger">{w('remove')}</SubmitButton>
                </form>
              </div>
            </div>
          ))}
          <p className="text-xl font-bold">{w('total')}: {formatPrice(total, lang)}</p>
          <p className="muted">{w('freeDelivery')}</p>
          {lines.every((l) => l.available) && <Link href="/checkout" className="btn-cta">{w('checkout')}</Link>}
        </>
      )}
    </>
  );
}
