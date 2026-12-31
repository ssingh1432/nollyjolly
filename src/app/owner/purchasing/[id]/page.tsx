import { notFound } from 'next/navigation';
import { Choice, Field, Message, panel, primary, secondary, type Search } from '@/components/owner';
import { ownerRead } from '@/lib/owner/guard';
import { priceList } from '@/lib/owner/prices';
import { getOrder, STEPS } from '@/lib/owner/purchasing';
import { words } from '@/lib/owner/words';
import { addLine, moveOrder, receive } from '../../actions';
import { SubmitButton } from '@/components/submit-button';

export default async function OrderPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Search }) {
  const [{ id }, search] = await Promise.all([params, searchParams]);
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const q = (search.q ?? '').slice(0, 80);
  const data = await ownerRead(async (tx) => ({ order: await getOrder(tx, id), items: await priceList(tx, q, 1, 50) }));
  if (!data.order) notFound();
  const order = data.order as unknown as { number: string; supplier: string; status: string; country: string; lines: { id: string; sku: string; quantity: number; cost: string }[] };
  const tr = await words();
  const hidden = <input type="hidden" name="order" value={id} />;
  return (
    <>
      <Message search={search} />
      <h1 className="text-xl font-semibold">PO-{order.number} · {order.supplier} · {tr(order.status)}</h1>
      {order.country !== 'NP' && <p className="notice-warning">{tr('import_blocked')}</p>}
      <form action={moveOrder} className="flex gap-2">
        {hidden}
        {STEPS[order.status]?.filter((to) => to !== 'approved' || order.country === 'NP').map((to) => <SubmitButton key={to} name="to" value={to} className={secondary}>→ {tr(to)}</SubmitButton>)}
      </form>
      <ul className={panel}>
        {order.lines.map((l) => <li key={l.id}>{l.sku} · {l.quantity} × रु {Number(l.cost).toLocaleString('en-IN')}</li>)}
      </ul>
      {order.status === 'draft' && (
        <>
          <form className="flex items-end gap-2"><Field label={tr('Search')} name="q" defaultValue={q} /><button className={secondary}>{tr('Search')}</button></form>
          <form action={addLine} className={panel}>
            {hidden}
            <Choice label={tr('Products')} name="variant" options={data.items.map((v) => [v.id, `${v.sku} · ${v.name}`])} />
            <Field label={tr('Quantity')} name="quantity" type="number" min={1} max={100000} required />
            <Field label={tr('Unit cost (NPR)')} name="cost" inputMode="decimal" required pattern="\d{1,9}(\.\d{1,2})?" />
            <SubmitButton className={primary}>{tr('Add line')}</SubmitButton>
          </form>
        </>
      )}
      {(order.status === 'sent' || order.status === 'accepted') && (
        <form action={receive} className={panel}>
          {hidden}
          <h2 className="font-semibold">{tr('Record delivery')}</h2>
          {order.lines.map((l) => (
            <fieldset key={l.id} className="grid grid-cols-3 gap-2 border-t pt-2">
              <legend>{l.sku} ({l.quantity})</legend>
              <input type="hidden" name="item" value={l.id} />
              <Field label={tr('Accepted')} name={`accepted.${l.id}`} type="number" min={0} defaultValue={l.quantity} required />
              <Field label={tr('Damaged')} name={`damaged.${l.id}`} type="number" min={0} defaultValue={0} required />
              <Field label={tr('Rejected')} name={`rejected.${l.id}`} type="number" min={0} defaultValue={0} required />
            </fieldset>
          ))}
          <SubmitButton className={primary}>{tr('Record delivery')}</SubmitButton>
        </form>
      )}
    </>
  );
}
