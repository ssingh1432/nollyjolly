import { randomUUID } from 'node:crypto';
import Link from 'next/link';
import { Message, panel, type Search } from '@/components/owner';
import { ArrivalForm } from '@/components/arrival-form';
import { LABELS } from '@/lib/owner/arrival-labels';
import { arrivalChoices, recentArrivals } from '@/lib/owner/arrivals';
import { ownerRead } from '@/lib/owner/guard';
import { words } from '@/lib/owner/words';
import { publishArrival } from '../actions';

export default async function ArrivalPage({ searchParams }: { searchParams: Search }) {
  const search = await searchParams;
  const { choices, recent } = await ownerRead(async (tx) => ({ choices: await arrivalChoices(tx), recent: await recentArrivals(tx) }));
  const tr = await words();
  return (
    <>
      <h1 className="title">{tr('New shipment')}</h1>
      <Message search={search} />
      <ArrivalForm key={randomUUID()} id={randomUUID()} action={publishArrival} saved={search.done === '1'}
        categories={[...choices.categories]} products={[...choices.products]} suppliers={[...choices.suppliers]}
        labels={Object.fromEntries(LABELS.map((k) => [k, tr(k)]))} />
      {recent.length > 0 && (
        <section className={panel}>
          <h2 className="font-semibold">{tr('Recent shipments')}</h2>
          <p className="muted">{tr('Add photos on the product page.')}</p>
          {recent.map((r) => (
            <p key={`${r.id}-${r.sku}`} className="border-t pt-2 text-sm">
              <Link className="link" href={`/owner/products/${r.code}`}>{r.code} · {r.name}{r.size !== 'Standard' && ` · ${r.size}`}</Link>
              {' '}· {r.quantity} × रु {Number(r.selling_price)} · {tr('Cost per piece')} रु {Number(r.unit_cost).toFixed(2)} · {tr(r.state)}{r.supplier && ` · ${r.supplier}`}{r.bill && ` · ${tr('Bill')} ${r.bill}`}
            </p>
          ))}
        </section>
      )}
    </>
  );
}
