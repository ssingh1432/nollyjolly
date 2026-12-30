import { randomUUID } from 'node:crypto';
import Link from 'next/link';
import { Message, type Search } from '@/components/owner';
import { ArrivalForm } from '@/components/arrival-form';
import { LABELS } from '@/lib/owner/arrival-labels';
import { arrivalChoices } from '@/lib/owner/arrivals';
import { ownerRead } from '@/lib/owner/guard';
import { words } from '@/lib/owner/words';
import { publishArrival } from '../actions';

export default async function ArrivalPage({ searchParams }: { searchParams: Search }) {
  const search = await searchParams;
  const choices = await ownerRead(arrivalChoices);
  const tr = await words();
  return (
    <>
      <h1 className="title">{tr('New shipment')}</h1>
      <Message search={search} />
      <ArrivalForm key={randomUUID()} id={randomUUID()} action={publishArrival} saved={search.done === '1'}
        categories={[...choices.categories]} products={[...choices.products]} suppliers={[...choices.suppliers]}
        labels={Object.fromEntries(LABELS.map((k) => [k, tr(k)]))} />
      <p className="muted">{tr('Add photos on the product page.')} <Link className="link" href="/owner/purchasing">{tr('Received')}</Link></p>
    </>
  );
}
