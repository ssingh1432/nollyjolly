// Per-process limit. Production needs a shared limit at the edge as well.
const hits = new Map<string, { count: number; reset: number }>();
/** Forgets finished windows first, then the oldest visitors. Never the shared ceilings. */
function prune(now: number) {
  for (const [key, entry] of hits) if (entry.reset <= now) hits.delete(key);
  for (const key of hits.keys()) {
    if (hits.size <= 9_000) return;
    if (!key.endsWith(':all')) hits.delete(key);
  }
}

export function allow(key: string, limit = 120, windowMs = 60_000, now = Date.now()) {
  if (hits.size > 10_000) prune(now);
  const entry = hits.get(key);
  if (!entry || entry.reset <= now) { hits.set(key, { count: 1, reset: now + windowMs }); return true; }
  return ++entry.count <= limit;
}
