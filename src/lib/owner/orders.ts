import 'server-only';
import { Refused, type Tx } from './db';

export async function openOrders(tx: Tx) {
  await tx`select release_expired_holds()`;
  const orders = await tx`select id, order_number as number, total, payment_status as payment, fulfilment_status as fulfilment,
      recipient_name as name, address_line || ', ' || district as address, contact
    from orders where order_status in ('confirmed','processing') order by placed_at limit 100`;
  const requests = await tx`select r.id, r.request_type as type, r.reason, o.order_number as number
    from order_change_requests r join orders o on o.id = r.order_id where r.status = 'pending' order by r.created_at`;
  return { orders: [...orders], requests: [...requests] };
}

/** The database decides what is allowed; a refusal leaves the rest of the transaction usable. */
async function step(tx: Tx, run: (sp: Tx) => PromiseLike<unknown>) {
  try {
    await tx.savepoint(async (sp) => { await run(sp); });
  } catch (error) {
    if ((error as Error).message.startsWith('shop:')) throw new Refused('not_allowed');
    throw error;
  }
}

export const advance = (tx: Tx, order: string, to: string) => step(tx, (sp) => sp`select advance_order(${order}, ${to})`);
export const decide = (tx: Tx, id: string, accept: boolean) => step(tx, (sp) => sp`select decide_request(${id}, ${accept})`);
