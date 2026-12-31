import Link from 'next/link';
import { Field, Message, panel, primary, secondary, type Search } from '@/components/owner';
import { OrderCard } from '@/components/order-card';
import { ownerRead } from '@/lib/owner/guard';
import { findOrders, openOrders, PAGE } from '@/lib/owner/orders';
import { ReturnForm } from '@/components/return-form';
import { words } from '@/lib/owner/words';
import { decideRequest } from '../actions';

export default async function OwnerOrdersPage({ searchParams }: { searchParams: Search }) {
  const search = await searchParams;
  const q = (search.q ?? '').trim().replace(/^#/, '').slice(0, 80);
  const past = search.view === 'past' || q !== '';
  const n = Math.max(1, Math.min(500, Number.parseInt(search.page ?? '1', 10) || 1));
  const tr = await words();
  const data = await ownerRead(async (tx) => ({
    open: past ? null : await openOrders(tx), found: past ? await findOrders(tx, q, n) : null,
  }));
  const link = (to: number) => `?${new URLSearchParams({ view: 'past', q, page: String(to) })}`;
  return (
    <>
      <Message search={search} />
      <h1 className="title">{tr('Orders')}</h1>
      <nav className="flex gap-2">
        <Link href="/owner/orders" className={past ? secondary : primary}>{tr('To do')}</Link>
        <Link href="/owner/orders?view=past" className={past ? primary : secondary}>{tr('Past orders')}</Link>
      </nav>
      <form action="/owner/orders" className="flex items-end gap-2">
        <Field label={tr('Order number, name or contact')} name="q" defaultValue={q} />
        <button className={secondary}>{tr('Search')}</button>
      </form>
      {(data.open?.orders ?? data.found!.orders).map((o) => <OrderCard key={o.id} order={o} />)}
      {(data.open?.orders ?? data.found!.orders).length === 0 && <p>{tr(q ? 'Nothing found' : 'Nothing waiting')}</p>}
      {data.found && (
        <nav className="flex justify-between">
          {n > 1 ? <Link href={link(n - 1)}>← {tr('Previous')}</Link> : <span />}
          {n * PAGE < data.found.total && <Link href={link(n + 1)}>{tr('Next')} →</Link>}
        </nav>
      )}
      {data.open && (
        <>
          {data.open.returns.length > 0 && <h2 className="font-semibold">{tr('Waiting for the item to come back')}</h2>}
          {data.open.returns.map((r) => <ReturnForm key={r.id} back={r} />)}
          <h2 className="font-semibold">{tr('Customer requests')}</h2>
          {data.open.requests.length === 0 && <p>{tr('Nothing waiting')}</p>}
          {data.open.requests.map((r) => (
            <form key={r.id} action={decideRequest} className={panel}>
              <input type="hidden" name="id" value={r.id} />
              <p><Link className="link font-bold" href={`/owner/orders/${r.number}`}>#{r.number}</Link> · {tr(r.type)}</p>
              {r.type === 'address_change' ? (
                <>
                  <p className="muted">{tr('Address now')}: {r.oldAddress}, {r.district}</p>
                  <p>{tr('New address asked')}: <b>{r.reason}</b></p>
                  <p className="notice-warning">{tr('Approve only if this is a real address. The area stays the same.')}</p>
                </>
              ) : <p>{r.reason}</p>}
              <button name="decision" value="approve" className={primary}>{tr('Approve')}</button>{' '}
              <button name="decision" value="reject" className={secondary}>{tr('Reject')}</button>
            </form>
          ))}
        </>
      )}
    </>
  );
}
