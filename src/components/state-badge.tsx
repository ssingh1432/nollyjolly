const STYLE: Record<string, string> = {
  published: 'bg-success-bg text-success', draft: 'bg-warning-bg text-warning', withdrawn: 'bg-error-bg text-error',
  discontinued: 'bg-tint text-ink', archived: 'border border-divider text-muted',
};

/** The word is always shown; colour only helps to scan. */
export function StateBadge({ state, label }: { state: string; label: string }) {
  return <span className={`shrink-0 rounded-full px-2 py-1 text-xs font-semibold ${STYLE[state] ?? 'bg-tint text-ink'}`}>{label}</span>;
}
