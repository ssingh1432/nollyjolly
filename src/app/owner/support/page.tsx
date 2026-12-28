import Link from 'next/link';
import { Field, field, Message, panel, primary, type Search } from '@/components/owner';
import { SubmitButton } from '@/components/submit-button';
import { ownerRead } from '@/lib/owner/guard';
import { openCases } from '@/lib/owner/support';
import { words } from '@/lib/owner/words';
import { CATEGORIES } from '@/lib/support/cases';
import { recordSupport } from '../actions';

export default async function OwnerSupportPage({ searchParams }: { searchParams: Search }) {
  const cases = await ownerRead(openCases);
  const tr = await words();
  return (
    <>
      <Message search={await searchParams} />
      <h1 className="title">{tr('Support cases')}</h1>
      {cases.length === 0 && <p>{tr('Nothing waiting')}</p>}
      {cases.map((c) => (
        <Link key={c.reference} href={`/owner/support/${c.reference}`} className="panel block">
          <b>{c.reference}</b> · {c.subject} · {c.category} · {c.status}
          <span className={c.alert ? 'notice-error mt-1 block' : 'muted block'}>Answer by {c.due}</span>
        </Link>
      ))}
      <details>
        <summary className="chip">Record a call or chat</summary>
        <form action={recordSupport} className={panel}>
          <Field label="Contact" name="contact" required maxLength={120} />
          <label className="label">Channel<select name="channel" className={field}>{['phone', 'whatsapp', 'email', 'messenger', 'instagram'].map((c) => <option key={c}>{c}</option>)}</select></label>
          <label className="label">Topic<select name="category" className={field}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></label>
          <Field label="Subject" name="subject" required minLength={3} maxLength={120} />
          <Field label="What they said" name="body" required maxLength={2000} />
          <SubmitButton className={primary}>Save</SubmitButton>
        </form>
      </details>
    </>
  );
}
