import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Choice, Field, Message, panel, primary, secondary, type Search } from '@/components/owner';
import { PhotoInput } from '@/components/photo-input';
import { SubmitButton } from '@/components/submit-button';
import { ACCOUNTS, bookRows, KINDS, missing, PAGE, TABS, type Tab } from '@/lib/owner/books';
import { ownerRead } from '@/lib/owner/guard';
import { words } from '@/lib/owner/words';
import { addBookEntry, addBookPhoto, recordReceived, removeBookEntry, removeBookPhoto } from '../../actions';

const NAMES: Record<Tab, string> = { sales: 'Sales', purchases: 'Purchases', costs: 'Costs', bank: 'Bank' };

export default async function BookPage({ params, searchParams }: { params: Promise<{ tab: string }>; searchParams: Search }) {
  const tab = (await params).tab as Tab;
  if (!TABS.includes(tab)) notFound();
  const search = await searchParams;
  const n = Math.max(1, Math.min(500, Number.parseInt(search.page ?? '1', 10) || 1));
  const { rows, gaps } = await ownerRead(async (tx) => ({ rows: await bookRows(tx, tab, n), gaps: await missing(tx) }));
  const tr = await words();
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kathmandu' });
  const count: Record<Tab, number> = { sales: gaps.unpaid, purchases: gaps.purchases, costs: gaps.costs, bank: 0 };
  const entry = tab === 'costs' || tab === 'bank';
  return (
    <>
      <h1 className="title">{tr('Books')}</h1>
      <nav className="grid grid-cols-4 gap-1">
        {TABS.map((t) => (
          <Link key={t} href={`/owner/books/${t}`} aria-current={t === tab ? 'page' : undefined} className={`${t === tab ? primary : secondary} text-center text-sm`}>
            {tr(NAMES[t])}{count[t] > 0 && ` (${count[t]})`}
          </Link>
        ))}
      </nav>
      <Message search={search} />
      {entry && (
        <details className={panel}>
          <summary className="font-semibold">{tr(tab === 'bank' ? 'Add statement' : 'Add cost')}</summary>
          <form action={addBookEntry} className="space-y-2">
            <input type="hidden" name="tab" value={tab} />
            {tab === 'bank'
              ? <input type="hidden" name="kind" value="statement" />
              : <Choice label={tr('Type')} name="kind" options={KINDS.filter((k) => k !== 'statement').map((k) => [k, tr(k)])} />}
            <Field label={tr('Date')} name="date" type="date" required defaultValue={today} />
            <Field label={tr(tab === 'bank' ? 'Bank' : 'Paid to')} name="party" required minLength={2} maxLength={120} />
            <Field label={tr('Bill number (if any)')} name="reference" maxLength={60} />
            {tab === 'costs' && <Field label={tr('Amount (Rs)')} name="amount" inputMode="decimal" required pattern="\d{1,9}(\.\d{1,2})?" />}
            <SubmitButton className={primary}>{tr(tab === 'bank' ? 'Add statement' : 'Add cost')}</SubmitButton>
          </form>
        </details>
      )}
      {rows.length === 0 && <p>{tr('Nothing found')}</p>}
      {rows.map((r) => (
        <details key={r.id} className={panel}>
          <summary>
            <b>{tab === 'sales' ? `${tr(r.label)} ${r.title}` : r.title}</b> · {r.date}{r.amount !== null && ` · रु ${r.amount.toLocaleString('en-IN')}`}
            <span className="muted block">{tab === 'sales' ? r.detail : [tr(r.label), r.detail].filter(Boolean).join(' · ')}</span>
            {r.files.length === 0 && tab !== 'sales' && <span className="block text-error">{tr('No photo')}</span>}
            {r.order && !r.received && <span className="block text-error">{tr('Not seen in business account')}</span>}
          </summary>
          {r.bill !== null && <Link className={secondary} href={`/owner/books/bill/${r.bill}`}>{tr('Open bill')}</Link>}
          {r.files.length > 0 && (
            <ul className="flex flex-wrap gap-3">
              {r.files.map((id) => (
                <li key={id}>
                  <a href={`/owner/books/file/${id}`} target="_blank">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/owner/books/file/${id}?small`} alt={`${tr('Photos')}: ${r.title}`} className="size-24 rounded-lg object-cover" />
                  </a>
                  <form action={removeBookPhoto}>
                    <input type="hidden" name="tab" value={tab} /><input type="hidden" name="id" value={id} />
                    <button className="min-h-11 text-sm underline">{tr('Remove photo')}</button>
                  </form>
                </li>
              ))}
            </ul>
          )}
          <form action={addBookPhoto} className="space-y-2">
            <input type="hidden" name="tab" value={tab} /><input type="hidden" name="ref" value={r.id} />
            <PhotoInput tooBig={tr('photo_too_big')} />
            <SubmitButton className={secondary}>{tr('Add photo')}</SubmitButton>
          </form>
          {r.order && (
            <form action={recordReceived} className="space-y-2 border-t pt-2">
              <input type="hidden" name="order" value={r.order} />
              {r.received && <p className="muted">{r.received}</p>}
              <Choice label={tr('Money received into')} name="into" options={ACCOUNTS.map((a) => [a, tr(a)])} />
              <Field label={tr('Payment reference')} name="reference" required minLength={3} maxLength={60} />
              <Field label={tr('Date')} name="date" type="date" required defaultValue={today} />
              <SubmitButton className={primary}>{tr('Save payment')}</SubmitButton>
            </form>
          )}
          {entry && (
            <form action={removeBookEntry}>
              <input type="hidden" name="tab" value={tab} /><input type="hidden" name="id" value={r.id} />
              <button className="min-h-11 text-sm underline">{tr('Delete this entry')}</button>
            </form>
          )}
        </details>
      ))}
      <nav className="flex justify-between">
        {n > 1 ? <Link href={`?page=${n - 1}`}>← {tr('Previous')}</Link> : <span />}
        {n * PAGE < (rows[0]?.found ?? 0) && <Link href={`?page=${n + 1}`}>{tr('Next')} →</Link>}
      </nav>
    </>
  );
}
