import Link from 'next/link';
import { panel } from '@/components/owner';
import { ownerRead } from '@/lib/owner/guard';
import { pendingPrices } from '@/lib/owner/prices';
import { orders } from '@/lib/owner/purchasing';
import { balances, pendingAdjustments } from '@/lib/owner/stock';
import { words } from '@/lib/owner/words';

export default async function TodayPage() {
  const data = await ownerRead(async (tx) => ({
    prices: await pendingPrices(tx), adjustments: await pendingAdjustments(tx),
    drafts: (await orders(tx)).filter((o) => o.status === 'draft'), low: await balances(tx, '', true, 1),
  }));
  const tr = await words();
  // Order and payment items join this list when those screens exist.
  const cards = [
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
