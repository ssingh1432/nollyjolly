import { NextResponse, type NextRequest } from 'next/server';
import { allow } from './lib/rate-limit';

/** Frontend Security Rules sections 4 and 5: rate limit, Content-Security-Policy, HTTPS only. */
export function proxy(request: NextRequest) {
  // Spoofable unless a proxy overwrites it; edge limits are still needed before launch.
  const client = request.headers.get('x-real-ip') ?? 'local';
  const write = request.method !== 'GET' && request.method !== 'HEAD';
  if (!allow(`${write ? 'w' : 'r'}:${client}`, write ? 60 : 600)) return new NextResponse('Too many requests', { status: 429 });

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
