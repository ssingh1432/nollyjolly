import { words } from '@/lib/owner/words';

export type Search = Promise<Record<string, string | undefined>>;
export const field = 'field';
export const primary = 'btn';
export const secondary = 'btn-secondary';
export const panel = 'panel';

export async function Message({ search }: { search: Record<string, string | undefined> }) {
  const tr = await words();
  if (search.error) return <p role="alert" className="rounded-lg bg-red-100 p-3 text-red-800">{tr(search.error)}</p>;
  return search.done ? <p role="status" className="rounded-lg bg-teal-100 p-3">{tr('Saved')}</p> : null;
}

export function Field({ label, name, ...props }: { label: string; name: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return <label className="block text-sm font-medium">{label}<input name={name} className={field} {...props} /></label>;
}

export function Choice({ label, name, value, options }: {
  label: string; name: string; value?: string; options: [string, string][];
}) {
  return (
    <label className="block text-sm font-medium">{label}
      <select name={name} defaultValue={value} className={field}>
        {options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}
      </select>
    </label>
  );
}
