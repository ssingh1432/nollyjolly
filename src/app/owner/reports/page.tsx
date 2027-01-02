import { panel, primary } from '@/components/owner';
import { months } from '@/lib/owner/accountant';
import { ownerRead } from '@/lib/owner/guard';
import { MONTHLY_TARGET, report } from '@/lib/owner/reports';
import { words } from '@/lib/owner/words';

const rs = (v: unknown) => `रु ${Number(v).toLocaleString('en-IN')}`;

export default async function ReportsPage() {
  const r = await ownerRead(report);
  const tr = await words();
  const none = tr('not enough data yet');
  const cards: [string, string[]][] = [
    ['Sales this month', [`${rs(r.sales.sales)} · ${tr('Target')} ${rs(MONTHLY_TARGET)}`, `${tr('Orders')}: ${r.sales.orders} · ${tr('Average')} ${rs(r.sales.average)}`]],
    ['Money', [`${tr('Refunds due')} ${rs(r.other.refundsDue)}`, tr('Test payments only: no money received')]],
    ['Orders, all time', [`${tr('delivered')}: ${r.other.delivered} · ${tr('failed delivery')}: ${r.other.failed} · ${tr('cancelled')}: ${r.other.cancelled}`]],
    ['Customers', [`${tr('Buyers')}: ${r.customers.buyers} · ${tr('Repeat buyers')}: ${r.customers.repeat}`, `${tr('Rating')}: ${r.customers.rating ?? none} · ${tr('Open cases')}: ${r.customers.cases}`]],
    ['Top products', r.products.length ? r.products.map((p) => `${p.name}: ${p.units} · ${rs(p.sales)}`) : [none]],
    ['Unsold for 30 days', r.unsold.length ? r.unsold.map((u) => `${u.name} ${u.variant}: ${u.units} · ${u.cost ? `${tr('Cost')} ${rs(Number(u.cost) * u.units)}` : tr('cost missing')}`) : [tr('None')]],
    ['Messages waiting (not sent: no provider)', r.messages.length ? r.messages.map((m) => `#${m.number}: ${tr(m.event === 'failed' ? 'failed delivery' : m.event)} · ${tr(m.channel)} · ${tr(m.status)}`) : [tr('None')]],
  ];
  return (
    <>
      <h1 className="title">{tr('Reports')}</h1>
      <p className="muted">{tr('Calendar month, Nepal time. Profit margin is not shown: fees and delivery costs are not recorded yet.')}</p>
      <form action="/owner/reports/accountant" method="get" className={panel}>
        <h2 className="font-semibold">{tr('Accountant file')}</h2>
        <p className="muted">{tr('Payments, refunds, purchases and other costs for one month. No customer names or phone numbers.')}</p>
        <label className="block">{tr('Month')}
          <select name="month" className="block min-h-11 w-full">{months().map((m) => <option key={m}>{m}</option>)}</select>
        </label>
        <button className={primary}>{tr('Download')}</button>
      </form>
      {cards.map(([name, lines]) => (
        <section key={name} className={panel}>
          <h2 className="font-semibold">{tr(name)}</h2>
          {lines.map((l, i) => <p key={i}>{l}</p>)}
        </section>
      ))}
    </>
  );
}
