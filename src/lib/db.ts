import 'server-only';
import postgres from 'postgres';

const globalForDb = globalThis as unknown as { sql?: ReturnType<typeof postgres> };

/** Public connection: every session runs as `anon`, so row level security applies. */
export function db() {
  if (!globalForDb.sql) {
    const url = process.env.PUBLIC_DATABASE_URL;
    if (!url) throw new Error('PUBLIC_DATABASE_URL is not set');
    globalForDb.sql = postgres(url, { max: 5, connection: { role: 'anon', statement_timeout: 3000 } });
  }
  return globalForDb.sql;
}
