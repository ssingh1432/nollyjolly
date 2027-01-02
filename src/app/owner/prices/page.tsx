import Link from 'next/link';
import { Field, Message, panel, primary, secondary, type Search } from '@/components/owner';
import { ownerRead } from '@/lib/owner/guard';
import { estimatedMargin, pendingPrices, PRICE_PAGE, priceList } from '@/lib/owner/prices';
import { words } from '@/lib/owner/words';
import { decidePrice, proposePrice } from '../actions';
import { SubmitButton } from '@/components/submit-button';

export default async function PricesPage({ searchParams }: { searchParams: Search }) {
  const search = await searchParams;
  const q = (search.q ?? '').slice(0, 80);
  const n = Math.max(1, Math.min(500, Number.parseInt(search.page ?? '1', 10) || 1));
  const { pending, list } = await ownerRead(async (tx) => ({ pending: await pendingPrices(tx), list: await priceList(tx, q, n) }));
  const tr = await words();
  const below = (price: string | null, cost: string | null) => price !== null && cost !== null && Number(price) < Number(cost);
  const npr = (v: string | null) => (v === null ? '—' : Number(v).toLocaleString('en-IN'));
  const back = <><input type="hidden" name="back_q" value={q} /><input type="hidden" name="back_page" value={n} /></>;
  return (
    <>
      <Message search={search} />
      <section className={panel}>
        <h2 className="font-semibold">{tr('Waiting for approval')}</h2>
        {pending.length === 0 && <p>{tr('Nothing waiting')}</p>}
        {pending.map((p) => (
          <form key={p.id} action={decidePrice} className="flex flex-wrap items-center gap-2 border-t pt-2">
            <input type="hidden" name="id" value={p.id} />{back}
            <span className="w-full">{p.sku}: {npr(p.old_price)} → <b>{npr(p.new_price)}</b> · {p.reason} · {p.by}
              {p.fullCost && <span className="muted block">{tr('With extras')} रु {Number(p.fullCost).toFixed(2)} · {tr('Estimated margin')} {estimatedMargin(p.new_price, p.fullCost)}%</span>}
              {below(p.new_price, p.fullCost) && <span className="notice-error block">{tr('Below cost: you lose money on every sale.')}</span>}</span>
            {below(p.new_price, p.fullCost) && (
              <label className="flex min-h-11 w-full items-center gap-2 text-sm">
                <input type="checkbox" name="allowLoss" value="yes" className="size-5" />{tr('I know this sells at a loss')}
              </label>
            )}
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
            <summary>{v.sku} · {v.name} · रु {npr(v.price)}{margin !== null && ` · ${tr('Estimated margin')} ${margin}%`}
              {below(v.price, v.cost) && <b className="text-error"> · {tr('Below cost')}</b>}</summary>
            <form action={proposePrice} className="space-y-2">
              <input type="hidden" name="variant" value={v.id} />{back}
              {v.cost == null
                ? <Field label={tr('Full cost per piece (Rs)')} name="cost" inputMode="decimal" required pattern="\d{1,9}(\.\d{1,2})?" />
                : <p className="muted">{tr('Cost per piece')} रु {Number(v.cost).toFixed(2)}</p>}
              <Field label={tr('Margin % of selling price')} name="margin" inputMode="decimal" required pattern="\d{1,2}(\.\d{1,2})?" />
              <Field label={tr('Price (Rs). Empty = from cost and margin')} name="price" inputMode="decimal" pattern="\d{1,9}(\.\d{1,2})?" />
              <Field label={tr('Reason')} name="reason" required minLength={3} maxLength={500} />
              <SubmitButton className={primary}>{tr('Propose price')}</SubmitButton>
            </form>
          </details>
        );
      })}
      <nav className="flex justify-between">
        {n > 1 ? <Link href={`?${new URLSearchParams({ q, page: String(n - 1) })}`}>← {tr('Previous')}</Link> : <span />}
        {n * PRICE_PAGE < (list[0]?.total ?? 0) && <Link href={`?${new URLSearchParams({ q, page: String(n + 1) })}`}>{tr('Next')} →</Link>}
      </nav>
    </>
  );
}
