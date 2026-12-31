import Link from 'next/link';
import { Field, panel, primary, secondary } from '@/components/owner';
import type { OpenReturn } from '@/lib/owner/orders';
import { words } from '@/lib/owner/words';
import { closeReturn, receiveReturn } from '@/app/owner/actions';

/** What came back, in what state, and for an exchange what goes out instead. */
export async function ReturnForm({ back: r }: { back: OpenReturn }) {
  const tr = await words();
  const exchange = r.type === 'exchange';
  return (
    <form action={receiveReturn} className={panel}>
      <input type="hidden" name="id" value={r.id} />
      <p><Link className="link font-bold" href={`/owner/orders/${r.number}`}>#{r.number}</Link> · {tr(r.type)}</p>
      <p>{r.reason}</p>
      <p className="muted">{tr(r.type === 'return_faulty' ? 'We pay the pickup.' : 'The customer pays the pickup.')}</p>
      {r.items.map((i) => (
        <fieldset key={i.id} className="space-y-2 border-t border-divider pt-2">
          <input type="hidden" name="item" value={i.id} />
          <legend className="font-semibold">{i.name}{i.size !== 'Standard' && ` · ${i.size}`} ({i.left}×)</legend>
          <div className="grid grid-cols-2 gap-2">
            <Field label={tr('Came back good')} name={`good-${i.id}`} type="number" min={0} max={i.left} defaultValue={0} />
            <Field label={tr('Came back damaged')} name={`damaged-${i.id}`} type="number" min={0} max={i.left} defaultValue={0} />
          </div>
          {exchange && (
            <label className="block text-sm font-medium">{tr('Send instead')}
              <select name={`send-${i.id}`} className="field" defaultValue={i.variant}>
                {i.choices.map((c) => <option key={c.id} value={c.id}>{c.size} · {c.free} {tr('in stock')}</option>)}
              </select>
            </label>
          )}
        </fieldset>
      ))}
      <p className="notice-warning">{tr(exchange ? 'Saving takes the replacement out of stock. Send it after saving.' : 'Saving puts the pieces back in stock and marks the refund due.')}</p>
      <button className={primary}>{tr('Item received')}</button>{' '}
      <button className={secondary} formAction={closeReturn} formNoValidate>{tr('Close without it')}</button>
    </form>
  );
}
