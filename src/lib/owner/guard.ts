import 'server-only';
import { cookies } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { asOwner, Refused, type Actor, type Tx } from './db';
import { testLoginEnabled } from './session';
import * as staff from './staff';

export const COOKIE = 'owner_session';
export const PENDING = 'owner_pending';

/** Called by every owner page and every owner action. Hiding a link is not a control. */
export async function requireOwner(): Promise<Actor> {
  if (!testLoginEnabled()) notFound();
  const token = (await cookies()).get(COOKIE)?.value;
  const actor = token ? await staff.who(token) : null;
  if (!actor) redirect('/owner/login');
  return actor;
}

export async function ownerRead<T>(work: (tx: Tx) => Promise<T>) {
  return asOwner(await requireOwner(), work);
}

/** Runs one change, then returns to the page with a result message. */
export async function ownerAction(back: string, work: (tx: Tx, actor: Actor) => Promise<string | void>) {
  const actor = await requireOwner();
  const join = back.includes('?') ? '&' : '?';
  let to = `${back}${join}done=1`;
  try {
    const next = await asOwner(actor, (tx) => work(tx, actor));
    if (next) to = `${next}${next.includes('?') ? '&' : '?'}done=1`;
  } catch (error) {
    if (!(error instanceof Refused)) console.error('owner action failed', back, (error as Error).message);
    to = `${back}${join}error=${error instanceof Refused ? error.message : 'failed'}`;
  }
  redirect(to);
}
