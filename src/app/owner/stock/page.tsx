import Link from 'next/link';
import { Field, Message, panel, primary, secondary, type Search } from '@/components/owner';
import { ownerRead } from '@/lib/owner/guard';
import { balances, KINDS, movements, pendingAdjustments } from '@/lib/owner/stock';
import { words } from '@/lib/owner/words';
import { decideAdjustment, requestAdjustment, setThreshold } from '../actions';
import { SubmitButton } from '@/components/submit-button';

const signed = (n: number) => (n > 0 ? `+${n}` : String(n));

export default async function StockPage({ searchParams }: { searchParams: Search }) {
  const search = await searchParams;
  const q = (search.q ?? '').slice(0, 80);
  const low = search.low === '1';
  const n = Math.max(1, Math.min(500, Number.parseInt(search.page ?? '1', 10) || 1));
  const data = await ownerRead(async (tx) => ({
    rows: await balances(tx, q, low, n), pending: await pendingAdjustments(tx), history: await movements(tx),
  }));
  const tr = await words();
  const change = (m: { on_hand_delta: number; damaged_delta: number }) =>
    `${tr('On hand')} ${signed(m.on_hand_delta)}, ${tr('Damaged')} ${signed(m.damaged_delta)}`;
  const link = (to: number) => `?${new URLSearchParams({ q, low: low ? '1' : '', page: String(to) })}`;
  const back = <><input type="hidden" name="back_q" value={q} /><input type="hidden" name="back_low" value={low ? '1' : ''} /><input type="hidden" name="back_page" value={n} /></>;
  return (
    <>
      <Message search={search} />
      <section className={panel}>
        <h2 className="font-semibold">{tr('Waiting for approval')}</h2>
        {data.pending.length === 0 && <p>{tr('Nothing waiting')}</p>}
        {data.pending.map((a) => (
          <form key={a.id} action={decideAdjustment} className="flex flex-wrap items-center gap-2 border-t pt-2">
            <input type="hidden" name="id" value={a.id} />{back}
            <span className="w-full">{a.sku}: {tr(a.kind)} · <b>{tr('On hand')} {a.on_hand} → {a.on_hand + a.on_hand_delta}</b>
              {a.damaged_delta !== 0 && ` · ${tr('Damaged')} ${a.damaged} → ${a.damaged + a.damaged_delta}`} · {a.reason} · {a.by}</span>
            <button name="decision" value="approve" className={primary}>{tr('Approve')}</button>
            <button name="decision" value="reject" className={secondary}>{tr('Reject')}</button>
          </form>
        ))}
      </section>
      <form className="flex flex-wrap items-end gap-2">
        <Field label={tr('Search')} name="q" defaultValue={q} />
        <label className="flex items-center gap-1 py-2"><input type="checkbox" name="low" value="1" defaultChecked={low} />{tr('Low stock')}</label>
        <button className={secondary}>{tr('Search')}</button>
      </form>
      {data.rows.map((v) => (
        <details key={v.id} className={panel}>
          <summary>
            {v.sku} · {v.name} · {tr('Available')} <b>{v.available}</b>
            {v.sells && v.available <= v.threshold && <span className="ml-2 text-error">{tr('Low stock')}</span>}
          </summary>
          <p className="text-sm">{tr('On hand')} {v.on_hand} · {tr('Reserved')} {v.reserved} · {tr('Damaged')} {v.damaged}</p>
          <form action={requestAdjustment} className="space-y-2">
            <input type="hidden" name="variant" value={v.id} />{back}
            <label className="label">{tr('What happened')}
              <select name="kind" required defaultValue="" className="field">
                <option value="" disabled>{tr('Choose one')}</option>
                {KINDS.map((k) => <option key={k} value={k}>{tr(k)}</option>)}
              </select>
            </label>
            <Field label={tr('Quantity')} name="quantity" type="number" min={0} max={100000} required />
            <Field label={tr('Reason')} name="reason" required minLength={3} maxLength={500} />
            <SubmitButton className={primary}>{tr('Save')}</SubmitButton>
          </form>
          <form action={setThreshold} className="flex items-end gap-2">
            <input type="hidden" name="variant" value={v.id} />{back}
            <Field label={tr('Low-stock level')} name="quantity" type="number" min={0} max={100000} defaultValue={v.threshold} required />
            <SubmitButton className={secondary}>{tr('Save')}</SubmitButton>
          </form>
        </details>
      ))}
      <nav className="flex justify-between">
        {n > 1 ? <Link href={link(n - 1)}>← {tr('Previous')}</Link> : <span />}
        {n * 20 < (data.rows[0]?.total ?? 0) && <Link href={link(n + 1)}>{tr('Next')} →</Link>}
      </nav>
      <details className={panel}>
        <summary className="font-semibold">{tr('Recent movements')}</summary>
        <ul className="text-sm">{data.history.map((m) => <li key={m.id}>{m.sku} · {change(m as never)} · {m.reason}</li>)}</ul>
      </details>
    </>
  );
}
