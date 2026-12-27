import 'server-only';
import { randomBytes } from 'node:crypto';
import { sha, type Tx } from '../shop/db';

/** `guest` must be the key that verified the contact. Returns the new session token. */
export async function signIn(tx: Tx, contact: string, device: string) {
  const token = randomBytes(32).toString('base64url');
  await tx`select sign_in(${contact}, ${sha(token)}, ${device})`;
  return token;
}
export async function sessionAccount(tx: Tx, token: string) {
  const [r] = await tx`select session_account(${sha(token)}) as id`;
  return (r!.id as string | null) ?? null;
}
export async function profile(tx: Tx, token: string) {
  const [account] = await tx`select display_name as name, language from accounts`;
  if (!account) return null;
  const contacts = await tx`select contact from account_contacts order by verified_at`;
  const sessions = await tx`select id, device, token_hash = ${sha(token)} as current,
      to_char(last_seen_at at time zone 'Asia/Kathmandu', 'YYYY-MM-DD HH24:MI') as seen
    from customer_sessions where revoked_at is null order by last_seen_at desc limit 20`;
  return { name: account.name as string, language: account.language as string,
    contacts: contacts.map((c) => c.contact as string),
    sessions: [...sessions] as unknown as { id: string; device: string; current: boolean; seen: string }[] };
}
export const saveProfile = async (tx: Tx, name: string, language: string) => {
  await tx`update accounts set display_name = ${name}, language = ${language}`;
};
export const signOut = async (tx: Tx, token: string) => {
  await tx`update customer_sessions set revoked_at = now() where token_hash = ${sha(token)} and revoked_at is null`;
};
export const revoke = async (tx: Tx, id: string) => {
  await tx`update customer_sessions set revoked_at = now() where id = ${id} and revoked_at is null`;
};
export const revokeOthers = async (tx: Tx, token: string) => {
  await tx`update customer_sessions set revoked_at = now() where token_hash <> ${sha(token)} and revoked_at is null`;
};
export const addContact = async (tx: Tx, contact: string, token: string) => { await tx`select add_contact(${contact}, ${sha(token)})`; };
export const removeContact = async (tx: Tx, contact: string, token: string) => { await tx`select remove_contact(${contact}, ${sha(token)})`; };
export async function useMyContact(tx: Tx, contact: string) {
  const [r] = await tx`select use_my_contact(${contact}) as ok`;
  return r!.ok as boolean;
}
export const myContact = async (tx: Tx) =>
  (await tx`select contact from account_contacts order by verified_at limit 1`)[0]?.contact as string | undefined;
export const closeAccount = async (tx: Tx, token: string) => { await tx`select close_account(${sha(token)})`; };
