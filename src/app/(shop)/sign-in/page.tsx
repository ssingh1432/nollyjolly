import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { Notice, VerifyContact, type Search } from '@/components/shop';
import { justVerified } from '@/lib/shop/orders';
import { readGuest, signedIn, testShop } from '@/lib/shop/session';
import { shopWords } from '@/lib/shop/words';
import { SubmitButton } from '@/components/submit-button';
import { signInVerified } from '../actions';

export default async function SignInPage({ searchParams }: { searchParams: Search }) {
  if (await signedIn()) redirect('/account');
  const [jar, w, search] = await Promise.all([cookies(), shopWords(), searchParams]);
  const contact = jar.get('contact')?.value;
  const ready = contact && testShop() ? await readGuest((tx) => justVerified(tx, contact)) : false;
  return (
    <>
      <h1 className="title">{w('signIn')}</h1>
      <Notice search={search} />
      {!testShop() ? <p>{w('noPayment')}</p> : (
        <>
          <p className="muted">{w('signInHelp')}</p>
          {ready && <form action={signInVerified}><SubmitButton className="btn">{w('signIn')}: {contact}</SubmitButton></form>}
          <VerifyContact back="/sign-in" contact={contact} testCode={jar.get('test_code')?.value} />
        </>
      )}
    </>
  );
}
