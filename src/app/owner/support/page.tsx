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
          <b>{c.reference}</b> · {c.subject} · {tr(c.category)} · {tr(c.status)}
          <span className={c.alert ? 'notice-error mt-1 block' : 'muted block'}>{!c.replied && <>{tr('First reply by')} {c.replyBy} · </>}{tr('Decide by (legal 15 days)')} {c.due}</span>
        </Link>
      ))}
      <details>
        <summary className="chip">{tr('Record a call or chat')}</summary>
        <form action={recordSupport} className={panel}>
          <Field label={tr('Contact')} name="contact" required maxLength={120} />
          <label className="label">{tr('Channel')}<select name="channel" className={field}>{['phone', 'whatsapp', 'email', 'messenger', 'instagram'].map((c) => <option key={c} value={c}>{tr(c)}</option>)}</select></label>
          <label className="label">{tr('Topic')}<select name="category" className={field}>{CATEGORIES.map((c) => <option key={c} value={c}>{tr(c)}</option>)}</select></label>
          <Field label={tr('Subject')} name="subject" required minLength={3} maxLength={120} />
          <Field label={tr('What they said')} name="body" required maxLength={2000} />
          <SubmitButton className={primary}>{tr('Save')}</SubmitButton>
        </form>
      </details>
    </>
  );
}
