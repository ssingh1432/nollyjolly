import Link from 'next/link';
import { ProductGrid } from '@/components/product-card';
import { categories, home } from '@/lib/catalog';
import { requestLang } from '@/lib/request-lang';

export default async function HomePage() {
  const { lang, t } = await requestLang();
  const [tree, sections] = await Promise.all([categories(lang), home(lang)]);
  return (
    <>
      <nav aria-label={t.categories} className="flex flex-wrap gap-2">
        {tree.filter((c) => !c.parentId).map((c) => (
          <Link key={c.key} href={`/categories/${c.key}`} className="rounded-full bg-purple-100 px-4 py-2 text-sm">{c.name}</Link>
        ))}
      </nav>
      {([[t.newArrivals, sections.newArrivals], [t.featured, sections.featured]] as const).map(([title, items]) =>
        items.length > 0 && (
          <section key={title}>
            <h2 className="mb-3 text-xl font-semibold">{title}</h2>
            <ProductGrid items={items} lang={lang} t={t} />
          </section>
        ))}
    </>
  );
}
