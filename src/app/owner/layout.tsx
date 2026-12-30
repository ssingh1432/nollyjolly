import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import { LanguageSwitcher } from '@/components/language-switcher';
import { OwnerNav } from '@/components/owner-nav';
import { SubmitButton } from '@/components/submit-button';
import { COOKIE } from '@/lib/owner/guard';
import { testLoginEnabled } from '@/lib/owner/session';
import * as staff from '@/lib/owner/staff';
import { words } from '@/lib/owner/words';
import { requestLang } from '@/lib/request-lang';
import { signOut } from './actions';

export default async function OwnerLayout({ children }: { children: React.ReactNode }) {
  if (!testLoginEnabled()) notFound();
  const [tr, { lang }, jar] = await Promise.all([words(), requestLang(), cookies()]);
  // Only decides whether to draw the menu. Every page checks access itself.
  const token = jar.get(COOKIE)?.value;
  const inside = token ? Boolean(await staff.who(token)) : false;
  return (
    <div data-owner className={inside ? 'lg:pl-48' : undefined}>
      <p className="bg-error-bg px-4 py-1 text-center text-xs text-error">Local test login. Not real sign-in.</p>
      <header className="border-b-4 border-gold bg-brand-ink text-white">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-2 px-4 py-2">
          <p className="text-lg font-bold">NollyJolly <span className="font-normal text-gold">{tr('Owner')}</span></p>
          <div className="flex items-center gap-2 text-ink">
            <LanguageSwitcher current={lang} />
            {inside && <form action={signOut}><SubmitButton className="btn-secondary mt-1">{tr('Sign out')}</SubmitButton></form>}
          </div>
        </div>
      </header>
      <main className={`mx-auto max-w-4xl space-y-3 p-4 ${inside ? 'pb-28 lg:pb-8' : 'pb-8'}`}>{children}</main>
      {inside && <OwnerNav labels={{ home: tr('Home'), orders: tr('Orders'), products: tr('Products'), support: tr('Support'), more: tr('More') }} />}
    </div>
  );
}
