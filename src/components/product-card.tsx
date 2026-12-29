import Link from 'next/link';
import { formatPrice, type Lang, type Strings } from '@/lib/i18n';
import type { Card } from '@/lib/catalog';

export const availabilityText = (a: Card['availability'], t: Strings) =>
  ({ in_stock: t.inStock, out_of_stock: t.outOfStock, discontinued: t.discontinued, unavailable: t.unavailable })[a];

/** Matched words are wrapped by React, so query text is never treated as HTML. */
function highlight(name: string, q: string) {
  const words = q.split(/\s+/).filter((w) => w.length > 1).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (!words.length) return name;
  return name.split(new RegExp(`(${words.join('|')})`, 'giu')).map((part, i) =>
    i % 2 ? <mark key={i} className="bg-pink-100">{part}</mark> : part);
}

export function Placeholder({ label }: { label: string }) {
  return (
    <div role="img" aria-label={label} className="flex aspect-square items-center justify-center rounded-lg bg-gradient-to-br from-pink-100 via-purple-100 to-teal-100 text-4xl font-bold text-plum/40">
      {label.slice(0, 1)}
    </div>
  );
}

export function ProductGrid({ items, lang, t, q = '' }: { items: Card[]; lang: Lang; t: Strings; q?: string }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {items.map((p) => (
        <li key={p.id}>
          <Link href={`/products/${p.handle}`} className="block h-full rounded-xl border border-divider bg-white p-2 hover:shadow-[0_1px_3px_rgba(69,32,79,0.12)]">
            {p.image
              // eslint-disable-next-line @next/next/no-img-element
              ? <img src={`/media/${p.image}?s=thumb`} alt="" loading="lazy" className="aspect-square w-full rounded-lg bg-white object-contain" />
              : <Placeholder label={p.name} />}
            <h3 className="mt-2 text-sm font-medium">{highlight(p.name, q)}</h3>
            <p className="font-semibold">{formatPrice(p.price, lang)}</p>
            {p.availability !== 'in_stock' && <p className="text-xs text-red-700">{availabilityText(p.availability, t)}</p>}
          </Link>
        </li>
      ))}
    </ul>
  );
}
