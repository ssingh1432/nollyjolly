import Link from 'next/link';
import { requestLang } from '@/lib/request-lang';

export default async function NotFound() {
  const { t } = await requestLang();
  return <p>{t.notFound}. <Link href="/" className="underline">{t.shop}</Link></p>;
}
