import 'server-only';
import postgres from 'postgres';

export type Actor = 'business_owner' | 'developer';
export type Tx = postgres.TransactionSql;

/** A refusal the owner should see. The code maps to a message on screen. */
export class Refused extends Error {}

const globalForDb = globalThis as unknown as { ownerSql?: ReturnType<typeof postgres> };

function ownerDb() {
  if (!globalForDb.ownerSql) {
    const url = process.env.OWNER_DATABASE_URL;
    if (!url) throw new Error('OWNER_DATABASE_URL is not set');
    globalForDb.ownerSql = postgres(url, { max: 5, connection: { role: 'owner_app', statement_timeout: 5000 } });
  }
  return globalForDb.ownerSql;
}

/** Every owner read or write is one transaction that carries the actor's name into the history. */
export async function asOwner<T>(actor: Actor, work: (tx: Tx) => Promise<T>): Promise<T> {
  return (await ownerDb().begin(async (tx) => {
    await tx`select set_config('app.actor', ${actor}, true)`;
    return work(tx);
  })) as T;
}
