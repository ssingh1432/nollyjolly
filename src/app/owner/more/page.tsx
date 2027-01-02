import Link from 'next/link';
import { requireOwner } from '@/lib/owner/guard';
import { words } from '@/lib/owner/words';

const LINKS = [
  ['arrival', 'New shipment', 'Cost, price and publish'], ['stock', 'Stock', 'Counts, damage and low stock'], ['prices', 'Prices', 'Propose and approve prices'],
  ['books', 'Books', 'Bills, receipts, photos and payments'],
  ['categories', 'Categories', 'Add, rename and hide'],
  ['purchasing', 'Purchasing', 'Suppliers and purchase orders'], ['reviews', 'Reviews', 'Reviews and questions'],
  ['reports', 'Reports', 'Sales and stock figures'], ['history', 'History', 'Who changed what'],
] as const;

export default async function MorePage() {
  await requireOwner();
  const tr = await words();
  return (
    <>
      <h1 className="title">{tr('More')}</h1>
      <ul className="divide-y divide-divider rounded-xl border border-divider bg-surface">
        {LINKS.map(([path, name, about]) => (
          <li key={path}>
            <Link href={`/owner/${path}`} className="flex min-h-16 items-center gap-3 px-4 py-2 hover:bg-tint">
              <span className="flex-1"><span className="block font-semibold">{tr(name)}</span><span className="muted">{tr(about)}</span></span>
              <span aria-hidden="true" className="text-xl text-muted">›</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
