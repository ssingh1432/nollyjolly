import { NextResponse, type NextRequest } from 'next/server';
import { allow } from './lib/rate-limit';

/**
 * The host must set CLIENT_IP_HEADER (default x-real-ip) and overwrite what visitors send.
 * Without an address, one shared low limit would let one visitor block everyone, so visitors are
 * told apart by cookie and only a high overall ceiling is shared. Edge limits are still needed.
 */
function allowed(request: NextRequest, write: boolean) {
  const kind = write ? 'w' : 'r';
  const limit = write ? 60 : 600;
  const ip = request.headers.get(process.env.CLIENT_IP_HEADER ?? 'x-real-ip');
  if (ip) return allow(`${kind}:ip:${ip}`, limit);
  const visitor = request.cookies.get('session')?.value ?? request.cookies.get('guest')?.value;
  if (visitor && !allow(`${kind}:c:${visitor}`, limit)) return false;
  return allow(`${kind}:all`, limit * 20);
}

/** Frontend Security Rules sections 4 and 5: rate limit, Content-Security-Policy, HTTPS only. */
export function proxy(request: NextRequest) {
  const write = request.method !== 'GET' && request.method !== 'HEAD';
  if (!allowed(request, write)) return new NextResponse('Too many requests', { status: 429 });

  const nonce = btoa(crypto.randomUUID());
  const dev = process.env.NODE_ENV === 'development';
  const csp = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${dev ? " 'unsafe-eval'" : ''}`,
    "style-src 'self' 'unsafe-inline'", "img-src 'self' data:", "font-src 'self'",
    "object-src 'none'", "base-uri 'none'", "form-action 'self'", "frame-ancestors 'none'",
  ].join('; ');
  const headers = new Headers(request.headers);
  headers.set('x-nonce', nonce);
  headers.set('content-security-policy', csp);
  const response = NextResponse.next({ request: { headers } });
  response.headers.set('Content-Security-Policy', csp);
  response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  return response;
}

export const config = { matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'] };
