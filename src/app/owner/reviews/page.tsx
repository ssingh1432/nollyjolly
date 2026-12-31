import { field, Message, panel, primary, secondary, type Search } from '@/components/owner';
import { SubmitButton } from '@/components/submit-button';
import { ownerRead } from '@/lib/owner/guard';
import { moderationQueue } from '@/lib/owner/support';
import { words } from '@/lib/owner/words';
import { answerQuestion, decideReview } from '../actions';

export default async function ReviewsPage({ searchParams }: { searchParams: Search }) {
  const { reviews, questions } = await ownerRead(moderationQueue);
  const tr = await words();
  return (
    <>
      <Message search={await searchParams} />
      <h1 className="title">{tr('Reviews and questions')}</h1>
      {reviews.length + questions.length === 0 && <p>{tr('Nothing waiting')}</p>}
      {reviews.map((r) => (
        <form key={r.id} action={decideReview} className={panel}>
          <input type="hidden" name="id" value={r.id} />
          <p><b>{r.name}</b> · ★ {r.rating} · {tr('Decide by')} {r.due}</p>
          <p>{r.body}</p>
          {r.appeal && <p className="notice-warning">{tr('Appeal')}: {r.appeal}</p>}
          <label className="label">{tr('Reason if rejecting (spam, abuse, unlawful or private; never because it is negative)')}<input name="reason" maxLength={300} className={field} /></label>
          <SubmitButton name="decision" value="approve" className={primary}>{tr('Approve')}</SubmitButton>{' '}
          <SubmitButton name="decision" value="reject" className={secondary}>{tr('Reject')}</SubmitButton>
        </form>
      ))}
      {questions.map((q) => (
        <form key={q.id} action={answerQuestion} className={panel}>
          <input type="hidden" name="id" value={q.id} />
          <p><b>{q.name}</b>: {q.body}</p>
          <label className="label">{tr('Answer')}<input name="answer" maxLength={1000} className={field} /></label>
          <SubmitButton name="decision" value="approve" className={primary}>{tr('Approve')}</SubmitButton>{' '}
          <SubmitButton name="decision" value="reject" className={secondary}>{tr('Reject')}</SubmitButton>
        </form>
      ))}
    </>
  );
}
