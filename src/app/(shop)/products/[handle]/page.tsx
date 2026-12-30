import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import { availabilityText, Placeholder, ProductGrid } from '@/components/product-card';
import { ShareActions, UnavailableDialog } from '@/components/product-actions';
import { alternativesTo, product } from '@/lib/catalog';
import { formatPrice } from '@/lib/i18n';
import { requestLang } from '@/lib/request-lang';
import { siteUrl } from '@/lib/site';
import { Feedback } from '@/components/feedback';
import { Notice } from '@/components/shop';
import { wishlistCodes } from '@/lib/shop/orders';
import { readGuest, testShop } from '@/lib/shop/session';
import { cookies } from 'next/headers';
import { shopWords } from '@/lib/shop/words';
import { addToCart, toggleCompare, toggleWishlist } from '../../actions';
import { SubmitButton } from '@/components/submit-button';

type Props = { params: Promise<{ handle: string }>; searchParams?: Promise<Record<string, string | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await requestLang();
  const p = await product((await params).handle, lang);
  if (!p) return {};
  const description = p.summary ?? `${p.name} · ${formatPrice(p.price, lang)}`;
  const url = `/products/${p.handle}`;
  const images = p.media.slice(0, 1).map((m) => ({ url: `${siteUrl()}/media/${m.key}`, alt: m.alt }));
  return { title: p.name, description, alternates: { canonical: url },
    openGraph: { title: `${p.name} · ${formatPrice(p.price, lang)}`, description, url, type: 'website', images } };
}

export default async function ProductPage({ params, searchParams }: Props) {
  const { handle } = await params;
  const [{ lang, t }, w, search] = await Promise.all([requestLang(), shopWords(), searchParams]);
  const p = await product(handle, lang);
  if (!p) notFound();
  if (handle !== p.handle) permanentRedirect(`/products/${p.handle}`);

  const orderable = p.availability === 'in_stock';
  const alternatives = orderable ? [] : await alternativesTo(p.id, lang);
  const status = availabilityText(p.availability, t);
  const url = `${siteUrl()}/products/${p.handle}`;
  const saved = (await readGuest(wishlistCodes)).includes(p.id);
  const compared = ((await cookies()).get('compare')?.value ?? '').split('.').includes(p.id);
  const here = <input type="hidden" name="back" value={`/products/${p.handle}`} />;
  const buyable = p.variants.filter((v) => v.inStock);
  // When sizes are priced differently, one number would mislead: show the range and each size's price.
  const prices = p.variants.map((v) => Number(v.price));
  const mixed = new Set(prices).size > 1;
  const priceText = mixed ? `${formatPrice(String(Math.min(...prices)), lang)} – ${formatPrice(String(Math.max(...prices)), lang)}`
    : formatPrice(p.price, lang);
  const structured = {
    '@context': 'https://schema.org', '@type': 'Product', name: p.name, sku: p.id, url,
    offers: { '@type': 'Offer', price: p.price, priceCurrency: p.currency,
      availability: `https://schema.org/${orderable ? 'InStock' : p.availability === 'out_of_stock' ? 'OutOfStock' : 'Discontinued'}` },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structured).replace(/</g, '\\u003c') }} />
      {!orderable && <UnavailableDialog key={p.id} message={status} close={t.close} />}
      <article className="grid gap-6 sm:grid-cols-2">
        {p.media.length ? (
          <ul aria-label={p.name} className="flex snap-x snap-mandatory gap-2 self-start overflow-x-auto">
            {p.media.map((m, i) => (
              <li key={m.key} className="w-full shrink-0 snap-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/media/${m.key}`} alt={m.alt} loading={i ? 'lazy' : 'eager'} className="aspect-square w-full rounded-lg bg-white object-contain" />
              </li>
            ))}
          </ul>
        ) : <Placeholder label={p.name} />}
        <div className="space-y-3">
          <h1 className="text-2xl font-semibold">{p.name}</h1>
          <p className="text-xl font-bold">{priceText}</p>
          {mixed && <ul className="text-sm">{p.variants.map((v) => <li key={v.sku}>{v.label}: {formatPrice(v.price, lang)}</li>)}</ul>}
          <p className={orderable ? 'text-success' : 'font-semibold text-error'}>{status}</p>
          {p.fallback && <p className="text-xs">{t.fallback}</p>}
          {p.summary && <p lang={p.fallback ? 'en' : lang}>{p.summary}</p>}
          {p.description && <p className="whitespace-pre-line">{p.description}</p>}
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 text-sm">
            {p.attributes.map((a) => (
              <div key={a.label} className="contents">
                <dt className="font-semibold">{a.label === 'Colour' ? t.colour : a.label}</dt><dd>{a.value}</dd>
              </div>
            ))}
          </dl>
          <Notice search={search ?? {}} />
          <p className="muted">{p.returnable ? w('returnable') : w('notReturnable')}</p>
          {orderable && testShop() && (
            <form action={addToCart} className="flex flex-wrap items-end gap-2">
              {here}
              {buyable.length === 1 ? <input type="hidden" name="sku" value={buyable[0]!.sku} />
                : <select name="sku" aria-label={p.name} className="field w-auto">{buyable.map((v) => <option key={v.sku} value={v.sku}>{v.label}{mixed && ` · ${formatPrice(v.price, lang)}`}</option>)}</select>}
              <label className="label">{w('quantity')}<input name="quantity" type="number" min={1} max={100} defaultValue={1} className="field w-24" /></label>
              <SubmitButton className="btn-cta">{w('add')}</SubmitButton>
            </form>
          )}
          <div className="flex flex-wrap gap-2">
            <form action={toggleWishlist}>{here}<input type="hidden" name="code" value={p.id} /><SubmitButton className={saved ? 'btn' : 'btn-secondary'} aria-pressed={saved}>{saved ? '♥' : '♡'} {w('wishlist')}</SubmitButton></form>
            <form action={toggleCompare}>{here}<input type="hidden" name="code" value={p.id} /><SubmitButton className={compared ? 'btn' : 'btn-secondary'} aria-pressed={compared}>{compared ? '✓' : '⇄'} {w('compare')}</SubmitButton></form>
          </div>
          <ShareActions url={url} title={p.name} share={t.share} copy={t.copy} copied={t.copied} />
        </div>
      </article>
      {!orderable && (
        <section>
          {alternatives.length > 0 && (
            <>
              <h2 className="mb-3 text-xl font-semibold">{t.similar}</h2>
              <ProductGrid items={alternatives} lang={lang} t={t} />
            </>
          )}
          <p className="mt-3"><Link href="/" className="underline">{t.shop}</Link></p>
        </section>
      )}
      <Feedback code={p.id} handle={p.handle} />
    </>
  );
}
