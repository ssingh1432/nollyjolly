import Link from 'next/link';
import { panel } from '@/components/owner';
import { ownerRead } from '@/lib/owner/guard';
import { moderationQueue, openCases } from '@/lib/owner/support';
import { openOrders } from '@/lib/owner/orders';
import { pendingPrices } from '@/lib/owner/prices';
import { orders } from '@/lib/owner/purchasing';
import { balances, pendingAdjustments } from '@/lib/owner/stock';
import { words } from '@/lib/owner/words';

export default async function TodayPage() {
  const data = await ownerRead(async (tx) => ({
    sales: await openOrders(tx), queue: await moderationQueue(tx), cases: await openCases(tx), prices: await pendingPrices(tx), adjustments: await pendingAdjustments(tx),
    drafts: (await orders(tx)).filter((o) => o.status === 'draft'), low: await balances(tx, '', true, 1),
  }));
  const tr = await words();
  // Payment items join this list in step 5. Orders first, as money and parcels come before stock.
  const cards = [
    ['New orders', data.sales.orders.filter((o) => o.fulfilment === 'unpacked').length, '/owner/orders'],
    ['Customer requests', data.sales.requests.length, '/owner/orders'],
    ['Support cases', data.cases.length, '/owner/support'],
    ['Reviews and questions', data.queue.reviews.length + data.queue.questions.length, '/owner/reviews'],
    ['Price approvals', data.prices.length, '/owner/prices'],
    ['Stock approvals', data.adjustments.length, '/owner/stock'],
    ['Orders to approve', data.drafts.length, '/owner/purchasing'],
    ['Low stock', data.low[0]?.total ?? 0, '/owner/stock?low=1'],
  ] as const;
  return (
    <div className="grid grid-cols-2 gap-3">
      {cards.map(([name, count, href]) => (
        <Link key={name} href={href} className={panel}>
          <span className="block text-3xl font-bold">{count}</span>{tr(name)}
        </Link>
      ))}
    </div>
  );
}
