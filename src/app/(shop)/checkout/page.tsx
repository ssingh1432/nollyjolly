import { randomUUID } from 'node:crypto';
import { cookies } from 'next/headers';
import Link from 'next/link';
import { KeepInput, Refresh } from '@/components/form-memory';
import { Notice, VerifyContact, type Search } from '@/components/shop';
import { myContact } from '@/lib/account/accounts';
import { formatPrice } from '@/lib/i18n';
import { requestLang } from '@/lib/request-lang';
import { cart, DISTRICTS, isVerified } from '@/lib/shop/orders';
import { readGuest, testShop } from '@/lib/shop/session';
import { shopWords } from '@/lib/shop/words';
import { placeOrder } from '../actions';
import { SubmitButton } from '@/components/submit-button';

export default async function CheckoutPage({ searchParams }: { searchParams: Search }) {
  const jar = await cookies();
  const typed = jar.get('contact')?.value;
  const { lang } = await requestLang();
  const data = await readGuest(async (tx) => {
    // Signed-in customers already proved their contact.
    const own = await myContact(tx);
    return { ...(await cart(tx, lang)), contact: typed ?? own,
      verified: typed ? await isVerified(tx, typed) : Boolean(own) };
  });
  const contact = data.contact;
  const [w, search] = await Promise.all([shopWords(), searchParams]);
  return (
    <>
      <h1 className="title">{w('checkout')}</h1>
      <Refresh />
      <Notice search={search} />
      {!testShop() ? <p>{w('noPayment')}</p> : data.lines.length === 0 ? <p>{w('empty')}</p> : (
        <>
          <ul className="panel">
            {data.lines.map((l) => <li key={l.variant}>{l.quantity} × {l.name}: {l.line ? formatPrice(l.line, lang) : '—'}{!l.available && <span className="notice-error block">{w('short')}</span>}</li>)}
            <li className="text-xl font-bold">{w('total')}: {formatPrice(data.total, lang)}</li>
          </ul>
          <p className="muted">{w('freeDelivery')}</p>
          <p className="muted">{w('conditions')}</p>
          {!data.lines.every((l) => l.available) ? <Link href="/cart" className="btn-secondary">{w('cart')}</Link> : !data.verified ? <VerifyContact back="/checkout" contact={contact} testCode={jar.get('test_code')?.value} /> : (
            <form action={placeOrder} className="panel">
              <KeepInput id="checkout" />
              <p>✓ {contact}</p>
              {/* The key makes a double tap create one order. */}
              <input type="hidden" name="key" value={randomUUID()} />
              <input type="hidden" name="total" value={data.total} />
              <label className="label">{w('name')}<input name="name" required minLength={2} maxLength={100} autoComplete="name" className="field" /></label>
              <label className="label">{w('district')}
                <select name="district" className="field">{DISTRICTS.map((d) => <option key={d}>{d}</option>)}</select>
              </label>
              <label className="label">{w('address')}<input name="address" required minLength={5} maxLength={200} autoComplete="street-address" className="field" /></label>
              <SubmitButton className="btn-cta">{w('place')}</SubmitButton>
            </form>
          )}
        </>
      )}
    </>
  );
}
