import { cookies } from 'next/headers';
import { Notice, VerifyContact, type Search } from '@/components/shop';
import { isVerified } from '@/lib/shop/orders';
import { readGuest } from '@/lib/shop/session';
import { shopWords } from '@/lib/shop/words';
import { claimOrder } from '../actions';
import { SubmitButton } from '@/components/submit-button';

export default async function FindOrderPage({ searchParams }: { searchParams: Search }) {
  const jar = await cookies();
  const contact = jar.get('contact')?.value;
  const verified = contact ? await readGuest((tx) => isVerified(tx, contact)) : false;
  const w = await shopWords();
  return (
    <>
      <h1 className="title">{w('findOrder')}</h1>
      <Notice search={await searchParams} />
      {!verified ? <VerifyContact back="/find-order" contact={contact} testCode={jar.get('test_code')?.value} /> : (
        <form action={claimOrder} className="panel">
          <p>✓ {contact}</p>
          <label className="label">{w('orderNumber')}<input name="number" required inputMode="numeric" pattern="\d{1,9}" className="field" /></label>
          <SubmitButton className="btn">{w('open')}</SubmitButton>
        </form>
      )}
    </>
  );
}
