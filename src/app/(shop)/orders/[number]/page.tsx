import { notFound } from 'next/navigation';
import { Notice, type Search } from '@/components/shop';
import { formatPrice } from '@/lib/i18n';
import { requestLang } from '@/lib/request-lang';
import { getOrder, REQUEST_TYPES } from '@/lib/shop/orders';
import { readGuest, testShop } from '@/lib/shop/session';
import { shopWords } from '@/lib/shop/words';
import { payTest, requestChange } from '../../actions';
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
  const [w, { lang }, search] = await Promise.all([shopWords(), requestLang(), searchParams]);
  const open = o.status !== 'cancelled';
  const delivered = o.fulfilment === 'delivered';
  const types = REQUEST_TYPES.filter((t) => t !== 'cancel' && (delivered ? t !== 'address_change'
    : t === 'address_change' && open && ['unpacked', 'packed'].includes(o.fulfilment)));
  const hidden = <input type="hidden" name="number" value={number} />;
  return (
    <>
      <h1 className="title">{w('order')} {number}</h1>
      <Notice search={search} />
      <p><span className="chip">{w(o.status)}</span> <span className="chip">{w(o.payment)}</span> <span className="chip">{w(o.fulfilment)}</span></p>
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
      {types.length > 0 && (
        <form action={requestChange} className="panel">
          {hidden}
          <select name="type" aria-label={w('request')} className="field">{types.map((t) => <option key={t} value={t}>{w(t)}</option>)}</select>
          <label className="label">{w('reason')}<input name="reason" required minLength={3} maxLength={500} className="field" /></label>
          <SubmitButton className="btn-secondary">{w('request')}</SubmitButton>
        </form>
      )}
      <p className="muted">{w('conditions')}</p>
    </>
  );
}
