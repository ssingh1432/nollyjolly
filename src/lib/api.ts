import 'server-only';
import { pickLang, type Lang } from './i18n';
import { BadRequest } from './search-params';

// Per-process limit. Production needs a shared limit at the proxy as well.
const hits = new Map<string, { count: number; reset: number }>();
export function allow(key: string, limit = 120, windowMs = 60_000, now = Date.now()) {
  if (hits.size > 10_000) hits.clear();
  const entry = hits.get(key);
  if (!entry || entry.reset <= now) { hits.set(key, { count: 1, reset: now + windowMs }); return true; }
  return ++entry.count <= limit;
}

/** Shared wrapper: rate limit, language, stable error codes, no internal detail. */
export async function publicRoute(request: Request, handler: (url: URL, lang: Lang) => Promise<unknown>) {
  // Trust this header only behind a proxy that overwrites it.
  const client = request.headers.get('x-real-ip') ?? 'local';
  const fail = (code: string, status: number) => Response.json({ error: { code } }, { status });
  if (!allow(client)) return fail('rate_limited', 429);
  const url = new URL(request.url);
  const saved = url.searchParams.get('language') ?? /(?:^|; )lang=(\w\w)/.exec(request.headers.get('cookie') ?? '')?.[1];
  try {
    const body = await handler(url, pickLang(saved, request.headers.get('accept-language')));
    return body === null ? fail('not_found', 404) : Response.json(body);
  } catch (error) {
    if (error instanceof BadRequest) return fail(error.code, 400);
    console.error('public route failed', url.pathname, (error as Error).message);
    return fail('service_unavailable', 503);
  }
}
