import Link from 'next/link';
import { StateBadge } from '@/components/state-badge';
import { field, primary, secondary, type Search } from '@/components/owner';
import { ownerRead } from '@/lib/owner/guard';
import { listProducts, STATES } from '@/lib/owner/products';
import { words } from '@/lib/owner/words';

export default async function ProductsPage({ searchParams }: { searchParams: Search }) {
  const { q = '', state = '', page = '1' } = await searchParams;
  const n = Math.max(1, Math.min(500, Number.parseInt(page, 10) || 1));
  const rows = await ownerRead((tx) => listProducts(tx, q.slice(0, 80), state, n));
  const tr = await words();
  const link = (to: number) => `?${new URLSearchParams({ q, state, page: String(to) })}`;
  return (
    <>
      <div className="flex items-center justify-between gap-2">
        <h1 className="title">{tr('Products')}</h1>
        <Link href="/owner/products/new" className={primary}>+ {tr('New product')}</Link>
      </div>
      <form className="flex gap-2">
        <input name="q" defaultValue={q} aria-label={tr('Search')} placeholder={tr('Search')} className={`${field} !mt-0 min-w-0 flex-1`} />
        <select name="state" defaultValue={state} aria-label={tr('State')} className={`${field} !mt-0 !w-28`}>
          <option value="">{tr('All')}</option>{STATES.map((s) => <option key={s} value={s}>{tr(s)}</option>)}
        </select>
        <button className={secondary}>{tr('Search')}</button>
      </form>
      <Link href={state === 'published' ? '?' : '?state=published'} aria-current={state === 'published' ? 'true' : undefined}
        className={state === 'published' ? 'chip !bg-brand-ink !text-white' : 'chip'}>{tr('Visible to customers')}</Link>
      {rows.length === 0 ? <p>{tr('Nothing found')}</p> : (
        <ul className="divide-y divide-divider rounded-xl border border-divider bg-surface">
          {rows.map((p) => (
            <li key={p.code}><Link href={`/owner/products/${p.code}`} className="flex min-h-16 items-center gap-3 px-3 py-2 hover:bg-tint">
              <span className="flex-1"><span className="block font-semibold">{p.name}</span><span className="muted">{p.code}</span></span>
              <StateBadge state={p.state} label={tr(p.state)} />
            </Link></li>
          ))}
        </ul>
      )}
      <nav className="flex justify-between">
        {n > 1 ? <Link href={link(n - 1)}>← {tr('Previous')}</Link> : <span />}
        {n * 20 < (rows[0]?.total ?? 0) && <Link href={link(n + 1)}>{tr('Next')} →</Link>}
      </nav>
    </>
  );
}
