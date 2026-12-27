import { notFound } from 'next/navigation';
import { Field, Message, panel, primary, secondary, type Search } from '@/components/owner';
import { ProductFields } from '@/components/product-fields';
import { ownerRead } from '@/lib/owner/guard';
import { getProduct, movesFrom, type State } from '@/lib/owner/products';
import { words } from '@/lib/owner/words';
import { addVariant, setFeatured, setState, updateProduct } from '../../actions';
import { SubmitButton } from '@/components/submit-button';

export default async function EditProductPage({ params, searchParams }: { params: Promise<{ code: string }>; searchParams: Search }) {
  const { code } = await params;
  const p = await ownerRead((tx) => getProduct(tx, code));
  if (!p) notFound();
  const tr = await words();
  const hidden = <><input type="hidden" name="code" value={p.code} /><input type="hidden" name="version" value={p.version} /></>;
  return (
    <>
      <Message search={await searchParams} />
      <h1 className="text-xl font-semibold">{p.code} · {p.en} · {tr(p.state)}</h1>
      <form action={setState} className="flex flex-wrap gap-2">
        {hidden}
        {movesFrom(p.state as State).map((to) => <SubmitButton key={to} name="to" value={to} className={secondary}>→ {tr(to)}</SubmitButton>)}
      </form>
      <form action={setFeatured}>
        {hidden}<input type="hidden" name="featured" value={p.featured ? 'no' : 'yes'} />
        <SubmitButton className={secondary}>{p.featured ? '★' : '☆'} {tr('Featured')}</SubmitButton>
      </form>
      {/* key resets the fields after a save or a refused save */}
      <form key={p.version} action={updateProduct} className={panel}>
        {hidden}<ProductFields values={p as unknown as Record<string, string | null>} />
        <button className={primary}>{tr('Save')}</button>
      </form>
      <section className={panel}>
        <h2 className="font-semibold">{tr('Variants')}</h2>
        <ul>{p.variants.map((v) => <li key={v.sku}>{v.sku} · {v.label}{!v.active && ` (${tr('Not yet priced')})`}</li>)}</ul>
        <form action={addVariant} className="flex items-end gap-2">
          {hidden}<Field label={tr('Variant name')} name="label" required maxLength={60} />
          <SubmitButton className={secondary}>{tr('Add')}</SubmitButton>
        </form>
      </section>
    </>
  );
}
