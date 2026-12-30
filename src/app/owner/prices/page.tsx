import { Field, Message, panel, primary, secondary, type Search } from '@/components/owner';
import { ownerRead } from '@/lib/owner/guard';
import { estimatedMargin, pendingPrices, priceList } from '@/lib/owner/prices';
import { words } from '@/lib/owner/words';
import { decidePrice, proposePrice } from '../actions';
import { SubmitButton } from '@/components/submit-button';

export default async function PricesPage({ searchParams }: { searchParams: Search }) {
  const search = await searchParams;
  const q = (search.q ?? '').slice(0, 80);
  const { pending, list } = await ownerRead(async (tx) => ({ pending: await pendingPrices(tx), list: await priceList(tx, q) }));
  const tr = await words();
  const npr = (v: string | null) => (v === null ? '—' : Number(v).toLocaleString('en-IN'));
  return (
    <>
      <Message search={search} />
      <section className={panel}>
        <h2 className="font-semibold">{tr('Waiting for approval')}</h2>
        {pending.length === 0 && <p>{tr('Nothing waiting')}</p>}
        {pending.map((p) => (
          <form key={p.id} action={decidePrice} className="flex flex-wrap items-center gap-2 border-t pt-2">
            <input type="hidden" name="id" value={p.id} />
            <span className="flex-1">{p.sku}: {npr(p.old_price)} → <b>{npr(p.new_price)}</b> · {p.reason} · {p.by}
              {p.fullCost && <span className="muted block">{tr('With extras')} रु {Number(p.fullCost).toFixed(2)} · {tr('Estimated margin')} {estimatedMargin(p.new_price, p.fullCost)}%</span>}</span>
            <button name="decision" value="approve" className={primary}>{tr('Approve')}</button>
            <button name="decision" value="reject" className={secondary}>{tr('Reject')}</button>
          </form>
        ))}
      </section>
      <form className="flex items-end gap-2"><Field label={tr('Search')} name="q" defaultValue={q} /><button className={secondary}>{tr('Search')}</button></form>
      {list.map((v) => {
        const margin = estimatedMargin(v.price, v.cost);
        return (
          <details key={v.id} className={panel}>
            <summary>{v.sku} · {v.name} · रु {npr(v.price)}{margin !== null && ` · ${tr('Estimated margin')} ${margin}%`}</summary>
            <form action={proposePrice} className="space-y-2">
              <input type="hidden" name="variant" value={v.id} />
              <Field label={tr('New price (NPR)')} name="price" inputMode="decimal" required pattern="\d{1,9}(\.\d{1,2})?" />
              <Field label={tr('Reason')} name="reason" required minLength={3} maxLength={500} />
              <SubmitButton className={primary}>{tr('Propose price')}</SubmitButton>
            </form>
          </details>
        );
      })}
    </>
  );
}
