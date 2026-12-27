import Link from 'next/link';
import { ProductGrid } from './product-card';
import { filterableKeys, filterOptions, search } from '@/lib/catalog';
import { requestLang } from '@/lib/request-lang';
import { BadRequest, parseSearch, SORTS } from '@/lib/search-params';

export type Query = Record<string, string | string[] | undefined>;

export const toParams = (query: Query) => {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) for (const v of [value ?? []].flat()) params.append(key, v);
  return params;
};

/** Shared by category and search pages. Filters are a plain GET form, so they work without JavaScript. */
export async function Listing({ path, query, category }: { path: string; query: Query; category?: string }) {
  const { lang, t } = await requestLang();
  const params = toParams(query);
  if (category) params.set('category', category);
  let input;
  try {
    input = parseSearch(params, await filterableKeys());
  } catch (error) {
    if (!(error instanceof BadRequest)) throw error;
    return <p role="alert">{t.badSearch} <Link className="underline" href={path}>{t.clear}</Link></p>;
  }
  const [result, options] = await Promise.all([search(input, lang), filterOptions(input.category)]);
  const sortNames = { relevance: t.relevance, price_asc: t.priceAsc, price_desc: t.priceDesc, newest: t.newest };
  const pageLink = (page: number) => {
    const next = toParams(query);
    next.set('page', String(page));
    return `${path}?${next}`;
  };
  return (
    <>
      <form action={path} className="space-y-2 text-sm">
        {input.q && <input type="hidden" name="q" value={input.q} />}
        {Object.entries(options).map(([key, values]) => (
          <fieldset key={key} className="flex flex-wrap gap-3">
            <legend className="font-semibold">{key === 'colour' ? t.colour : key}</legend>
            {values.map((v) => (
              <label key={v} className="flex items-center gap-1">
                <input type="checkbox" name={`f.${key}`} value={v} defaultChecked={input.filters[key]?.includes(v)} />{v}
              </label>
            ))}
          </fieldset>
        ))}
        <div className="flex flex-wrap items-center gap-3">
          <label>{t.sort}{' '}
            <select name="sort" defaultValue={input.sort} className="rounded border border-purple-200 bg-white p-1">
              {SORTS.map((s) => <option key={s} value={s}>{sortNames[s]}</option>)}
            </select>
          </label>
          <button className="rounded-lg bg-plum px-4 py-1 text-white">{t.apply}</button>
          <Link className="underline" href={input.q ? `${path}?q=${encodeURIComponent(input.q)}` : path}>{t.clear}</Link>
        </div>
      </form>
      <p role="status">{t.results}: {result.total}</p>
      {result.items.length ? <ProductGrid items={result.items} lang={lang} t={t} q={input.q} /> : <p>{t.noResults}</p>}
      <nav className="flex justify-between">
        {input.page > 1 ? <Link href={pageLink(input.page - 1)}>← {t.previous}</Link> : <span />}
        {result.hasNext && <Link href={pageLink(input.page + 1)}>{t.next} →</Link>}
      </nav>
    </>
  );
}
