import { Message, panel, primary, secondary, type Search } from '@/components/owner';
import { ownerRead } from '@/lib/owner/guard';
import { openOrders } from '@/lib/owner/orders';
import { words } from '@/lib/owner/words';
import { advanceOrder, decideRequest } from '../actions';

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
          <p><b>{o.number}</b> · रु {Number(o.total).toLocaleString('en-IN')} · {tr(o.payment)} · {tr(o.fulfilment)}</p>
          <p className="muted">{o.name}, {o.address} · {o.contact}</p>
          {NEXT[o.fulfilment]?.map((to) => <button key={to} name="to" value={to} className={secondary}>→ {tr(to)}</button>)}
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
