/** Validation of public search input. Everything here is untrusted. */
export const SORTS = ['relevance', 'price_asc', 'price_desc', 'newest'] as const;
export type Sort = (typeof SORTS)[number];
export const MAX_QUERY = 80;
export const MAX_PAGE_SIZE = 48;

export class BadRequest extends Error {
  constructor(public code: 'invalid_query' | 'invalid_filter' | 'invalid_sort' | 'invalid_page') { super(code); }
}

export interface SearchInput {
  q: string; category: string | null; filters: Record<string, string[]>; sort: Sort; page: number; pageSize: number;
}

const int = (raw: string | null, fallback: number, max: number) => {
  if (raw === null || raw === '') return fallback;
  if (!/^\d{1,4}$/.test(raw) || +raw < 1 || +raw > max) throw new BadRequest('invalid_page');
  return +raw;
};

/** `filterable` is the allow-list of attribute keys configured in the database. */
export function parseSearch(params: URLSearchParams, filterable: string[]): SearchInput {
  const q = (params.get('q') ?? '').normalize('NFC').trim();
  if (q.length > MAX_QUERY) throw new BadRequest('invalid_query');
  const category = params.get('category') || null;
  if (category && !/^[a-z0-9-]{1,60}$/.test(category)) throw new BadRequest('invalid_filter');
  const filters: Record<string, string[]> = {};
  for (const [key, value] of params) {
    if (['q', 'category', 'sort', 'page', 'page_size', 'language'].includes(key)) continue;
    const attribute = key.startsWith('f.') ? key.slice(2) : '';
    if (!filterable.includes(attribute) || value.length > 60) throw new BadRequest('invalid_filter');
    if (value) (filters[attribute] ??= []).push(value);
  }
  if (Object.values(filters).flat().length > 20) throw new BadRequest('invalid_filter');
  const sort = (params.get('sort') || 'relevance') as Sort;
  if (!SORTS.includes(sort)) throw new BadRequest('invalid_sort');
  return { q, category, filters, sort, page: int(params.get('page'), 1, 500), pageSize: int(params.get('page_size'), 24, MAX_PAGE_SIZE) };
}

/** Lower-cased words; hyphens count as spaces. Keeps Devanagari vowel signs intact. */
export const normalise = (s: string) =>
  s.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim();

export const terms = (q: string) => normalise(q).split(' ').filter(Boolean).slice(0, 8);
