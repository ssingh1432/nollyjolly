import { primary } from '@/components/owner';
import { signIn } from '../actions';
import { SubmitButton } from '@/components/submit-button';

export default function LoginPage() {
  return (
    <form action={signIn} className="space-y-3">
      <h1 className="text-xl font-semibold">Test sign-in</h1>
      <SubmitButton name="actor" value="business_owner" className={primary}>Business Owner</SubmitButton>{' '}
      <SubmitButton name="actor" value="developer" className={primary}>Developer</SubmitButton>
    </form>
  );
}
