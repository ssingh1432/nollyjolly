import Link from 'next/link';
import { Choice, Field, panel, primary, secondary, type Search } from '@/components/owner';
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
      <Link href="/owner/products/new" className={`${primary} inline-block`}>{tr('New product')}</Link>
      <form className="flex flex-wrap items-end gap-2">
        <Field label={tr('Search')} name="q" defaultValue={q} />
        <Choice label="" name="state" value={state} options={[['', tr('All')], ...STATES.map((s) => [s, tr(s)] as [string, string])]} />
        <button className={secondary}>{tr('Search')}</button>
      </form>
      <ul className={panel}>
        {rows.map((p) => (
          <li key={p.code}><Link href={`/owner/products/${p.code}`} className="flex justify-between gap-3">
            <span>{p.code} · {p.name}</span><span className="text-sm">{tr(p.state)}</span>
          </Link></li>
        ))}
      </ul>
      <nav className="flex justify-between">
        {n > 1 ? <Link href={link(n - 1)}>← {tr('Previous')}</Link> : <span />}
        {n * 20 < (rows[0]?.total ?? 0) && <Link href={link(n + 1)}>{tr('Next')} →</Link>}
      </nav>
    </>
  );
}
