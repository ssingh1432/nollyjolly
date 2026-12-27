import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Listing, type Query } from '@/components/listing';
import { categories } from '@/lib/catalog';
import { requestLang } from '@/lib/request-lang';

export default async function CategoryPage({ params, searchParams }: {
  params: Promise<{ key: string }>; searchParams: Promise<Query>;
}) {
  const [{ key }, query, { lang }] = await Promise.all([params, searchParams, requestLang()]);
  const tree = await categories(lang);
  const current = tree.find((c) => c.key === key);
  if (!current) notFound();
  delete query.category;
  return (
    <>
      <h1 className="text-2xl font-semibold">{current.name}</h1>
      <nav className="flex flex-wrap gap-2">
        {tree.filter((c) => c.parentId === current.id).map((c) => (
          <Link key={c.key} href={`/categories/${c.key}`} className="rounded-full bg-purple-100 px-4 py-2 text-sm">{c.name}</Link>
        ))}
      </nav>
      <Listing path={`/categories/${key}`} query={query} category={key} />
    </>
  );
}
