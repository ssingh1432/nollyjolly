import { askQuestion } from '@/app/(shop)/actions';
import { SubmitButton } from '@/components/submit-button';
import { shopWords } from '@/lib/shop/words';
import { productFeedback } from '@/lib/support/cases';

export async function Feedback({ code, handle }: { code: string; handle: string }) {
  const [w, f] = await Promise.all([shopWords(), productFeedback(code)]);
  return (
    <>
      <section className="space-y-2">
        <h2 className="font-semibold">{w('reviews')}{f.count > 0 && ` · ★ ${f.average} (${f.count})`}</h2>
        {f.count === 0 && <p className="muted">{w('noReviews')}</p>}
        {f.reviews.map((r, i) => <div key={i} className="panel"><p aria-label={`${r.rating}/5`}>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</p><p>{r.body}</p></div>)}
      </section>
      <section className="space-y-2">
        <h2 className="font-semibold">{w('questions')}</h2>
        {f.questions.map((q, i) => <div key={i} className="panel"><p className="font-semibold">{q.body}</p><p>{q.answer}</p></div>)}
        <form action={askQuestion} className="panel">
          <input type="hidden" name="code" value={code} />
          <input type="hidden" name="back" value={`/products/${handle}`} />
          <label className="label">{w('askQuestion')}<input name="body" required minLength={5} maxLength={500} className="field" /></label>
          <p className="muted">{w('afterReview')}</p>
          <SubmitButton className="btn-secondary">{w('send')}</SubmitButton>
        </form>
      </section>
    </>
  );
}
