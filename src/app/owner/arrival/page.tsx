import { requestLang } from '@/lib/request-lang';
import { randomUUID } from 'node:crypto';
import Link from 'next/link';
import { Message, type Search } from '@/components/owner';
import { ArrivalForm } from '@/components/arrival-form';
import { LABELS } from '@/lib/owner/arrival-labels';
import { arrivalChoices, received } from '@/lib/owner/arrivals';
import { ownerRead } from '@/lib/owner/guard';
import { words } from '@/lib/owner/words';
import { publishArrival } from '../actions';

export default async function ArrivalPage({ searchParams }: { searchParams: Search }) {
  const search = await searchParams;
  const choices = await ownerRead(arrivalChoices);
  const id = /^[0-9a-f-]{36}$/i.test(search.shipment ?? '') ? search.shipment! : null;
  const saved = id ? (await ownerRead((tx) => received(tx, 'all', id)))[0] : undefined;
  const tr = await words();
  const { lang } = await requestLang();
  return (
    <>
      <h1 className="title">{tr('New shipment')}</h1>
      <Message search={search} />
      {saved && (
        <section className="panel">
          <h2 className="font-semibold">{tr('Shipment saved')}: {saved.pieces} {tr('pieces')} · रु {Number(saved.total).toLocaleString('en-IN')}</h2>
          {saved.lines.map((l) => (
            <p key={l.code + l.size} className="border-t border-divider pt-2">
              <Link className="link" href={`/owner/products/${l.code}`}>{l.code} · {l.name}</Link> · {l.size} · {l.quantity} × रु {Number(l.price)}
              <span className="muted block">{tr(l.state)}</span>
            </p>
          ))}
        </section>
      )}
      <ArrivalForm key={randomUUID()} id={randomUUID()} action={publishArrival} saved={search.done === '1'}
        categories={choices.categories.map((c) => ({ id: c.id, name: (lang === 'ne' && c.ne) || c.name }))} products={[...choices.products]} suppliers={[...choices.suppliers]}
        labels={Object.fromEntries(LABELS.map((k) => [k, tr(k)]))} />
      <p className="muted">{tr('Add photos on the product page.')} <Link className="link" href="/owner/purchasing">{tr('Received')}</Link></p>
    </>
  );
}
