import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Message, panel, type Search } from '@/components/owner';
import { OrderCard } from '@/components/order-card';
import { ownerRead } from '@/lib/owner/guard';
import { orderDetail } from '@/lib/owner/orders';
import { RequestForm } from '@/components/request-form';
import { ReturnForm } from '@/components/return-form';
import { words } from '@/lib/owner/words';

export default async function OwnerOrderPage({ params, searchParams }: { params: Promise<{ number: string }>; searchParams: Search }) {
  const { number } = await params;
  if (!/^\d{1,12}$/.test(number)) notFound();
  const found = await ownerRead((tx) => orderDetail(tx, number));
  if (!found) notFound();
  const tr = await words();
  return (
    <>
      <Message search={await searchParams} />
      <Link className="link" href="/owner/orders">← {tr('Orders')}</Link>
      <OrderCard order={found.order} />
      {found.requests.filter((r) => r.status === 'pending').map((r) => (
        <RequestForm key={r.id} back request={r} />
      ))}
      {found.returns.map((r) => <ReturnForm key={r.id} back={r} />)}
      {found.requests.length > 0 && (
        <section className={panel}>
          <h2 className="font-semibold">{tr('Customer requests')}</h2>
          {found.requests.map((r) => <p key={r.id}>{tr(r.type)}: {r.reason} · <b>{tr(['accepted', 'received'].includes(r.status) && !['cancel', 'address_change'].includes(r.type) ? `return_${r.status}` : r.status)}</b></p>)}
        </section>
      )}
    </>
  );
}
