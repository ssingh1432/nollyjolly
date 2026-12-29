import { cookies } from 'next/headers';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Notice, VerifyContact, type Search } from '@/components/shop';
import { SubmitButton } from '@/components/submit-button';
import { profile } from '@/lib/account/accounts';
import { readGuest, sessionToken } from '@/lib/shop/session';
import { shopWords } from '@/lib/shop/words';
import { closeAccount, removeContact, revokeOtherSessions, revokeSession, saveProfile, signOut } from '../actions';

export default async function AccountPage({ searchParams }: { searchParams: Search }) {
  const token = await sessionToken();
  const me = token ? await readGuest((tx) => profile(tx, token)) : null;
  if (!me) redirect('/sign-in');
  const [jar, w, search] = await Promise.all([cookies(), shopWords(), searchParams]);
  return (
    <>
      <div>
        <h1 className="title">{w('account')}</h1>
        <p className="muted break-all">{me.name || me.contacts[0]}</p>
      </div>
      <Notice search={search} />
      <nav className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-divider bg-divider">
        {([['orders', '▤'], ['wishlist', '♡'], ['compare', '⇄'], ['support', '?']] as const).map(([k, icon]) => (
          <Link key={k} href={`/${k}`} className="flex min-h-20 flex-col items-center justify-center gap-1 bg-surface p-3 text-center font-semibold hover:bg-tint">
            <span aria-hidden="true" className="text-2xl text-brand-ink">{icon}</span>{w(k)}
          </Link>
        ))}
      </nav>
      <div className="divide-y divide-divider rounded-xl border border-divider bg-surface">
        <details>
          <summary className="flex min-h-12 cursor-pointer items-center px-4 font-semibold">{w('profile')}</summary>
          <div className="space-y-3 px-4 pb-4">
          <form action={saveProfile} className="space-y-3">
            <label className="label">{w('name')}<input name="name" maxLength={100} defaultValue={me.name} autoComplete="name" className="field" /></label>
            <label className="label">{w('language')}
              <select name="language" defaultValue={me.language} className="field">
                <option value="en">English</option><option value="ne">नेपाली</option><option value="hi">हिन्दी</option>
              </select>
            </label>
            <SubmitButton className="btn">{w('saveChanges')}</SubmitButton>
          </form>
          </div>
        </details>
        <details open={Boolean(jar.get('test_code'))}>
          <summary className="flex min-h-12 cursor-pointer items-center px-4 font-semibold">{w('contacts')}</summary>
          <div className="space-y-3 px-4 pb-4">
          {me.contacts.map((c) => (
            <form key={c} action={removeContact} className="space-y-2">
              <input type="hidden" name="contact" value={c} />
              <p className="break-all">{c}</p>
              {me.contacts.length > 1 && <SubmitButton className="btn-danger">{w('remove')}</SubmitButton>}
            </form>
          ))}
          <details open={Boolean(jar.get('test_code'))}>
            <summary className="chip">{w('addContact')}</summary>
            <VerifyContact back="/account" contact={jar.get('contact')?.value} testCode={jar.get('test_code')?.value} />
          </details>
          </div>
        </details>
        <details>
          <summary className="flex min-h-12 cursor-pointer items-center px-4 font-semibold">{w('devices')}</summary>
          <div className="space-y-3 px-4 pb-4">
          {me.sessions.map((s) => (
            <form key={s.id} action={revokeSession} className="space-y-2">
              <input type="hidden" name="id" value={s.id} />
              <p className="break-all text-sm">{s.device}<br />{s.seen}{s.current && <b> · {w('thisDevice')}</b>}</p>
              {!s.current && <SubmitButton className="btn-danger">{w('signOut')}</SubmitButton>}
            </form>
          ))}
          </div>
        </details>
      </div>
      <div className="flex flex-wrap gap-2">
        {me.sessions.length > 1 && <form action={revokeOtherSessions}><SubmitButton className="btn-secondary">{w('signOutOthers')}</SubmitButton></form>}
        <form action={signOut}><SubmitButton className="btn">{w('signOut')}</SubmitButton></form>
      </div>

      <details>
        <summary className="chip">{w('closeAccount')}</summary>
        <form action={closeAccount} className="panel">
          <p>{w('closeHelp')}</p>
          <label className="flex min-h-11 items-center gap-2"><input type="checkbox" name="confirm" required />{w('understand')}</label>
          <SubmitButton className="btn-danger">{w('closeAccount')}</SubmitButton>
        </form>
      </details>
    </>
  );
}
