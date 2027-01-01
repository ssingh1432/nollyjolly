import type { Metadata, Viewport } from 'next';
import { cookies } from 'next/headers';
import { requestLang } from '@/lib/request-lang';
import { siteUrl } from '@/lib/site';
import { ServiceWorker } from '@/components/service-worker';
import { pickTheme } from '@/lib/theme';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: 'NollyJolly', template: '%s | NollyJolly' },
  // Not to be indexed until launch is approved.
  robots: { index: false, follow: false },
  icons: { icon: '/icons/icon-192.png', apple: '/icons/apple-180.png' },
  appleWebApp: { capable: true, title: 'NollyJolly' },
};

export const viewport: Viewport = { themeColor: '#b23a1f' };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { lang } = await requestLang();
  const theme = pickTheme((await cookies()).get('theme')?.value);
  return <html lang={lang} data-theme={theme}><body>{children}<ServiceWorker /></body></html>;
}
