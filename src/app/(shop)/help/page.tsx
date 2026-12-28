import Link from 'next/link';
import { shopWords } from '@/lib/shop/words';

const TOPICS = ['delivery', 'payment', 'returns', 'cancel', 'account', 'privacy', 'complaints'];

export default async function HelpPage() {
  const w = await shopWords();
  return (
    <>
      <h1 className="title">{w('help')}</h1>
      <p className="notice-warning">{w('draftPolicy')}</p>
      {TOPICS.map((k) => (
        <details key={k} className="panel">
          <summary className="min-h-11 cursor-pointer font-semibold">{w(`q_${k}`)}</summary>
          <p>{w(`a_${k}`)}</p>
        </details>
      ))}
      <Link href="/support" className="btn">{w('support')}</Link>
    </>
  );
}
