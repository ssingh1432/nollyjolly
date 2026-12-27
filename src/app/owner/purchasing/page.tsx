import Link from 'next/link';
import { Choice, Field, Message, panel, primary, secondary, type Search } from '@/components/owner';
import { ownerRead } from '@/lib/owner/guard';
import { COUNTRIES, orders, suppliers } from '@/lib/owner/purchasing';
import { words } from '@/lib/owner/words';
import { addSupplier, createOrder, verifySupplier } from '../actions';
import { SubmitButton } from '@/components/submit-button';

export default async function PurchasingPage({ searchParams }: { searchParams: Search }) {
  const data = await ownerRead(async (tx) => ({ suppliers: await suppliers(tx), orders: await orders(tx) }));
  const tr = await words();
  return (
    <>
      <Message search={await searchParams} />
      <section className={panel}>
        <h2 className="font-semibold">{tr('Purchase orders')}</h2>
        {data.suppliers.length > 0 && (
          <form action={createOrder} className="flex items-end gap-2">
            <Choice label={tr('New order')} name="supplier" options={data.suppliers.map((s) => [s.id, `${s.name} (${s.country})`])} />
            <SubmitButton className={primary}>{tr('Add')}</SubmitButton>
          </form>
        )}
        {data.orders.map((o) => (
          <Link key={o.id} href={`/owner/purchasing/${o.id}`} className="flex justify-between border-t pt-2">
            <span>PO-{o.number} · {o.supplier}</span><span>रु {Number(o.total).toLocaleString('en-IN')} · {tr(o.status)}</span>
          </Link>
        ))}
      </section>
      <section className={panel}>
        <h2 className="font-semibold">{tr('Suppliers')}</h2>
        {data.suppliers.map((s) => (
          <div key={s.id} className="border-t pt-2">
            {s.code} · {s.name} · {s.country} · {tr(s.state)}
            {s.state === 'unverified' && (
              <form action={verifySupplier} className="flex items-end gap-2">
                <input type="hidden" name="id" value={s.id} />
                <Field label={tr('Verification evidence')} name="evidence" required minLength={3} />
                <SubmitButton className={secondary}>{tr('Verify')}</SubmitButton>
              </form>
            )}
          </div>
        ))}
        <form action={addSupplier} className="space-y-2 border-t pt-3">
          <Field label={tr('Supplier name')} name="name" required maxLength={120} />
          <Choice label={tr('Country')} name="country" options={COUNTRIES.map((c) => [c, c])} />
          <Field label={tr('Verification evidence')} name="evidence" maxLength={500} />
          <SubmitButton className={secondary}>{tr('Add')}</SubmitButton>
        </form>
      </section>
    </>
  );
}
