import Link from 'next/link';
import { Choice, Field, Message, panel, primary, secondary, type Search } from '@/components/owner';
import { StateBadge } from '@/components/state-badge';
import { PERIODS, received } from '@/lib/owner/arrivals';
import { ownerRead } from '@/lib/owner/guard';
import { COUNTRIES, orders, suppliers } from '@/lib/owner/purchasing';
import { words } from '@/lib/owner/words';
import { addSupplier, createOrder, verifySupplier } from '../actions';
import { SubmitButton } from '@/components/submit-button';

const npr = (v: string | number) => Number(v).toLocaleString('en-IN', { maximumFractionDigits: 2 });

export default async function PurchasingPage({ searchParams }: { searchParams: Search }) {
  const search = await searchParams;
  const period = PERIODS.find((x) => x === search.period) ?? 'week';
  const data = await ownerRead(async (tx) => ({ suppliers: await suppliers(tx), orders: await orders(tx), received: await received(tx, period) }));
  const totals = data.received.reduce((sum, a) => ({ pieces: sum.pieces + a.pieces, cost: sum.cost + Number(a.total) }), { pieces: 0, cost: 0 });
  const names = { today: 'Today', week: '7 days', all: 'All' };
  const tr = await words();
  return (
    <>
      <Message search={search} />
      <div className="flex items-center justify-between gap-2">
        <h1 className="title">{tr('Purchasing')}</h1>
        <Link href="/owner/arrival" className={primary}>+ {tr('New shipment')}</Link>
      </div>
      <h2 className="font-semibold">{tr('Received')}</h2>
      <nav className="scroll-row">
        {PERIODS.map((x) => <Link key={x} href={`?period=${x}`} aria-current={x === period ? 'true' : undefined}
          className={x === period ? 'chip !bg-brand-ink !text-white' : 'chip'}>{tr(names[x])}</Link>)}
      </nav>
      <p className={`${panel} flex justify-between gap-2 !space-y-0`}>
        <span>{tr('shipments')}: {data.received.length} · {tr('pieces')}: {totals.pieces}</span>
        <b>{tr('Total cost')}: रु {npr(totals.cost)}</b>
      </p>
      {data.received.length === 0 && <p>{tr('Nothing found')}</p>}
      {data.received.map((a) => (
        <article key={a.id} className={panel}>
          <header>
            <b className="text-lg">{a.supplier ?? '—'}</b>
            <p className="muted">{a.bill && `${tr('Bill')} ${a.bill} · `}{new Date(a.received_at).toLocaleString('en-GB', { timeZone: 'Asia/Kathmandu', dateStyle: 'medium', timeStyle: 'short' })}</p>
          </header>
          {a.lines.map((l) => (
            <div key={`${l.code}-${l.size}`} className="border-t pt-2 md:grid md:grid-cols-[2fr_3fr] md:gap-3">
              <p className="flex items-start justify-between gap-2">
                <Link className="font-semibold" href={`/owner/products/${l.code}`}>{l.name}{l.size !== 'Standard' && ` · ${l.size}`} × {l.quantity}</Link>
                <StateBadge state={l.state} label={tr(l.state)} />
              </p>
              <dl className="grid grid-cols-3 gap-2 text-sm">
                <div><dt className="muted">{tr('Cost per piece')}</dt><dd className="font-semibold">रु {npr(l.unit)}</dd></div>
                <div><dt className="muted">{tr('Selling price (Rs)')}</dt><dd className="font-semibold">रु {npr(l.price)}</dd></div>
                <div><dt className="muted">{tr('Margin')}</dt><dd className="font-semibold">{Number(l.margin)}%</dd></div>
              </dl>
            </div>
          ))}
          <details className="border-t">
            <summary className="flex min-h-11 cursor-pointer items-center justify-between font-semibold"><span>{tr('Cost breakdown')}</span><span>रु {npr(a.total)}</span></summary>
            <dl className="grid grid-cols-[1fr_auto] gap-x-4 text-sm">
              {([['Goods', a.goods], ['Tax', a.tax_claimable ? 0 : a.tax], ['Customs (Rs)', a.customs], ['Freight (Rs)', a.freight],
                ['Insurance (Rs)', a.insurance], ['Handling (Rs)', a.handling], ['Other (Rs)', a.other]] as const).map(([name, value]) => (
                <div key={name} className="contents"><dt>{tr(name)}</dt><dd className="text-right">रु {npr(value)}</dd></div>
              ))}
            </dl>
            {a.tax_claimable && <p className="muted">{tr('Tax can be claimed back')}: रु {npr(a.tax)}</p>}
            <p className="muted">{tr('Extra per piece')}: रु {npr(a.extras)}</p>
          </details>
        </article>
      ))}
      <section className={panel}>
        <h2 className="font-semibold">{tr('Purchase orders')}</h2>
        {data.suppliers.length > 0 && (
          <form action={createOrder} className="flex items-end gap-2">
            <Choice label={tr('New order')} name="supplier" options={data.suppliers.map((s) => [s.id, `${s.name} (${tr(s.country)})`])} />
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
            {s.code} · {s.name} · {tr(s.country)} · {tr(s.state)}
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
          <Choice label={tr('Country')} name="country" options={COUNTRIES.map((c) => [c, tr(c)])} />
          <Field label={tr('Verification evidence')} name="evidence" maxLength={500} />
          <SubmitButton className={secondary}>{tr('Add')}</SubmitButton>
        </form>
      </section>
    </>
  );
}
