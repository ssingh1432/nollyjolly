import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Field, Message, panel, primary, secondary, type Search } from '@/components/owner';
import { ProductFields } from '@/components/product-fields';
import { ownerRead } from '@/lib/owner/guard';
import { getProduct, movesFrom, type State } from '@/lib/owner/products';
import { words } from '@/lib/owner/words';
import { listPhotos } from '@/lib/owner/photos';
import { purchasesOf } from '@/lib/owner/arrivals';
import { PhotoInput } from '@/components/photo-input';
import { MAX_PHOTOS } from '@/lib/photo-limits';
import { addPhoto, addVariant, makeFirstPhoto, removePhoto, setFeatured, setState, updateProduct } from '../../actions';
import { SubmitButton } from '@/components/submit-button';

export default async function EditProductPage({ params, searchParams }: { params: Promise<{ code: string }>; searchParams: Search }) {
  const { code } = await params;
  const p = await ownerRead((tx) => getProduct(tx, code));
  if (!p) notFound();
  const photos = await ownerRead((tx) => listPhotos(tx, p.code));
  const bought = await ownerRead((tx) => purchasesOf(tx, p.code));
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
      {p.variants.some((v) => !v.active) && (
        <Link className="link block" href={`/owner/prices?q=${p.code}`}>{tr('Set and approve a price')} →</Link>
      )}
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
        <h2 className="font-semibold">{tr('Photos')} ({photos.length}/{MAX_PHOTOS})</h2>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {photos.map((photo, i) => (
            <li key={photo.id} className="space-y-1">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/media/${photo.id}?s=thumb`} alt={photo.alt} className="aspect-square w-full rounded-lg bg-white object-contain" />
              <div className="flex flex-wrap gap-2">
                {i > 0 && <form action={makeFirstPhoto}>{hidden}<input type="hidden" name="photoId" value={photo.id} /><SubmitButton className={secondary}>{tr('Make first')}</SubmitButton></form>}
                <form action={removePhoto}>{hidden}<input type="hidden" name="photoId" value={photo.id} /><SubmitButton className={secondary}>{tr('Remove')}</SubmitButton></form>
              </div>
            </li>
          ))}
        </ul>
        {photos.length < MAX_PHOTOS && (
          <form action={addPhoto} className="space-y-2">
            {hidden}
            <PhotoInput tooBig={tr('photo_too_big')} />
            <Field label={tr('What the photo shows')} name="alt" required maxLength={160} defaultValue={p.en} />
            <SubmitButton className={secondary}>{tr('Add photo')}</SubmitButton>
          </form>
        )}
      </section>
      {bought.length > 0 && (
        <section className={panel}>
          <h2 className="font-semibold">{tr('Bought from')}</h2>
          {bought.map((b) => (
            <p key={b.id} className="border-t pt-2 text-sm">
              {new Date(b.received_at).toLocaleDateString('en-GB', { timeZone: 'Asia/Kathmandu' })} · <b>{b.supplier ?? '—'}</b>
              {b.bill && ` · ${tr('Bill')} ${b.bill}`}
              <br />{b.quantity} × {b.size} · रु {Number(b.goods_cost)} · {tr('Cost per piece')} रु {Number(b.unit_cost).toFixed(2)}
            </p>
          ))}
        </section>
      )}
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
