import { notFound } from 'next/navigation';
import { Notice, type Search } from '@/components/shop';
import { formatPrice } from '@/lib/i18n';
import { requestLang } from '@/lib/request-lang';
import { getOrder, REQUEST_TYPES } from '@/lib/shop/orders';
import { readGuest, testShop } from '@/lib/shop/session';
import { shopWords } from '@/lib/shop/words';
import { myReviews } from '@/lib/support/cases';
import { appealReview, payTest, requestChange, submitReview } from '../../actions';
import { SubmitButton } from '@/components/submit-button';

export default async function OrderPage({ params, searchParams }: { params: Promise<{ number: string }>; searchParams: Search }) {
  const { number } = await params;
  if (!/^\d{1,12}$/.test(number)) notFound();
  const order = await readGuest((tx) => getOrder(tx, number));
  if (!order) notFound();
  const o = order as unknown as {
    status: string; payment: string; fulfilment: string; total: string; contact: string; name: string; district: string;
    address: string; hold_until: string | null; items: { id: string; name: string; quantity: number; price: string }[];
    requests: { id: string; type: string; status: string }[];
  };
  const [w, { lang }, search, reviews] = await Promise.all([shopWords(), requestLang(), searchParams, readGuest((tx) => myReviews(tx, number))]);
  const open = o.status !== 'cancelled';
  const delivered = o.fulfilment === 'delivered';
  const types = delivered ? REQUEST_TYPES.filter((t) => t !== 'cancel' && t !== 'address_change') : [];
  const canMove = open && ['unpacked', 'packed'].includes(o.fulfilment);
  const hidden = <input type="hidden" name="number" value={number} />;
  return (
    <>
      <h1 className="title">{w('order')} {number}</h1>
      <Notice search={search} />
      <p className="flex flex-wrap gap-2"><span className="chip">{w(o.status)}</span> <span className="chip">{w(o.payment)}</span> <span className="chip">{w(o.fulfilment)}</span></p>
      <ul className="panel">
        {o.items.map((i) => <li key={i.id}>{i.quantity} × {i.name}: {formatPrice(Number(i.price) * i.quantity, lang)}</li>)}
        <li className="font-bold">{w('total')}: {formatPrice(o.total, lang)}</li>
        <li>{o.name}, {o.address}, {o.district} · {o.contact}</li>
      </ul>
      {o.status === 'pending_confirmation' && testShop() && (
        <form action={payTest} className="panel">
          {hidden}
          <p>{w('heldUntil')} {o.hold_until}</p>
          <SubmitButton name="outcome" value="success" className="btn">{w('paySuccess')}</SubmitButton>{' '}
          <SubmitButton name="outcome" value="fail" className="btn-secondary">{w('payFail')}</SubmitButton>
        </form>
      )}
      {o.requests.map((r) => <p key={r.id}>{w(r.type)}: {w(r.status)}</p>)}
      {open && !delivered && o.fulfilment !== 'failed' && (
        <form action={requestChange}>
          {hidden}<input type="hidden" name="type" value="cancel" />
          <SubmitButton className="btn-danger">{w('cancelOrder')}</SubmitButton>
        </form>
      )}
      {canMove && (
        <form action={requestChange} className="panel">
          {hidden}<input type="hidden" name="type" value="address_change" />
          <label className="label">{w('newAddress')}<input name="reason" required minLength={5} maxLength={200} autoComplete="street-address" className="field" /></label>
          <p className="muted">{w('sameDistrict')}</p>
          <SubmitButton className="btn-secondary">{w('address_change')}</SubmitButton>
        </form>
      )}
      {types.length > 0 && (
        <form action={requestChange} className="panel">
          {hidden}
          <select name="type" aria-label={w('request')} className="field">{types.map((t) => <option key={t} value={t}>{w(t)}</option>)}</select>
          <label className="label">{w('reason')}<input name="reason" required minLength={3} maxLength={500} className="field" /></label>
          <SubmitButton className="btn-secondary">{w('request')}</SubmitButton>
        </form>
      )}
      {delivered && o.items.map((i) => {
        const r = reviews.find((x) => x.item === i.id);
        return (
          <div key={i.id} className="panel">
            <h2 className="font-semibold">{w('yourReview')}: {i.name}</h2>
            {r && <p>{w(r.status)}{r.reason && ` · ${r.reason}`}</p>}
            <form action={submitReview} className="space-y-2">
              {hidden}<input type="hidden" name="item" value={i.id} />
              <label className="label">{w('rating')}<select name="rating" defaultValue={r?.rating ?? 5} className="field">{[5, 4, 3, 2, 1].map((n) => <option key={n}>{n}</option>)}</select></label>
              <label className="label">{w('message')}<textarea name="body" required minLength={3} maxLength={1000} rows={3} defaultValue={r?.body} className="field py-2" /></label>
              <SubmitButton className="btn-secondary">{w('sendReview')}</SubmitButton>
            </form>
            {r?.status === 'rejected' && !r.appeal && (
              <form action={appealReview} className="space-y-2">
                {hidden}<input type="hidden" name="item" value={i.id} />
                <label className="label">{w('appeal')}<input name="body" required minLength={3} maxLength={500} className="field" /></label>
                <SubmitButton className="btn-secondary">{w('send')}</SubmitButton>
              </form>
            )}
          </div>
        );
      })}
      <p className="muted">{w('conditions')}</p>
    </>
  );
}
