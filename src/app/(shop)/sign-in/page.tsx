import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { Notice, VerifyContact, type Search } from '@/components/shop';
import { signedIn, testShop } from '@/lib/shop/session';
import { shopWords } from '@/lib/shop/words';

export default async function SignInPage({ searchParams }: { searchParams: Search }) {
  if (await signedIn()) redirect('/account');
  const [jar, w, search] = await Promise.all([cookies(), shopWords(), searchParams]);
  return (
    <>
      <h1 className="title">{w('signIn')}</h1>
      <Notice search={search} />
      {!testShop() ? <p>{w('noPayment')}</p> : (
        <>
          <p className="muted">{w('signInHelp')}</p>
          <VerifyContact back="/sign-in" contact={jar.get('contact')?.value} testCode={jar.get('test_code')?.value} />
        </>
      )}
    </>
  );
}
