'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { SubmitButton } from '@/components/submit-button';
import { MAX_PHOTOS, PHOTO_TYPES } from '@/lib/photo-limits';
import { cost, importTax, marginOf, paisa, rupees } from '@/lib/pricing';

type Choice = { id: string; name: string };
type Product = Choice & { sizes: { variant: string; label: string; price: string | null }[] };
type Size = { variant: string; label: string; quantity: string; goods: string; price: string; was?: string | null };
const newSize = (): Size => ({ variant: '', label: '', quantity: '', goods: '', price: '' });
const STORE = 'arrival-draft-6';
const line = () => ({
  key: Math.random().toString(36).slice(2), product: '', name: '', category: '', quantity: '', goods: '', margin: '', price: '',
  sizes: [] as Size[], separate: false,
});
// Photos cannot be saved in the tab's storage. Held in memory so a refused form keeps them until a reload.
const chosen = new Map<string, File[]>();
/** The size the whole request may be, under the server's 9 MB limit. */
const MAX_REQUEST_PHOTOS = 8 * 1024 * 1024;

/** Phone photos are several MB each, so they are made smaller before sending. The server checks them again. */
async function shrink(file: File) {
  try {
    const image = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const scale = Math.min(1, 1600 / Math.max(image.width, image.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(image.width * scale);
    canvas.height = Math.round(image.height * scale);
    canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/jpeg', 0.82));
    return blob ? new File([blob], 'photo.jpg', { type: 'image/jpeg' }) : file;
  } catch {
    return file;
  }
}
const start = () => ({
  tax: '', taxClaimable: false, customs: '', freight: '', insurance: '', handling: '', other: '', delivery: '', packaging: '25', store: '15',
  publish: true, lines: [line()], supplier: '', supplierName: '', supplierCountry: 'NP', bill: '', supplierEvidence: '', allowLoss: false,
});

export function ArrivalForm({ id, action, saved, categories, products, suppliers, labels }: {
  id: string; action: (f: FormData) => void; saved: boolean;
  categories: Choice[]; products: Product[]; suppliers: (Choice & { state: string; country: string })[]; labels: Record<string, string>;
}) {
  const t = (k: string) => labels[k] ?? k;
  const [s, setS] = useState(start);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(0);
  const [, redraw] = useState(0);
  const pick = async (key: string, files: File[]) => {
    setBusy((n) => n + 1);
    chosen.set(key, await Promise.all(files.slice(0, MAX_PHOTOS).map(shrink)));
    setBusy((n) => n - 1);
  };
  // What was typed survives a refusal or a reload, in this tab only, and is cleared once saved.
  useEffect(() => {
    try {
      if (saved) { sessionStorage.removeItem(STORE); chosen.clear(); }
      else { const kept = sessionStorage.getItem(STORE); if (kept) setS(JSON.parse(kept)); }
      redraw((n) => n + 1);
    } catch {}
    setReady(true);
  }, [saved]);
  useEffect(() => { if (ready) try { sessionStorage.setItem(STORE, JSON.stringify(s)); } catch {} }, [s, ready]);

  const set = (change: Partial<ReturnType<typeof start>>) => setS((old) => ({ ...old, ...change }));
  const setLine = (i: number, change: Partial<ReturnType<typeof line>>) =>
    setS((old) => ({ ...old, lines: old.lines.map((l, n) => (n === i ? { ...l, ...change } : l)) }));

  const num = (v: string) => (v.trim() === '' ? 0n : paisa(v) ?? 0n);
  const count = (v: string) => (/^\d{1,6}$/.test(v) ? Number(v) : 0);
  const pieces = (l: ReturnType<typeof line>) =>
    l.sizes.length ? l.sizes.reduce((sum, z) => sum + count(z.quantity), 0) : count(l.quantity);
  const separate = (l: ReturnType<typeof line>) => l.separate && l.sizes.length > 0;
  const photoBytes = s.lines.reduce((sum, l) => sum + (l.product ? 0 : (chosen.get(l.key) ?? []).reduce((n, x) => n + x.size, 0)), 0);
  // One costing row per item, or per size when the sizes cost different amounts.
  const rows = s.lines.flatMap((l, i) => {
    const marginBp = paisa(l.margin) ?? -1n;
    return separate(l)
      ? l.sizes.map((z, n) => ({ id: `${i}.${n}`, quantity: count(z.quantity), goods: num(z.goods), marginBp }))
      : [{ id: `${i}`, quantity: pieces(l), goods: num(l.goods), marginBp }];
  }).filter((r) => r.quantity > 0 && r.goods > 0n);
  // Costs are shared once counts and totals are in; each price appears when that item has its own margin.
  const hasMargin = (bp: bigint) => bp >= 0n && bp < 10000n;
  const goods = rows.reduce((sum, r) => sum + r.goods, 0n);
  const tax = s.tax.trim() === '' ? importTax(goods, num(s.customs), num(s.freight) + num(s.insurance)) : num(s.tax);
  const result = rows.length ? cost(rows.map((r) => ({ ...r, marginBp: hasMargin(r.marginBp) ? r.marginBp : 0n })), {
    tax: s.taxClaimable ? 0n : tax, customs: num(s.customs), freight: num(s.freight) + num(s.insurance) + num(s.handling) + num(s.other),
    extraPerPiece: num(s.delivery) + num(s.packaging) + num(s.store),
  }) : null;
  const costed = (id: string) => {
    const at = rows.findIndex((r) => r.id === id);
    return at < 0 ? undefined : { ...result!.lines[at]!, hasMargin: hasMargin(rows[at]!.marginBp) };
  };

  const input = (label: string, value: string, change: (v: string) => void, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="block text-sm font-medium">{t(label)}
      <input className="field" inputMode="decimal" value={value} onChange={(e) => change(e.target.value)}
        pattern="\d{1,9}(\.\d{1,2})?" {...props} />
    </label>
  );
  let next = 0;
  // Set while the items render, so the confirmation below them knows.
  let loss = false;
  const importing = (s.supplier ? suppliers.find((x) => x.id === s.supplier)?.country : s.supplierCountry) !== 'NP';
  return (
    <form className="space-y-3" action={(f) => {
      s.lines.forEach((l, i) => { if (!l.product) for (const photo of chosen.get(l.key) ?? []) f.append(`photo.${i}`, photo); });
      return action(f);
    }}>
      <input type="hidden" name="payload" value={JSON.stringify({ id, ...s })} />
      <section className="space-y-3 rounded-xl border border-divider bg-surface p-4">
        <label className="block text-sm font-medium">{t('Bought from')}
          <select className="field" value={s.supplier} onChange={(e) => set({ supplier: e.target.value })}>
            <option value="">{t('New supplier…')}</option>
            {suppliers.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
          </select>
        </label>
        {!s.supplier && <>
          <label className="block text-sm font-medium">{t('Supplier name')}
            <input className="field" required maxLength={120} value={s.supplierName} onChange={(e) => set({ supplierName: e.target.value })} />
          </label>
          <label className="block text-sm font-medium">{t('Country')}
            <select className="field" value={s.supplierCountry} onChange={(e) => set({ supplierCountry: e.target.value })}>
              <option value="NP">{t('Nepal')}</option><option value="IN">{t('India')}</option><option value="CN">{t('China')}</option>
            </select>
          </label>
        </>}
        {suppliers.find((x) => x.id === s.supplier)?.state !== 'verified' && (
          <label className="block text-sm font-medium">{t('How did you check this supplier?')}
            <input className="field" required minLength={3} maxLength={500} placeholder={t('e.g. saw PAN certificate')}
              value={s.supplierEvidence ?? ''} onChange={(e) => set({ supplierEvidence: e.target.value })} />
          </label>
        )}
        {importing && <p role="alert" className="notice-warning">{t('import_blocked')}</p>}
        <label className="block text-sm font-medium">{t('Bill number (if any)')}
          <input className="field" maxLength={60} value={s.bill} onChange={(e) => set({ bill: e.target.value })} />
        </label>
      </section>

      {s.lines.map((l, i) => {
        const shared = separate(l) ? undefined : costed(`${i}`);
        const typed = (v: string) => (v.trim() === '' ? undefined : paisa(v) ?? undefined);
        const common = typed(l.price) ?? (shared?.hasMargin ? shared.suggested : undefined);
        const summary = (r: NonNullable<ReturnType<typeof costed>>, price: bigint) => (loss ||= price < r.fullCost,
          <p className="rounded-lg bg-tint p-2 text-sm">
            {t('Cost per piece')} रु {Number(r.unitCost).toFixed(2)} · {t('With extras')} रु {rupees(r.fullCost)}
            <br />
            <b className="text-base">{t('Selling price (Rs)')}: {rupees(price)}</b> · {t('Estimated margin')} {marginOf(price, r.fullCost)}%
            {price < r.fullCost && <b className="text-error"> · {t('Below cost')}</b>}
          </p>
        );
        return (
          <section key={l.key} className="panel">
            <label className="block text-sm font-medium">{t('Item')} {i + 1}
              <select className="field" value={l.product} onChange={(e) => {
                const found = products.find((x) => x.id === e.target.value);
                setLine(i, { product: e.target.value, separate: false,
                  sizes: (found?.sizes ?? []).map((z) => ({ ...newSize(), variant: z.variant, label: z.label, was: z.price })) });
              }}>
                <option value="">{t('New product…')}</option>
                {products.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
              </select>
            </label>
            {!l.product && <>
              <label className="block text-sm font-medium">{t('Name (English)')}
                <input className="field" required maxLength={120} value={l.name} onChange={(e) => setLine(i, { name: e.target.value })} />
              </label>
              <label className="block text-sm font-medium">{t('Category')}
                <select className="field" required value={l.category} onChange={(e) => setLine(i, { category: e.target.value })}>
                  <option value="">—</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </label>
              <Link className="link" href="/owner/categories">+ {t('New category')}</Link>
            </>}
            {l.sizes.length > 0 && (
              <label className="flex min-h-11 items-center gap-2 text-sm">
                <input type="checkbox" className="size-5" checked={l.separate} onChange={(e) => setLine(i, { separate: e.target.checked })} />
                {t('Different cost per size / colour')}
              </label>
            )}
            {l.sizes.map((z, n) => {
              const change = (c: Partial<Size>) => setLine(i, { sizes: l.sizes.map((x, m) => (m === n ? { ...x, ...c } : x)) });
              const r = separate(l) ? costed(`${i}.${n}`) : shared;
              const price = typed(z.price) ?? (separate(l) ? (r?.hasMargin ? r.suggested : undefined) : common);
              return (
                <div key={n} className="space-y-2 border-t border-divider pt-2">
                  <div className="flex items-end gap-2">
                    <label className="block flex-1 text-sm font-medium">{t('Size / colour')}
                      <input className="field" required maxLength={60} readOnly={Boolean(z.variant)} value={z.label} onChange={(e) => change({ label: e.target.value })} />
                    </label>
                    <label className="block w-24 text-sm font-medium">{t('Pieces')}
                      <input className="field" required={!z.variant} inputMode="numeric" pattern="\d{1,6}" placeholder="0" value={z.quantity} onChange={(e) => change({ quantity: e.target.value })} />
                    </label>
                    {!z.variant && <button type="button" className="btn-danger" aria-label={t('Remove')}
                      onClick={() => setLine(i, { sizes: l.sizes.filter((_, m) => m !== n) })}>✕</button>}
                  </div>
                  <div className="grid grid-cols-2 items-end gap-2">
                    {separate(l) && input('Total paid for these (Rs)', z.goods, (v) => change({ goods: v }), { required: count(z.quantity) > 0 })}
                    {input('Own price (Rs)', z.price, (v) => change({ price: v }), { placeholder: price === undefined ? '' : rupees(price) })}
                  </div>
                  {z.was && <p className="muted">{t('Price now')}: रु {Number(z.was)}{price !== undefined && ` → रु ${rupees(price)}`}</p>}
                  {separate(l) && r && price !== undefined && summary(r, price)}
                </div>
              );
            })}
            {l.sizes.length < 30 && (
              <button type="button" className="btn-secondary" onClick={() => setLine(i, { sizes: [...l.sizes, newSize()] })}>
                + {t('Add size / colour')}
              </button>
            )}
            {!separate(l) && (
              <div className="grid grid-cols-2 items-end gap-2">
                {l.sizes.length
                  ? <p className="text-sm font-medium">{t('Good pieces counted')}<span className="field flex items-center">{pieces(l)}</span></p>
                  : input('Good pieces counted', l.quantity, (v) => setLine(i, { quantity: v }), { required: true, inputMode: 'numeric', pattern: '\\d{1,6}' })}
                {input('Total paid for these (Rs)', l.goods, (v) => setLine(i, { goods: v }), { required: true })}
              </div>
            )}
            {!l.product && (
              <label className="block text-sm font-medium">{t('Photos')}
                <input className="field py-2" type="file" multiple accept={PHOTO_TYPES.join(',')}
                  onChange={(e) => pick(l.key, [...(e.target.files ?? [])])} />
                {chosen.has(l.key) && <span className="muted">{t('Photos ready')}: {chosen.get(l.key)!.length}</span>}
              </label>
            )}
            {input('Margin % of selling price', l.margin, (v) => setLine(i, { margin: v }), { required: true, pattern: '\\d{1,2}(\\.\\d{1,2})?' })}
            {!separate(l) && <>
              {shared && common !== undefined && summary(shared, common)}
              {input(l.sizes.length ? 'Price for all sizes (Rs)' : 'Selling price (Rs)', l.price, (v) => setLine(i, { price: v }),
                { placeholder: shared?.hasMargin ? rupees(shared.suggested) : '' })}
            </>}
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
          {input('Insurance (Rs)', s.insurance, (v) => set({ insurance: v }))}
          {input('Handling (Rs)', s.handling, (v) => set({ handling: v }))}
          {input('Other (Rs)', s.other, (v) => set({ other: v }))}
        </div>
        {input('Tax (Rs). Empty = 13%', s.tax, (v) => set({ tax: v }), { placeholder: rupees(importTax(goods, num(s.customs), num(s.freight) + num(s.insurance))) })}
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
      {loss && (
        <div role="alert" className="notice-error space-y-2">
          <p className="font-semibold">{t('Some items sell below cost.')}</p>
          <label className="flex min-h-11 items-center gap-2 text-sm">
            <input type="checkbox" className="size-5" checked={s.allowLoss} onChange={(e) => set({ allowLoss: e.target.checked })} />
            {t('I know this sells at a loss')}
          </label>
        </div>
      )}
      {photoBytes > MAX_REQUEST_PHOTOS && <p role="alert" className="notice-error">{t('Too many photos for one shipment')}</p>}
      <SubmitButton className="btn w-full" disabled={!ready || busy > 0 || (loss && !s.allowLoss) || photoBytes > MAX_REQUEST_PHOTOS}>{t('Publish shipment')}</SubmitButton>
    </form>
  );
}
