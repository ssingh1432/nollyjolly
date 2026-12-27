'use client';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

interface Suggestion { handle: string; name: string }

export function SearchBox({ label, button }: { label: string; button: string }) {
  const router = useRouter();
  const [q, setQ] = useState('');
  const [items, setItems] = useState<Suggestion[]>([]);

  useEffect(() => {
    if (q.trim().length < 2) return setItems([]);
    const abort = new AbortController();
    const timer = setTimeout(() => {
      fetch(`/api/catalog/search?suggest=1&q=${encodeURIComponent(q)}`, { signal: abort.signal })
        .then((r) => (r.ok ? r.json() : { suggestions: [] }))
        .then((d: { suggestions: Suggestion[] }) => setItems(d.suggestions))
        .catch(() => {});
    }, 250);
    return () => { clearTimeout(timer); abort.abort(); };
  }, [q]);

  // Suggestions are ordinary links, so Tab and Enter work without custom key handling.
  return (
    <div className="relative" onKeyDown={(e) => e.key === 'Escape' && setItems([])}>
      <form action="/search" role="search" className="flex gap-2"
        onSubmit={(e) => { e.preventDefault(); setItems([]); router.push(`/search?q=${encodeURIComponent(q)}`); }}>
        <input type="search" name="q" value={q} maxLength={80} onChange={(e) => setQ(e.target.value)}
          aria-label={label} placeholder={label} className="min-w-0 flex-1 rounded-lg border border-purple-200 bg-white px-3 py-2" />
        <button className="rounded-lg bg-plum px-4 py-2 text-white">{button}</button>
      </form>
      {items.length > 0 && (
        <ul className="absolute z-10 mt-1 w-full rounded-lg border border-purple-200 bg-white shadow-lg">
          {items.map((s) => (
            <li key={s.handle}>
              <a href={`/products/${s.handle}`} className="block px-3 py-2 hover:bg-purple-50">{s.name}</a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
