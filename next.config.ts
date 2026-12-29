import type { NextConfig } from 'next';

// In a Codespace the browser reaches the store through GitHub's forwarding address, which does not
// match the local one. Only that Codespace's own address is accepted, and only there.
const { CODESPACES, CODESPACE_NAME, GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN: domain } = process.env;
const allowedOrigins = CODESPACES === 'true' && CODESPACE_NAME && domain
  ? ['localhost:3000', `${CODESPACE_NAME}-3000.${domain}`] : undefined;

const config: NextConfig = {
  poweredByHeader: false,
  // Room for one product photo (8 MB) and the form around it.
  experimental: { serverActions: { bodySizeLimit: '9mb', allowedOrigins }, proxyClientMaxBodySize: '9mb' },
  async headers() {
    return [{
      source: '/:path*',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
      ],
    }];
  },
};
export default config;
