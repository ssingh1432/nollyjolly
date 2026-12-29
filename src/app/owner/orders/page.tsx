import { Message, panel, primary, secondary, type Search } from '@/components/owner';
import { ownerRead } from '@/lib/owner/guard';
import { openOrders } from '@/lib/owner/orders';
import { words } from '@/lib/owner/words';
import { advanceOrder, decideRequest } from '../actions';

const ACTION: Record<string, string> = { packed: 'Mark packed', handed_to_courier: 'Hand to courier', delivered: 'Mark delivered', failed: 'Delivery failed' };
const NEXT: Record<string, string[]> = { unpacked: ['packed'], packed: ['handed_to_courier'], handed_to_courier: ['delivered', 'failed'] };

export default async function OwnerOrdersPage({ searchParams }: { searchParams: Search }) {
  const { orders, requests } = await ownerRead(openOrders);
  const tr = await words();
  return (
    <>
      <Message search={await searchParams} />
      <h1 className="title">{tr('Orders')}</h1>
      {orders.length === 0 && <p>{tr('Nothing waiting')}</p>}
      {orders.map((o) => (
        <form key={o.id} action={advanceOrder} className={panel}>
          <input type="hidden" name="id" value={o.id} />
          <p className="flex items-baseline justify-between gap-2"><b className="text-lg">#{o.number}</b><b>रु {Number(o.total).toLocaleString('en-IN')}</b></p>
          <p className="flex flex-wrap gap-2 text-xs">{[o.payment, o.fulfilment].map((v) => <span key={v} className="rounded-full bg-tint px-2 py-1">{tr(v)}</span>)}</p>
          <p className="muted">{o.name}, {o.address} · {o.contact}</p>
          <div className="flex flex-wrap gap-2">
            {NEXT[o.fulfilment]?.map((to) => <button key={to} name="to" value={to} className={`${to === 'failed' ? 'btn-danger' : primary} flex-1`}>{tr(ACTION[to]!)}</button>)}
          </div>
        </form>
      ))}
      <h2 className="font-semibold">{tr('Customer requests')}</h2>
      {requests.length === 0 && <p>{tr('Nothing waiting')}</p>}
      {requests.map((r) => (
        <form key={r.id} action={decideRequest} className={panel}>
          <input type="hidden" name="id" value={r.id} />
          <p>{r.number} · {tr(r.type)} · {r.reason}</p>
          <button name="decision" value="approve" className={primary}>{tr('Approve')}</button>{' '}
          <button name="decision" value="reject" className={secondary}>{tr('Reject')}</button>
        </form>
      ))}
    </>
  );
}
