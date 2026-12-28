import 'server-only';
import { createHash } from 'node:crypto';
import postgres from 'postgres';

export type Tx = postgres.TransactionSql;
/** A refusal the customer should see; the code maps to a message. */
export class Refused extends Error {}

export const sha = (value: string) => createHash('sha256').update(value).digest('hex');

const globalForDb = globalThis as unknown as { shopSql?: ReturnType<typeof postgres> };

/** One transaction as one guest: row level security limits it to that guest's rows. */
export async function asGuest<T>(guestHash: string, work: (tx: Tx) => Promise<T>): Promise<T> {
  if (!process.env.SHOP_DATABASE_URL) throw new Error('SHOP_DATABASE_URL is not set');
  globalForDb.shopSql ??= postgres(process.env.SHOP_DATABASE_URL, { max: 5, connection: { role: 'shop_app', statement_timeout: 5000 } });
  try {
    return (await globalForDb.shopSql.begin(async (tx) => {
      await tx`select set_config('app.guest', ${guestHash}, true)`;
      return work(tx);
    })) as T;
  } catch (error) {
    // The database functions refuse with 'shop:<code>'.
    const code = /^shop:(\w+)$/.exec((error as Error).message)?.[1];
    throw code ? new Refused(code) : error;
  }
}
