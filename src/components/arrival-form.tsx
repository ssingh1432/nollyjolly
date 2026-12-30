'use client';
import { useEffect, useState } from 'react';
import { SubmitButton } from '@/components/submit-button';
import { cost, importTax, marginOf, paisa, rupees } from '@/lib/pricing';

type Choice = { id: string; name: string };
const STORE = 'arrival-draft-2';
const line = () => ({ variant: '', name: '', category: '', quantity: '', goods: '', margin: '', price: '' });
const start = () => ({
  tax: '', taxClaimable: false, customs: '', freight: '', delivery: '', packaging: '25', store: '15',
  publish: true, lines: [line()],
});

export function ArrivalForm({ id, action, saved, categories, variants, labels }: {
  id: string; action: (f: FormData) => void; saved: boolean;
  categories: Choice[]; variants: Choice[]; labels: Record<string, string>;
}) {
  const t = (k: string) => labels[k] ?? k;
  const [s, setS] = useState(start);
  const [ready, setReady] = useState(false);
  // What was typed survives a refusal or a reload, in this tab only, and is cleared once saved.
  useEffect(() => {
    try {
      if (saved) sessionStorage.removeItem(STORE);
      else { const kept = sessionStorage.getItem(STORE); if (kept) setS(JSON.parse(kept)); }
    } catch {}
    setReady(true);
  }, [saved]);
  useEffect(() => { if (ready) try { sessionStorage.setItem(STORE, JSON.stringify(s)); } catch {} }, [s, ready]);

  const set = (change: Partial<ReturnType<typeof start>>) => setS((old) => ({ ...old, ...change }));
  const setLine = (i: number, change: Partial<ReturnType<typeof line>>) =>
    setS((old) => ({ ...old, lines: old.lines.map((l, n) => (n === i ? { ...l, ...change } : l)) }));

  const num = (v: string) => (v.trim() === '' ? 0n : paisa(v) ?? 0n);
  const priced = s.lines.map((l) => ({ quantity: /^\d{1,6}$/.test(l.quantity) ? Number(l.quantity) : 0, goods: num(l.goods), marginBp: paisa(l.margin) ?? -1n }));
  // Costs are shared once counts and totals are in; each price appears when that item has its own margin.
  const counted = (l: (typeof priced)[number]) => l.quantity > 0 && l.goods > 0n;
  const hasMargin = (l: (typeof priced)[number]) => l.marginBp >= 0n && l.marginBp < 10000n;
  const whole = priced.filter(counted).map((l) => ({ ...l, marginBp: hasMargin(l) ? l.marginBp : 0n }));
  const goods = whole.reduce((sum, l) => sum + l.goods, 0n);
  const tax = s.tax.trim() === '' ? importTax(goods, num(s.customs), num(s.freight)) : num(s.tax);
  const result = whole.length ? cost(whole, {
    tax: s.taxClaimable ? 0n : tax, customs: num(s.customs), freight: num(s.freight),
    extraPerPiece: num(s.delivery) + num(s.packaging) + num(s.store),
  }) : null;

  const input = (label: string, value: string, change: (v: string) => void, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="block text-sm font-medium">{t(label)}
      <input className="field" inputMode="decimal" value={value} onChange={(e) => change(e.target.value)}
        pattern="\d{1,9}(\.\d{1,2})?" {...props} />
    </label>
  );
  let next = 0;
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="payload" value={JSON.stringify({ id, ...s })} />
      {s.lines.map((l, i) => {
        const p = priced[i]!;
        const r = counted(p) ? result?.lines[next++] : undefined;
        const price = l.price.trim() !== '' ? paisa(l.price) ?? undefined : hasMargin(p) ? r?.suggested : undefined;
        return (
          <section key={i} className="panel">
            <label className="block text-sm font-medium">{t('Item')} {i + 1}
              <select className="field" value={l.variant} onChange={(e) => setLine(i, { variant: e.target.value })}>
                <option value="">{t('New product…')}</option>
                {variants.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
              </select>
            </label>
            {!l.variant && <>
              <label className="block text-sm font-medium">{t('Name (English)')}
                <input className="field" required maxLength={120} value={l.name} onChange={(e) => setLine(i, { name: e.target.value })} />
              </label>
              <label className="block text-sm font-medium">{t('Category')}
                <select className="field" required value={l.category} onChange={(e) => setLine(i, { category: e.target.value })}>
                  <option value="">—</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </label>
            </>}
            <div className="grid grid-cols-2 items-end gap-2">
              {input('Good pieces counted', l.quantity, (v) => setLine(i, { quantity: v }), { required: true, inputMode: 'numeric', pattern: '\\d{1,6}' })}
              {input('Total paid for these (Rs)', l.goods, (v) => setLine(i, { goods: v }), { required: true })}
            </div>
            {input('Margin % of selling price', l.margin, (v) => setLine(i, { margin: v }), { required: true, pattern: '\\d{1,2}(\\.\\d{1,2})?' })}
            {r && price !== undefined && (
              <p className="rounded-lg bg-tint p-2 text-sm">
                {t('Cost per piece')} रु {Number(r.unitCost).toFixed(2)} · {t('With extras')} रु {rupees(r.fullCost)}
                <br />
                <b className="text-base">{t('Selling price (Rs)')}: {rupees(price)}</b> · {t('Estimated margin')} {marginOf(price, r.fullCost)}%
                {price < r.fullCost && <b className="text-error"> · {t('Below cost')}</b>}
              </p>
            )}
            {input('Selling price (Rs)', l.price, (v) => setLine(i, { price: v }), { placeholder: r && hasMargin(p) ? rupees(r.suggested) : '' })}
            {s.lines.length > 1 && (
              <button type="button" className="btn-danger" onClick={() => set({ lines: s.lines.filter((_, n) => n !== i) })}>{t('Remove')}</button>
            )}
          </section>
        );
      })}
      {s.lines.length < 30 && <button type="button" className="btn-secondary w-full" onClick={() => set({ lines: [...s.lines, line()] })}>+ {t('Add item')}</button>}

      <section className="panel">
        <h2 className="font-semibold">{t('Shipment costs')}</h2>
        <div className="grid grid-cols-2 items-end gap-2">
          {input('Customs (Rs)', s.customs, (v) => set({ customs: v }))}
          {input('Freight (Rs)', s.freight, (v) => set({ freight: v }))}
        </div>
        {input('Tax (Rs). Empty = 13%', s.tax, (v) => set({ tax: v }), { placeholder: rupees(importTax(goods, num(s.customs), num(s.freight))) })}
        <label className="flex min-h-11 items-center gap-2 text-sm">
          <input type="checkbox" className="size-5" checked={s.taxClaimable} onChange={(e) => set({ taxClaimable: e.target.checked })} />
          {t('Tax can be claimed back')}
        </label>
        <h3 className="text-sm font-semibold">{t('Extra per piece')}</h3>
        <div className="grid grid-cols-3 items-end gap-2">
          {input('Delivery (Rs)', s.delivery, (v) => set({ delivery: v }), { placeholder: '0' })}
          {input('Packaging (Rs)', s.packaging, (v) => set({ packaging: v }), { placeholder: '0' })}
          {input('Store upkeep (Rs)', s.store, (v) => set({ store: v }), { placeholder: '0' })}
        </div>
      </section>

      {result && <p className="font-semibold">{t('Total cost')}: रु {rupees(result.total)}</p>}
      <label className="flex min-h-11 items-center gap-2 text-sm">
        <input type="checkbox" className="size-5" checked={s.publish} onChange={(e) => set({ publish: e.target.checked })} />
        {t('Put new products in the shop now')}
      </label>
      <SubmitButton className="btn w-full" disabled={!ready}>{t('Publish shipment')}</SubmitButton>
    </form>
  );
}
