import Link from 'next/link';
import { notFound } from 'next/navigation';
import { LanguageSwitcher } from '@/components/language-switcher';
import { secondary } from '@/components/owner';
import { testLoginEnabled } from '@/lib/owner/session';
import { words } from '@/lib/owner/words';
import { requestLang } from '@/lib/request-lang';
import { signOut } from './actions';
import { SubmitButton } from '@/components/submit-button';

export default async function OwnerLayout({ children }: { children: React.ReactNode }) {
  if (!testLoginEnabled()) notFound();
  const [tr, { lang }] = await Promise.all([words(), requestLang()]);
  const links = [['', 'Today'], ['/orders', 'Orders'], ['/reviews', 'Reviews'], ['/support', 'Support'], ['/reports', 'Reports'], ['/products', 'Products'], ['/prices', 'Prices'], ['/stock', 'Stock'], ['/purchasing', 'Purchasing'], ['/history', 'History']];
  return (
    <>
      <p className="bg-error-bg text-error px-4 py-1 text-center text-xs">Local test login. Not real sign-in.</p>
      <div className="mx-auto max-w-4xl space-y-4 p-4 pb-12">
        <header className="flex flex-wrap items-center justify-between gap-2">
          <nav className="flex flex-wrap gap-2">
            {links.map(([path, name]) => <Link key={name} href={`/owner${path}`} className="chip">{tr(name!)}</Link>)}
          </nav>
          <div className="flex gap-2">
            <LanguageSwitcher current={lang} />
            <form action={signOut}><SubmitButton className={secondary}>{tr('Sign out')}</SubmitButton></form>
          </div>
        </header>
        <main className="space-y-4">{children}</main>
      </div>
    </>
  );
}
