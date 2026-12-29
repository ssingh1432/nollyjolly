import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { requestLang } from '@/lib/request-lang';
import { siteUrl } from '@/lib/site';
import { pickTheme } from '@/lib/theme';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: 'NollyJolly', template: '%s | NollyJolly' },
  // Not to be indexed until launch is approved.
  robots: { index: false, follow: false },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { lang } = await requestLang();
  const theme = pickTheme((await cookies()).get('theme')?.value);
  return <html lang={lang} data-theme={theme}><body>{children}</body></html>;
}
