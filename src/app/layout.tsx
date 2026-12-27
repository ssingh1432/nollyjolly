import type { Metadata } from 'next';
import { requestLang } from '@/lib/request-lang';
import { siteUrl } from '@/lib/site';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: 'NollyJolly', template: '%s | NollyJolly' },
  // Not to be indexed until launch is approved.
  robots: { index: false, follow: false },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { lang } = await requestLang();
  return <html lang={lang}><body>{children}</body></html>;
}
