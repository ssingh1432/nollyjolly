import { notFound } from 'next/navigation';
import { field, Message, panel, primary, type Search } from '@/components/owner';
import { SubmitButton } from '@/components/submit-button';
import { ownerRead } from '@/lib/owner/guard';
import { caseDetail, STATUSES } from '@/lib/owner/support';
import { words } from '@/lib/owner/words';
import { replySupport } from '../../actions';

export default async function OwnerCasePage({ params, searchParams }: { params: Promise<{ ref: string }>; searchParams: Search }) {
  const { ref } = await params;
  if (!/^\d{1,9}$/.test(ref)) notFound();
  const found = await ownerRead((tx) => caseDetail(tx, ref));
  if (!found) notFound();
  const tr = await words();
  const c = found as unknown as { reference: string; subject: string; category: string; channel: string; status: string;
    contact: string; due: string; replyBy: string; replied: boolean; messages: { id: string; staff: boolean; body: string }[] };
  return (
    <>
      <Message search={await searchParams} />
      <h1 className="title">{c.reference} · {c.subject}</h1>
      <p className="muted">{c.contact} · {tr(c.channel)} · {tr(c.category)} · {tr(c.status)}<br />{!c.replied && <>{tr('First reply by')} {c.replyBy} · </>}{tr('Decide by (legal 15 days)')} {c.due}</p>
      {c.messages.map((m) => <div key={m.id} className={panel}><p className="muted">{m.staff ? 'NollyJolly' : tr('Customer')}</p><p className="whitespace-pre-wrap">{m.body}</p></div>)}
      <form action={replySupport} className={panel}>
        <input type="hidden" name="reference" value={c.reference} />
        <label className="label">{tr('Reply (no card, bank or full address details)')}<textarea name="body" maxLength={2000} rows={3} className={`${field} py-2`} /></label>
        <label className="label">{tr('Status')}<select name="status" defaultValue="waiting" className={field}>{STATUSES.map((s) => <option key={s} value={s}>{tr(s)}</option>)}</select></label>
        <SubmitButton className={primary}>{tr('Save')}</SubmitButton>
      </form>
    </>
  );
}
