'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const ICONS = {
  home: 'M3 11l9-8 9 8M5 10v10h14V10',
  orders: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6',
  products: 'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10',
  support: 'M4 5h16v11H9l-5 4z',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
};

/** Bottom bar, in reach of a thumb. The gold line marks the current section. */
export function OwnerNav({ labels }: { labels: Record<keyof typeof ICONS, string> }) {
  const path = usePathname();
  const section = path.split('/')[2] ?? '';
  const active = section === '' ? 'home' : section in ICONS && section !== 'more' ? section : 'more';
  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 bg-brand-ink pb-[env(safe-area-inset-bottom)] lg:right-auto lg:top-0 lg:w-48 lg:pt-4">
      <div className="mx-auto grid max-w-4xl grid-cols-5 lg:flex lg:flex-col">
        {(Object.keys(ICONS) as (keyof typeof ICONS)[]).map((key) => (
          <Link key={key} href={key === 'home' ? '/owner' : `/owner/${key}`} aria-current={active === key ? 'page' : undefined}
            className={`flex min-h-14 flex-col items-center justify-center gap-0.5 border-t-4 text-xs lg:flex-row lg:justify-start lg:gap-3 lg:border-l-4 lg:border-t-0 lg:px-4 lg:text-sm ${active === key ? 'border-gold font-semibold text-gold' : 'border-transparent text-white'}`}>
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth={key === 'more' ? 3.5 : 1.8} strokeLinecap="round" strokeLinejoin="round"><path d={ICONS[key]} /></svg>
            {labels[key]}
          </Link>
        ))}
      </div>
    </nav>
  );
}
