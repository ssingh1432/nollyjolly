import 'server-only';
import { Refused, type Actor, type Tx } from './db';

export const STATUSES = ['open', 'waiting', 'resolved', 'closed'] as const;

export async function moderationQueue(tx: Tx) {
  const reviews = await tx`select r.id, r.rating, r.body, r.appeal, t.name,
      to_char((r.submitted_at + interval '2 days') at time zone 'Asia/Kathmandu', 'YYYY-MM-DD') as due
    from product_reviews r join product_translations t on t.product_id = r.product_id and t.language_code = 'en'
    where r.status = 'pending' order by r.submitted_at limit 50`;
  const questions = await tx`select q.id, q.body, t.name from product_questions q
    join product_translations t on t.product_id = q.product_id and t.language_code = 'en'
    where q.status = 'pending' order by q.asked_at limit 50`;
  return { reviews: [...reviews], questions: [...questions] };
}

/** A rejection must give a reason. A low rating is never one (D-025, Phase 5). */
export async function decideReview(tx: Tx, actor: Actor, id: string, approve: boolean, reason: string | null) {
  if (!approve && !reason) throw new Refused('need_reason');
  const done = await tx`update product_reviews set status = ${approve ? 'approved' : 'rejected'},
      rejection_reason = ${approve ? null : reason}, decided_by = ${actor}, decided_at = now()
    where id = ${id} and status = 'pending' returning id`;
  if (!done.length) throw new Refused('changed');
}

/** An answer publishes the question; no answer rejects it. */
export async function answerQuestion(tx: Tx, actor: Actor, id: string, answer: string | null) {
  const done = await tx`update product_questions set status = ${answer ? 'published' : 'rejected'}, answer = ${answer},
      decided_by = ${actor} where id = ${id} and status = 'pending' returning id`;
  if (!done.length) throw new Refused('changed');
}

/** Open cases, nearest legal deadline first. `alert` is day 7 onwards. */
const replyBy = (tx: Tx) => tx`to_char(case when extract(dow from (received_at at time zone 'Asia/Kathmandu') + interval '1 day') = 6
        then (received_at at time zone 'Asia/Kathmandu') + interval '2 days'
        else (received_at at time zone 'Asia/Kathmandu') + interval '1 day' end, 'YYYY-MM-DD') as "replyBy", first_reply_at is not null as replied`;

export const openCases = async (tx: Tx) =>
  [...(await tx`select reference, subject, category, channel, status, contact, ${replyBy(tx)},
      to_char(due_at at time zone 'Asia/Kathmandu', 'YYYY-MM-DD') as due, received_at < now() - interval '7 days' as alert
    from support_cases where status not in ('resolved','closed') order by (category = 'safety') desc, due_at limit 100`)];

export async function caseDetail(tx: Tx, reference: string) {
  const [c] = await tx`select id, reference, subject, category, channel, status, contact, ${replyBy(tx)},
      to_char(due_at at time zone 'Asia/Kathmandu', 'YYYY-MM-DD') as due from support_cases where reference = ${reference}`;
  if (!c) return null;
  const messages = await tx`select id, from_staff as staff, body from support_messages where case_id = ${c.id} order by created_at, id`;
  return { ...c, messages: [...messages] };
}

export async function reply(tx: Tx, reference: string, body: string | null, status: (typeof STATUSES)[number]) {
  const [c] = await tx`update support_cases set status = ${status},
      first_reply_at = coalesce(first_reply_at, case when ${body !== null} then now() end)
    where reference = ${reference} returning id`;
  if (!c) throw new Refused('invalid');
  if (body) await tx`insert into support_messages (case_id, from_staff, body) values (${c.id}, true, ${body})`;
}

/** Calls and chats are entered by hand, so their 15-day clock is tracked too. */
export async function recordCase(tx: Tx, input: { contact: string; channel: string; category: string; subject: string; body: string }) {
  const [c] = await tx`insert into support_cases (contact, channel, category, subject)
    values (${input.contact}, ${input.channel}, ${input.category}, ${input.subject}) returning id, reference`;
  await tx`insert into support_messages (case_id, from_staff, body) values (${c!.id}, false, ${input.body})`;
  return String(c!.reference);
}
