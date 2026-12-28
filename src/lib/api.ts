import 'server-only';
import { pickLang, type Lang } from './i18n';
import { BadRequest } from './search-params';

/** Shared wrapper: language, stable error codes, no internal detail. */
export async function publicRoute(request: Request, handler: (url: URL, lang: Lang) => Promise<unknown>) {
  const fail = (code: string, status: number) => Response.json({ error: { code } }, { status });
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
