import Link from 'next/link';
import { ownerRead } from '@/lib/owner/guard';
import { openOrders } from '@/lib/owner/orders';
import { todayFigures } from '@/lib/owner/reports';
import { pendingPrices } from '@/lib/owner/prices';
import { orders } from '@/lib/owner/purchasing';
import { balances, pendingAdjustments } from '@/lib/owner/stock';
import { moderationQueue, openCases } from '@/lib/owner/support';
import { words } from '@/lib/owner/words';

const LEVELS = ['Critical', 'High', 'Medium', 'Low'] as const;
const STYLE = {
  Critical: 'bg-error-bg text-error', High: 'bg-warning-bg text-warning',
  Medium: 'bg-tint text-ink', Low: 'border border-divider text-muted',
};

/** The command centre: only what needs action, most urgent first. */
export default async function HomePage() {
  const data = await ownerRead(async (tx) => ({
    sales: await openOrders(tx), queue: await moderationQueue(tx), cases: await openCases(tx), prices: await pendingPrices(tx), adjustments: await pendingAdjustments(tx),
    drafts: (await orders(tx)).filter((o) => o.status === 'draft' && o.country === 'NP'), low: await balances(tx, '', true, 1),
    today: await todayFigures(tx),
  }));
  const tr = await words();
  const urgent = data.cases.filter((c) => c.alert || c.category === 'safety').length;
  // Payment items join this list in step 5. Within a level, money and parcels come before stock.
  const tasks = ([
    ['Critical', 'Urgent support cases', urgent, '/owner/support'],
    ['High', 'New orders', data.sales.orders.filter((o) => o.fulfilment === 'unpacked').length, '/owner/orders'],
    ['High', 'Refunds to send', data.sales.refunds.length + data.sales.orders.filter((o) => o.payment === 'refund_due').length, '/owner/orders'],
    ['High', 'Customer requests', data.sales.requests.length, '/owner/orders'],
    ['Medium', 'Returns to receive', data.sales.returns.length, '/owner/orders'],
    ['High', 'Support cases', data.cases.length - urgent, '/owner/support'],
    ['Medium', 'Low stock', data.low[0]?.total ?? 0, '/owner/stock?low=1'],
    ['Low', 'Reviews and questions', data.queue.reviews.length + data.queue.questions.length, '/owner/reviews'],
  ] as const).filter(([, , count]) => count > 0).sort((a, b) => LEVELS.indexOf(a[0]) - LEVELS.indexOf(b[0]));
  // Either owner can approve, including their own change.
  const approvals = ([
    ['Price approvals', data.prices.length, '/owner/prices'],
    ['Stock approvals', data.adjustments.length, '/owner/stock'],
    ['Orders to approve', data.drafts.length, '/owner/purchasing'],
  ] as const).filter(([, count]) => count > 0);
  return (
    <>
      <Link href="/owner/arrival" className="btn w-full">+ {tr('New shipment')}</Link>
      {approvals.length > 0 && (
        <section className="space-y-2">
          <h2 className="font-semibold">{tr('Waiting for approval')}</h2>
          {approvals.map(([name, count, href]) => (
            <Link key={name} href={href} className="flex min-h-14 items-center gap-3 rounded-xl bg-warning-bg px-3 text-warning">
              <b className="w-10 text-center text-2xl">{count}</b><span className="flex-1 font-semibold">{tr(name)}</span><span aria-hidden="true" className="text-xl">›</span>
            </Link>
          ))}
        </section>
      )}
      <h1 className="title">{tr('Needs your action')}</h1>
      {tasks.length === 0 ? <p className="notice-success">✓ {tr('All clear. Nothing needs you now.')}</p> : (
        <ul className="divide-y divide-divider rounded-xl border border-divider bg-surface">
          {tasks.map(([level, name, count, href]) => (
            <li key={name}>
              <Link href={href} className="flex min-h-16 items-center gap-3 px-3 py-2 hover:bg-tint">
                <span className="w-10 text-center text-2xl font-bold">{count}</span>
                <span className="flex-1 font-semibold">{tr(name)}</span>
                <span className={`rounded-full px-2 py-0.5 text-xs ${STYLE[level]}`}>{tr(level)}</span>
                <span aria-hidden="true" className="text-xl text-muted">›</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <dl className="grid grid-cols-2 gap-3">
        <div className="panel !space-y-0"><dt className="muted">{tr('Sales today')}</dt><dd className="text-xl font-bold">रु {Number(data.today.sales).toLocaleString('en-IN')}</dd></div>
        <div className="panel !space-y-0"><dt className="muted">{tr('Received today')}</dt><dd className="text-xl font-bold">{data.today.pieces} {tr('pieces')}</dd></div>
      </dl>
    </>
  );
}
