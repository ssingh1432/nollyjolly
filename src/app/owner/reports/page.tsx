import { panel } from '@/components/owner';
import { ownerRead } from '@/lib/owner/guard';
import { MONTHLY_TARGET, report } from '@/lib/owner/reports';
import { words } from '@/lib/owner/words';

const rs = (v: unknown) => `रु ${Number(v).toLocaleString('en-IN')}`;

export default async function ReportsPage() {
  const r = await ownerRead(report);
  const tr = await words();
  const cards: [string, string[]][] = [
    ['Sales this month', [`${rs(r.sales.sales)} of ${rs(MONTHLY_TARGET)} target`, `${r.sales.orders} orders · average ${rs(r.sales.average)}`]],
    ['Money', [`Refunds due ${rs(r.other.refundsDue)}`, 'Test payments only: no money received']],
    ['Orders, all time', [`${r.other.delivered} delivered · ${r.other.failed} failed · ${r.other.cancelled} cancelled`]],
    ['Customers', [`${r.customers.buyers} buyers · ${r.customers.repeat} repeat`, `Rating ${r.customers.rating ?? 'not enough data yet'} · ${r.customers.cases} open cases`]],
    ['Top products', r.products.length ? r.products.map((p) => `${p.name}: ${p.units} · ${rs(p.sales)}`) : ['not enough data yet']],
    ['Unsold for 30 days', r.unsold.length ? r.unsold.map((u) => `${u.name} ${u.variant}: ${u.units} · ${u.cost ? `cost ${rs(Number(u.cost) * u.units)}` : 'cost missing'}`) : ['None']],
    ['Messages waiting (not sent: no provider)', r.messages.length ? r.messages.map((m) => `Order ${m.number}: ${m.event} by ${m.channel} · ${m.status}`) : ['None']],
  ];
  return (
    <>
      <h1 className="title">{tr('Reports')}</h1>
      <p className="muted">Calendar month, Nepal time. Profit margin is not shown: fees and delivery costs are not recorded yet.</p>
      {cards.map(([name, lines]) => (
        <section key={name} className={panel}>
          <h2 className="font-semibold">{name}</h2>
          {lines.map((l, i) => <p key={i}>{l}</p>)}
        </section>
      ))}
    </>
  );
}
