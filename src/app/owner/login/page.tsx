import { primary } from '@/components/owner';
import { signIn } from '../actions';

export default function LoginPage() {
  return (
    <form action={signIn} className="space-y-3">
      <h1 className="text-xl font-semibold">Test sign-in</h1>
      <button name="actor" value="business_owner" className={primary}>Business Owner</button>{' '}
      <button name="actor" value="developer" className={primary}>Developer</button>
    </form>
  );
}
