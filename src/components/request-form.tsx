import Link from 'next/link';
import { panel, primary, secondary } from '@/components/owner';
import type { OpenRequest } from '@/lib/owner/orders';
import { words } from '@/lib/owner/words';
import { decideRequest } from '@/app/owner/actions';

/** A customer request waiting for a yes or no. `back` keeps the owner on the order page. */
export async function RequestForm({ request: r, back }: { request: OpenRequest; back?: boolean }) {
  const tr = await words();
  return (
    <form action={decideRequest} className={panel}>
      <input type="hidden" name="id" value={r.id} />
      {back && <input type="hidden" name="order" value={r.number} />}
      <p><Link className="link font-bold" href={`/owner/orders/${r.number}`}>#{r.number}</Link> · {tr(r.type)}</p>
      {r.type === 'address_change' ? (
        <>
          <p className="muted">{tr('Address now')}: {r.oldAddress}, {r.district}</p>
          <p>{tr('New address asked')}: <b>{r.reason}</b></p>
          <p className="notice-warning">{tr('Approve only if this is a real address. The area stays the same.')}</p>
        </>
      ) : <p>{r.reason}</p>}
      <button name="decision" value="approve" className={primary}>{tr('Approve')}</button>{' '}
      <button name="decision" value="reject" className={secondary}>{tr('Reject')}</button>
    </form>
  );
}
