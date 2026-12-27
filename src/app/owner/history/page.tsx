import { panel } from '@/components/owner';
import { ownerRead } from '@/lib/owner/guard';
import { words } from '@/lib/owner/words';

export default async function HistoryPage() {
  const rows = await ownerRead((tx) => tx`select e.id, coalesce(s.display_name, e.actor) as who, e.action, e.table_name, e.before, e.after,
    to_char(e.occurred_at at time zone 'Asia/Kathmandu', 'YYYY-MM-DD HH24:MI') as at
    from audit.events e left join staff_accounts s on s.role_key = e.actor
    where e.actor <> 'system' order by e.id desc limit 50`);
  const tr = await words();
  return (
    <>
      <h1 className="text-xl font-semibold">{tr('History')}</h1>
      {rows.map((r) => (
        <details key={r.id} className={panel}>
          <summary>{r.at} · {r.who} · {r.action} · {r.table_name}</summary>
          <pre className="overflow-x-auto text-xs">{JSON.stringify({ before: r.before, after: r.after }, null, 2)}</pre>
        </details>
      ))}
    </>
  );
}
