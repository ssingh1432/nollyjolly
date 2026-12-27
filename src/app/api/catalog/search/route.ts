import { publicRoute } from '@/lib/api';
import { filterableKeys, search, suggest } from '@/lib/catalog';
import { BadRequest, MAX_QUERY, parseSearch } from '@/lib/search-params';

export const GET = (request: Request) =>
  publicRoute(request, async (url, lang) => {
    const params = new URLSearchParams(url.searchParams);
    if (params.get('suggest') === '1') {
      const q = params.get('q') ?? '';
      if (q.length > MAX_QUERY) throw new BadRequest('invalid_query');
      return { suggestions: await suggest(q, lang) };
    }
    return { ...(await search(parseSearch(params, await filterableKeys()), lang)), language: lang };
  });
