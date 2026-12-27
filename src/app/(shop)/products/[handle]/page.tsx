import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import { availabilityText, Placeholder, ProductGrid } from '@/components/product-card';
import { ShareActions, UnavailableDialog } from '@/components/product-actions';
import { alternativesTo, product } from '@/lib/catalog';
import { formatPrice } from '@/lib/i18n';
import { requestLang } from '@/lib/request-lang';
import { siteUrl } from '@/lib/site';

type Props = { params: Promise<{ handle: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await requestLang();
  const p = await product((await params).handle, lang);
  if (!p) return {};
  const description = p.summary ?? `${p.name} · ${formatPrice(p.price, lang)}`;
  const url = `/products/${p.handle}`;
  // No preview image until real product photos exist.
  return { title: p.name, description, alternates: { canonical: url },
    openGraph: { title: `${p.name} · ${formatPrice(p.price, lang)}`, description, url, type: 'website' } };
}

export default async function ProductPage({ params }: Props) {
  const { handle } = await params;
  const { lang, t } = await requestLang();
  const p = await product(handle, lang);
  if (!p) notFound();
  if (handle !== p.handle) permanentRedirect(`/products/${p.handle}`);

  const orderable = p.availability === 'in_stock';
  const alternatives = orderable ? [] : await alternativesTo(p.id, lang);
  const status = availabilityText(p.availability, t);
  const url = `${siteUrl()}/products/${p.handle}`;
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
        <Placeholder label={p.name} />
        <div className="space-y-3">
          <h1 className="text-2xl font-semibold">{p.name}</h1>
          <p className="text-xl font-bold">{formatPrice(p.price, lang)}</p>
          <p className={orderable ? 'text-teal-800' : 'font-semibold text-red-700'}>{status}</p>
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
    </>
  );
}
