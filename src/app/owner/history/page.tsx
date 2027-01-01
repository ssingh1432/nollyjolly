import { panel } from '@/components/owner';
import { ownerRead } from '@/lib/owner/guard';
import { words } from '@/lib/owner/words';

const ACTIONS: Record<string, string> = { INSERT: 'Added', UPDATE: 'Changed', DELETE: 'Removed',
  sign_in: 'Signed in', add_contact: 'Added a contact', remove_contact: 'Removed a contact', close_account: 'Closed account', download: 'Downloaded' };
const TABLES: Record<string, string> = {
  products: 'Product', product_translations: 'Product name', product_variants: 'Size / colour', product_media: 'Photo',
  variant_prices: 'Price', price_proposals: 'Price proposal', inventory_movements: 'Stock change', stock_adjustments: 'Stock request',
  stock_thresholds: 'Low-stock level', suppliers: 'Supplier', purchase_orders: 'Purchase order', purchase_order_items: 'Purchase order item',
  goods_receipts: 'Delivery received', goods_receipt_items: 'Delivery item', orders: 'Order', order_change_requests: 'Customer request',
  product_reviews: 'Review', product_questions: 'Question', support_cases: 'Support case', support_messages: 'Support message',
  outbox: 'Customer message', arrivals: 'Shipment', arrival_lines: 'Shipment item', categories: 'Category',
  category_translations: 'Category name', accounts: 'Account', account_contacts: 'Contact', customer_sessions: 'Customer sign-in',
  staff_sessions: 'Owner sign-in', featured_products: 'Featured product', accountant_file: 'Accountant file',
};
// Internal identifiers and hashes mean nothing to an owner.
const HIDDEN = /(^id$|_id$|_hash$|_key$|version$|_at$|_by$|^actor$)/;
const WORDS: Record<string, string> = { business_owner: 'Business Owner', developer: 'Developer', true: 'yes', false: 'no' };
/** Only the values that differ, as [field, before, after]. */
function changes(before: Record<string, unknown> | null, after: Record<string, unknown> | null) {
  const show = (v: unknown) => (v === null || v === undefined ? undefined : typeof v === 'object' ? JSON.stringify(v) : WORDS[String(v)] ?? String(v));
  return Object.keys({ ...before, ...after }).filter((k) => !HIDDEN.test(k))
    .map((k) => [k, show(before?.[k]), show(after?.[k])] as const).filter(([, a, b]) => a !== b);
}

export default async function HistoryPage() {
  const rows = await ownerRead((tx) => tx`select e.id, s.display_name as who, e.action, e.table_name, e.before, e.after,
    to_char(e.occurred_at at time zone 'Asia/Kathmandu', 'YYYY-MM-DD HH24:MI') as at
    from audit.events e left join staff_accounts s on s.role_key = e.actor
    where e.actor <> 'system' order by e.id desc limit 50`);
  const tr = await words();
  return (
    <>
      <h1 className="text-xl font-semibold">{tr('History')}</h1>
      {rows.map((r) => (
        <details key={r.id} className={panel}>
          <summary>{r.at} · {r.who ?? tr('Customer')} · <b>{tr(ACTIONS[r.action as string] ?? r.action)}: {tr(TABLES[r.table_name as string] ?? r.table_name)}</b></summary>
          <ul className="break-words text-sm">
            {changes(r.before, r.after).map(([key, from, to]) => (
              <li key={key}><span className="muted">{tr(key.replaceAll('_', ' '))}:</span> {from !== undefined && to !== undefined ? `${tr(from)} → ${tr(to)}` : tr(to ?? from!)}</li>
            ))}
          </ul>
        </details>
      ))}
    </>
  );
}
