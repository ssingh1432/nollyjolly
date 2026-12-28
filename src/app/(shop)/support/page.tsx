import { KeepInput } from '@/components/form-memory';
import { cookies } from 'next/headers';
import Link from 'next/link';
import { Notice, VerifyContact, type Search } from '@/components/shop';
import { SubmitButton } from '@/components/submit-button';
import { myContact } from '@/lib/account/accounts';
import { isVerified } from '@/lib/shop/orders';
import { readGuest, testShop } from '@/lib/shop/session';
import { shopWords } from '@/lib/shop/words';
import { CATEGORIES, myCases } from '@/lib/support/cases';
import { openCase } from '../actions';

export default async function SupportPage({ searchParams }: { searchParams: Search }) {
  const jar = await cookies();
  const typed = jar.get('contact')?.value;
  const data = await readGuest(async (tx) => {
    const own = await myContact(tx);
    return { cases: await myCases(tx), contact: typed ?? own, verified: typed ? await isVerified(tx, typed) : Boolean(own) };
  });
  const [w, search] = await Promise.all([shopWords(), searchParams]);
  return (
    <>
      <h1 className="title">{w('support')}</h1>
      <Notice search={search} />
      <p className="muted">{w('hours')}</p>
      <Link href="/help" className="link">{w('help')}</Link>
      {data.cases.map((c) => <Link key={c.reference} href={`/support/${c.reference}`} className="panel block">{c.reference} · {c.subject} · {w(`case_${c.status}`)}</Link>)}
      {!testShop() ? <p>{w('noPayment')}</p> : !data.verified
        ? <VerifyContact back="/support" contact={data.contact} testCode={jar.get('test_code')?.value} /> : (
        <form action={openCase} className="panel">
          <KeepInput id="case" />
          <p>✓ {data.contact}</p>
          <label className="label">{w('topic')}
            <select name="category" className="field">{CATEGORIES.map((c) => <option key={c} value={c}>{w(`cat_${c}`)}</option>)}</select>
          </label>
          <label className="label">{w('subject')}<input name="subject" required minLength={3} maxLength={120} className="field" /></label>
          <label className="label">{w('message')}<textarea name="body" required maxLength={2000} rows={4} className="field py-2" /></label>
          <SubmitButton className="btn">{w('send')}</SubmitButton>
        </form>
      )}
    </>
  );
}
