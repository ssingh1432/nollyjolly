// Per-process limit. Production needs a shared limit at the edge as well.
const hits = new Map<string, { count: number; reset: number }>();
export function allow(key: string, limit = 120, windowMs = 60_000, now = Date.now()) {
  if (hits.size > 10_000) hits.clear();
  const entry = hits.get(key);
  if (!entry || entry.reset <= now) { hits.set(key, { count: 1, reset: now + windowMs }); return true; }
  return ++entry.count <= limit;
}
