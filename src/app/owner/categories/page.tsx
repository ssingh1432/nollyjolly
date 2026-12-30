import Link from 'next/link';
import { Choice, Field, Message, type Search } from '@/components/owner';
import { allCategories } from '@/lib/owner/categories';
import { ownerRead } from '@/lib/owner/guard';
import { words } from '@/lib/owner/words';
import { addCategory, renameCategory, showCategory } from '../actions';

export default async function CategoriesPage({ searchParams }: { searchParams: Search }) {
  const search = await searchParams;
  const list = await ownerRead(allCategories);
  const tr = await words();
  return (
    <>
      <h1 className="title">{tr('Categories')}</h1>
      <Message search={search} />
      <Link className="btn-secondary" href="/owner/arrival">{tr('Back to New shipment')}</Link>
      <form action={addCategory} className="panel">
        <h2 className="font-semibold">{tr('Add category')}</h2>
        <Field label={tr('Name (English)')} name="en" required maxLength={60} />
        <Field label={tr('Name (Nepali), if you want')} name="ne" maxLength={60} />
        <Choice label={tr('Inside')} name="parent" options={[['', '—'],
          ...list.filter((c) => c.active && c.depth < 3).map((c): [string, string] => [c.id, `${'– '.repeat(c.depth - 1)}${c.en}`])]} />
        <button className="btn">{tr('Add category')}</button>
      </form>
      <ul className="divide-y divide-divider rounded-xl border border-divider bg-surface">
        {list.map((c) => (
          <li key={c.id} style={{ paddingLeft: `${c.depth - 1}rem` }}>
            <details>
              <summary className="flex min-h-12 cursor-pointer items-center gap-2 px-4">
                <span className="flex-1"><b>{c.en}</b>{c.ne && <span className="muted"> · {c.ne}</span>}</span>
                <span className="muted">{c.active ? `${c.products} ${tr('products')}` : tr('Hidden')}</span>
              </summary>
              <div className="space-y-2 p-4 pt-0">
                <form action={renameCategory} className="space-y-2">
                  <input type="hidden" name="id" value={c.id} />
                  <Field label={tr('Name (English)')} name="en" defaultValue={c.en} required maxLength={60} />
                  <Field label={tr('Name (Nepali), if you want')} name="ne" defaultValue={c.ne ?? ''} maxLength={60} />
                  <button className="btn">{tr('Save name')}</button>
                </form>
                <form action={showCategory}>
                  <input type="hidden" name="id" value={c.id} />
                  <input type="hidden" name="to" value={c.active ? 'hidden' : 'shown'} />
                  <button className="btn-secondary">{tr(c.active ? 'Hide' : 'Show again')}</button>
                </form>
              </div>
            </details>
          </li>
        ))}
      </ul>
    </>
  );
}
