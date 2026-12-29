import { cookies } from 'next/headers';
import Link from 'next/link';
import { availabilityText } from '@/components/product-card';
import { Notice, type Search } from '@/components/shop';
import { product } from '@/lib/catalog';
import { formatPrice } from '@/lib/i18n';
import { requestLang } from '@/lib/request-lang';
import { shopWords } from '@/lib/shop/words';
import { toggleCompare } from '../actions';
import { SubmitButton } from '@/components/submit-button';

export default async function ComparePage({ searchParams }: { searchParams: Search }) {
  const codes = ((await cookies()).get('compare')?.value ?? '').split('.').filter(Boolean).slice(0, 3);
  const [w, { lang, t }, search] = await Promise.all([shopWords(), requestLang(), searchParams]);
  const items = (await Promise.all(codes.map((c) => product(c.toLowerCase(), lang)))).filter((p) => p !== null);
  const labels = [...new Set(items.flatMap((p) => p.attributes.map((a) => a.label)))];
  return (
    <>
      <h1 className="title">{w('compare')}</h1>
      <Notice search={search} />
      {items.length === 0 ? <p>{w('empty')}</p> : (
        <div className="overflow-x-auto">
          <table className="w-full bg-surface text-left text-sm">
            <thead><tr><th />{items.map((p) => <th key={p.id} className="p-2"><Link href={`/products/${p.handle}`} className="link">{p.name}</Link></th>)}</tr></thead>
            <tbody>
              <tr><th className="p-2">{w('price')}</th>{items.map((p) => <td key={p.id} className="p-2">{formatPrice(p.price, lang)}</td>)}</tr>
              <tr><th className="p-2">{w('availability')}</th>{items.map((p) => <td key={p.id} className="p-2">{availabilityText(p.availability, t)}</td>)}</tr>
              {labels.map((label) => (
                <tr key={label}><th className="p-2">{label === 'Colour' ? t.colour : label}</th>
                  {items.map((p) => <td key={p.id} className="p-2">{p.attributes.find((a) => a.label === label)?.value ?? w('notProvided')}</td>)}</tr>
              ))}
              <tr><th />{items.map((p) => (
                <td key={p.id} className="p-2">
                  <form action={toggleCompare}><input type="hidden" name="code" value={p.id} /><SubmitButton className="btn-danger">{w('remove')}</SubmitButton></form>
                </td>
              ))}</tr>
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
