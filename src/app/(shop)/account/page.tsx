import { cookies } from 'next/headers';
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
      <h1 className="title">{w('account')}</h1>
      <Notice search={search} />
      <form action={saveProfile} className="panel">
        <label className="label">{w('name')}<input name="name" maxLength={100} defaultValue={me.name} autoComplete="name" className="field" /></label>
        <label className="label">{w('language')}
          <select name="language" defaultValue={me.language} className="field">
            <option value="en">English</option><option value="ne">नेपाली</option><option value="hi">हिन्दी</option>
          </select>
        </label>
        <SubmitButton className="btn">{w('saveChanges')}</SubmitButton>
      </form>

      <h2 className="font-semibold">{w('contacts')}</h2>
      {me.contacts.map((c) => (
        <form key={c} action={removeContact} className="panel">
          <input type="hidden" name="contact" value={c} />
          <p className="break-all">{c}</p>
          {me.contacts.length > 1 && <SubmitButton className="btn-danger">{w('remove')}</SubmitButton>}
        </form>
      ))}
      <details open={Boolean(jar.get('test_code'))}>
        <summary className="chip">{w('addContact')}</summary>
        <VerifyContact back="/account" contact={jar.get('contact')?.value} testCode={jar.get('test_code')?.value} />
      </details>

      <h2 className="font-semibold">{w('devices')}</h2>
      {me.sessions.map((s) => (
        <form key={s.id} action={revokeSession} className="panel">
          <input type="hidden" name="id" value={s.id} />
          <p className="break-all text-sm">{s.device}<br />{s.seen}{s.current && <b> · {w('thisDevice')}</b>}</p>
          {!s.current && <SubmitButton className="btn-danger">{w('signOut')}</SubmitButton>}
        </form>
      ))}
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
