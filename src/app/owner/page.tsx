import Link from 'next/link';
import { ownerRead } from '@/lib/owner/guard';
import { openOrders } from '@/lib/owner/orders';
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
    drafts: (await orders(tx)).filter((o) => o.status === 'draft'), low: await balances(tx, '', true, 1),
  }));
  const tr = await words();
  const urgent = data.cases.filter((c) => c.alert || c.category === 'safety').length;
  // Payment items join this list in step 5. Within a level, money and parcels come before stock.
  const tasks = ([
    ['Critical', 'Urgent support cases', urgent, '/owner/support'],
    ['High', 'New orders', data.sales.orders.filter((o) => o.fulfilment === 'unpacked').length, '/owner/orders'],
    ['High', 'Customer requests', data.sales.requests.length, '/owner/orders'],
    ['High', 'Support cases', data.cases.length - urgent, '/owner/support'],
    ['Medium', 'Low stock', data.low[0]?.total ?? 0, '/owner/stock?low=1'],
    ['Medium', 'Price approvals', data.prices.length, '/owner/prices'],
    ['Medium', 'Stock approvals', data.adjustments.length, '/owner/stock'],
    ['Medium', 'Orders to approve', data.drafts.length, '/owner/purchasing'],
    ['Low', 'Reviews and questions', data.queue.reviews.length + data.queue.questions.length, '/owner/reviews'],
  ] as const).filter(([, , count]) => count > 0).sort((a, b) => LEVELS.indexOf(a[0]) - LEVELS.indexOf(b[0]));
  return (
    <>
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
    </>
  );
}
