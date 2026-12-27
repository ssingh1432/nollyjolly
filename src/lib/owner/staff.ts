import 'server-only';
import { createHash, randomBytes } from 'node:crypto';
import { asOwner, type Actor } from './db';
import { match, newSecret } from './totp';

const sha = (v: string) => createHash('sha256').update(v).digest('hex');

/** Shows the secret only until the first correct code. */
export const enrolment = (actor: Actor) => asOwner(actor, async (tx) => {
  const [s] = await tx`update staff_accounts set totp_secret = coalesce(totp_secret, ${newSecret()})
    where role_key = ${actor} returning totp_secret, totp_confirmed`;
  return s!.totp_confirmed ? null : (s!.totp_secret as string);
});

/** Returns a session token, or null. Five wrong codes lock the login for 15 minutes. */
export const confirm = (actor: Actor, given: string) => asOwner(actor, async (tx) => {
  const [s] = await tx`select totp_secret, totp_last_step, coalesce(locked_until > now(), false) as locked
    from staff_accounts where role_key = ${actor} for update`;
  if (!s?.totp_secret || s.locked) return null;
  const step = /^\d{6}$/.test(given) ? match(s.totp_secret, given, Number(s.totp_last_step)) : null;
  if (step === null) {
    await tx`update staff_accounts set
      locked_until = case when totp_failures >= 4 then now() + interval '15 minutes' end,
      totp_failures = case when totp_failures >= 4 then 0 else totp_failures + 1 end where role_key = ${actor}`;
    return null;
  }
  const token = randomBytes(32).toString('base64url');
  await tx`update staff_accounts set totp_confirmed = true, totp_last_step = ${step}, totp_failures = 0 where role_key = ${actor}`;
  await tx`insert into staff_sessions (token_hash, role_key) values (${sha(token)}, ${actor})`;
  return token;
});

/** A session lasts 12 hours and ends after 30 idle minutes. */
export const who = (token: string) => asOwner('developer', async (tx) => {
  const [s] = await tx`update staff_sessions set last_seen_at = now() where token_hash = ${sha(token)} and revoked_at is null
    and created_at > now() - interval '12 hours' and last_seen_at > now() - interval '30 minutes' returning role_key`;
  return (s?.role_key as Actor | undefined) ?? null;
});

export const end = (token: string) => asOwner('developer', async (tx) => {
  await tx`update staff_sessions set revoked_at = now() where token_hash = ${sha(token)}`;
});
