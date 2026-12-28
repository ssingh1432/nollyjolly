import { KeepInput } from '@/components/form-memory';
import { notFound } from 'next/navigation';
import { Notice, type Search } from '@/components/shop';
import { SubmitButton } from '@/components/submit-button';
import { readGuest } from '@/lib/shop/session';
import { shopWords } from '@/lib/shop/words';
import { myCase } from '@/lib/support/cases';
import { replyCase } from '../../actions';

export default async function CasePage({ params, searchParams }: { params: Promise<{ ref: string }>; searchParams: Search }) {
  const { ref } = await params;
  const c = /^\d{1,9}$/.test(ref) ? await readGuest((tx) => myCase(tx, ref)) : null;
  if (!c) notFound();
  const [w, search] = await Promise.all([shopWords(), searchParams]);
  return (
    <>
      <h1 className="title">{c.reference} · {c.subject}</h1>
      <Notice search={search} />
      <p><span className="chip">{w(`case_${c.status}`)}</span></p>
      {c.messages.map((m) => <div key={m.id} className="panel"><p className="muted">{m.staff ? 'NollyJolly' : w('you')}</p><p className="whitespace-pre-wrap">{m.body}</p></div>)}
      <form action={replyCase} className="panel">
          <KeepInput id="reply" />
        <input type="hidden" name="reference" value={c.reference} />
        <label className="label">{w('message')}<textarea name="body" required maxLength={2000} rows={3} className="field py-2" /></label>
        <SubmitButton className="btn">{w('send')}</SubmitButton>
      </form>
    </>
  );
}
