import Link from 'next/link';
import { Field, panel, primary, secondary } from '@/components/owner';
import type { OwnerOrder } from '@/lib/owner/orders';
import { words } from '@/lib/owner/words';
import { advanceOrder, refundOrder } from '@/app/owner/actions';

const ACTION: Record<string, string> = { packed: 'Mark packed', handed_to_courier: 'Hand to courier', delivered: 'Mark delivered', failed: 'Delivery failed' };
const NEXT: Record<string, string[]> = { unpacked: ['packed'], packed: ['handed_to_courier'], handed_to_courier: ['delivered', 'failed'] };
const ATTEMPTS = 2;
const rs = (v: string | number) => `रु ${Number(v).toLocaleString('en-IN')}`;

/** What to pack, where it goes and the next step. */
export async function OrderCard({ order: o }: { order: OwnerOrder }) {
  const tr = await words();
  const open = o.status === 'confirmed' || o.status === 'processing';
  return (
    <div className="space-y-2">
    <form action={advanceOrder} className={panel}>
      <input type="hidden" name="id" value={o.id} />
      <p className="flex items-baseline justify-between gap-2">
        <Link className="link text-lg font-bold" href={`/owner/orders/${o.number}`}>#{o.number}</Link><b>{rs(o.total)}</b>
      </p>
      <p className="flex flex-wrap gap-2 text-xs">
        {[o.status === 'cancelled' ? o.status : o.fulfilment === 'failed' ? 'failed delivery' : o.fulfilment, o.payment].map((v) => <span key={v} className="rounded-full bg-tint px-2 py-1">{tr(v)}</span>)}
        <span className="muted py-1">{o.placed}</span>
      </p>
      <ul className="divide-y divide-divider border-y border-divider">
        {o.items.map((i) => (
          <li key={i.sku} className="flex items-baseline gap-3 py-2">
            <b className="text-lg">{i.quantity}×</b>
            <span className="flex-1">{i.name}{i.size !== 'Standard' && <b> · {i.size}</b>}<span className="muted block">{i.sku}</span></span>
            <span>{rs(Number(i.price) * i.quantity)}</span>
          </li>
        ))}
      </ul>
      <p className="muted">{o.name}, {o.address} · {o.contact}</p>
      {open && (
        <div className="flex flex-wrap gap-2">
          {NEXT[o.fulfilment]?.map((to) => <button key={to} name="to" value={to} className={`${to === 'failed' ? 'btn-danger' : primary} flex-1`}>{tr(ACTION[to]!)}</button>)}
        </div>
      )}
      {open && o.fulfilment === 'failed' && (
        <div className="space-y-2">
          <p className="notice-warning">{tr('Delivery attempts')}: {o.attempts} / {ATTEMPTS}</p>
          <div className="flex flex-wrap gap-2">
            {o.attempts < ATTEMPTS && <button name="to" value="handed_to_courier" className={`${primary} flex-1`}>{tr('Send again')}</button>}
            <button name="to" value="returned" className="btn-danger flex-1">{tr('Returned to shop')}</button>
          </div>
          <p className="muted">{tr('Returned puts the pieces back in stock. Check them for damage.')}</p>
        </div>
      )}
      {o.payment === 'refund_due' && <p className="notice-warning">{tr('Refund to send')}: {rs(o.owed)}</p>}
      {o.refund && <p className="muted">{tr('Refund reference')}: {o.refund}</p>}
    </form>
    {o.payment === 'refund_due' && (
      <form action={refundOrder} className={panel}>
        <input type="hidden" name="id" value={o.id} />
        <Field label={`#${o.number} · ${tr('Refund reference')}`} name="reference" required minLength={3} maxLength={100} />
        <p className="muted">{tr('Send the money first. This only records it.')}</p>
        <button className={secondary}>{tr('Mark refunded')}</button>
      </form>
    )}
    </div>
  );
}
