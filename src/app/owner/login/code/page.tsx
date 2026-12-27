import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { field, primary } from '@/components/owner';
import { SubmitButton } from '@/components/submit-button';
import { PENDING } from '@/lib/owner/guard';
import { read } from '@/lib/owner/session';
import * as staff from '@/lib/owner/staff';
import { checkCode } from '../../actions';

export default async function CodePage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const actor = read((await cookies()).get(PENDING)?.value);
  if (!actor) redirect('/owner/login');
  const secret = await staff.enrolment(actor);
  return (
    <form action={checkCode} className="space-y-3">
      <h1 className="text-xl font-semibold">Authenticator code</h1>
      {secret && (
        <p className="notice-warning break-all">
          First time: in an authenticator app choose “Enter a setup key” and type <b data-testid="secret">{secret}</b>
        </p>
      )}
      {(await searchParams).error && <p role="alert" className="notice-error">Wrong code, or locked for 15 minutes.</p>}
      <label className="label">6-digit code<input name="code" required inputMode="numeric" autoComplete="one-time-code" pattern="\d{6}" maxLength={6} className={field} /></label>
      <SubmitButton className={primary}>Sign in</SubmitButton>
    </form>
  );
}
