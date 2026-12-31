import Link from 'next/link';
import { panel, primary } from '@/components/owner';
import type { OwnerOrder } from '@/lib/owner/orders';
import { words } from '@/lib/owner/words';
import { advanceOrder } from '@/app/owner/actions';

const ACTION: Record<string, string> = { packed: 'Mark packed', handed_to_courier: 'Hand to courier', delivered: 'Mark delivered', failed: 'Delivery failed' };
const NEXT: Record<string, string[]> = { unpacked: ['packed'], packed: ['handed_to_courier'], handed_to_courier: ['delivered', 'failed'] };
const rs = (v: string | number) => `रु ${Number(v).toLocaleString('en-IN')}`;

/** What to pack, where it goes and the next step. */
export async function OrderCard({ order: o }: { order: OwnerOrder }) {
  const tr = await words();
  const open = o.status === 'confirmed' || o.status === 'processing';
  return (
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
    </form>
  );
}
