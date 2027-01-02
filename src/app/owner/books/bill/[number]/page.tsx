import { notFound } from 'next/navigation';
import { panel } from '@/components/owner';
import { bill } from '@/lib/owner/books';
import { ownerRead } from '@/lib/owner/guard';

const rs = (v: number | string) => `Rs ${Number(v).toLocaleString('en-IN')}`;

export default async function BillPage({ params }: { params: Promise<{ number: string }> }) {
  const n = Number.parseInt((await params).number, 10);
  const b = await ownerRead(async (tx) => (n > 0 && n < 1e9 ? bill(tx, n) : null));
  if (!b) notFound();
  return (
    <article className={panel}>
      <h1 className="title">Bill S-{b.number}</h1>
      <p className="notice-error">Test bill. Not a tax invoice: PAN and VAT registration are not complete.</p>
      <p><b>NollyJolly E-commerce (proposed)</b><br />Kathmandu, Nepal</p>
      <p>{b.date} · Order {b.order}<br />{b.buyer}<br />{b.address}</p>
      <ul className="divide-y divide-divider">
        {b.lines.map((l) => (
          <li key={l.sku} className="flex justify-between gap-3 py-2">
            <span>{l.name} <span className="muted block">{l.sku} · {l.quantity} × {rs(l.price)}</span></span>
            <span>{rs(l.quantity * l.price)}</span>
          </li>
        ))}
      </ul>
      <p className="flex justify-between border-t pt-2 font-semibold"><span>Total</span><span>{rs(b.total)}</span></p>
    </article>
  );
}
