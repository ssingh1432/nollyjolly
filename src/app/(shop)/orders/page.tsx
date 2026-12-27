import Link from 'next/link';
import { formatPrice } from '@/lib/i18n';
import { requestLang } from '@/lib/request-lang';
import { listOrders } from '@/lib/shop/orders';
import { readGuest } from '@/lib/shop/session';
import { shopWords } from '@/lib/shop/words';

export default async function OrdersPage() {
  const [orders, w, { lang }] = await Promise.all([readGuest(async (tx) => [...(await listOrders(tx))]), shopWords(), requestLang()]);
  return (
    <>
      <h1 className="title">{w('orders')}</h1>
      {orders.length === 0 && <p>{w('empty')}</p>}
      {orders.map((o) => (
        <Link key={o.number} href={`/orders/${o.number}`} className="panel block">
          {w('order')} {o.number} · {formatPrice(o.total, lang)} · {w(o.status)}
        </Link>
      ))}
      <Link href="/find-order" className="link">{w('findOrder')}</Link>
    </>
  );
}
