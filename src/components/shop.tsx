import { sendCode, verifyCode } from '@/app/(shop)/actions';
import { shopWords } from '@/lib/shop/words';
import { SubmitButton } from '@/components/submit-button';

export type Search = Promise<Record<string, string | undefined>>;

export async function Notice({ search }: { search: Record<string, string | undefined> }) {
  const w = await shopWords();
  if (search.error) return <p role="alert" className="notice-error">{w(`e_${search.error}`)}</p>;
  return search.done ? <p role="status" className="notice-success">✓ {w('done')}</p> : null;
}

/** Contact proof by one-time code. In test mode the code is shown because nothing can send it. */
export async function VerifyContact({ back, contact, testCode }: { back: string; contact?: string; testCode?: string }) {
  const w = await shopWords();
  return (
    <div className="panel">
      <form action={sendCode} className="space-y-2">
        <input type="hidden" name="back" value={back} />
        <label className="label">{w('contact')}<input name="contact" required maxLength={120} defaultValue={contact} className="field" /></label>
        <SubmitButton className="btn-secondary">{w('sendCode')}</SubmitButton>
      </form>
      {testCode && (
        <form action={verifyCode} className="space-y-2">
          <input type="hidden" name="back" value={back} />
          <p className="notice-warning">{w('testCode')} <b data-testid="code">{testCode}</b></p>
          <label className="label">{w('code')}<input name="code" required inputMode="numeric" pattern="\d{6}" maxLength={6} className="field" /></label>
          <SubmitButton className="btn">{w('verify')}</SubmitButton>
        </form>
      )}
    </div>
  );
}
