import 'server-only';
import { db } from '../db';
import { Refused, type Tx } from '../shop/db';

export const CATEGORIES = ['order', 'delivery', 'return', 'product', 'safety', 'account', 'privacy', 'other'] as const;

/** Public: approved reviews and published questions only. */
export async function productFeedback(code: string) {
  const sql = db();
  const [reviews, [summary], questions] = await Promise.all([
    sql<{ rating: number; body: string }[]>`select r.rating, r.body from public_reviews r join products p on p.id = r.product_id
      where p.product_code = ${code} order by r.submitted_at desc limit 20`,
    sql`select count(*)::int as count, round(avg(r.rating), 1) as average from public_reviews r
      join products p on p.id = r.product_id where p.product_code = ${code}`,
    sql<{ body: string; answer: string }[]>`select q.body, q.answer from public_questions q join products p on p.id = q.product_id
      where p.product_code = ${code} order by q.asked_at desc limit 20`,
  ]);
  return { reviews: [...reviews], count: summary!.count as number, average: summary!.average as string | null, questions: [...questions] };
}

export async function ask(tx: Tx, guest: string, code: string, body: string) {
  const [waiting] = await tx`select count(*)::int as n from product_questions where status = 'pending'`;
  if (waiting!.n >= 3) throw new Refused('too_many_cases');
  await tx`insert into product_questions (product_id, guest_hash, body)
    select id, ${guest}, ${body} from products where product_code = ${code}`;
}

/** The buyer's own reviews for one order, keyed by order item. */
export const myReviews = async (tx: Tx, number: string) =>
  [...(await tx`select r.order_item_id as item, r.rating, r.body, r.status, r.rejection_reason as reason, r.appeal
    from product_reviews r join orders o on o.id = r.order_id where o.order_number = ${number}`)] as unknown as
    { item: string; rating: number; body: string; status: string; reason: string | null; appeal: string | null }[];
export const submitReview = async (tx: Tx, item: string, rating: number, body: string) => { await tx`select submit_review(${item}, ${rating}, ${body})`; };
export const appealReview = async (tx: Tx, item: string, text: string) => { await tx`select appeal_review(${item}, ${text})`; };

export async function openCase(tx: Tx, contact: string, category: string, subject: string, body: string) {
  const [r] = await tx`select open_case(${contact}, ${category}, ${subject}, ${body}) as reference`;
  return String(r!.reference);
}
export const replyCase = async (tx: Tx, reference: string, body: string) => { await tx`select reply_case(${reference}, ${body})`; };
export const myCases = async (tx: Tx) =>
  [...(await tx`select reference, subject, status from support_cases order by received_at desc limit 30`)] as unknown as
    { reference: string; subject: string; status: string }[];
export async function myCase(tx: Tx, reference: string) {
  const [c] = await tx`select id, reference, subject, status from support_cases where reference = ${reference}`;
  if (!c) return null;
  const messages = await tx`select id, from_staff as staff, body from support_messages where case_id = ${c.id} order by created_at, id`;
  return { reference: String(c.reference), subject: c.subject as string, status: c.status as string,
    messages: [...messages] as unknown as { id: string; staff: boolean; body: string }[] };
}
