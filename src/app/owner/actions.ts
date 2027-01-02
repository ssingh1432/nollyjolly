'use server';
import { cookies } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import * as categories from '@/lib/owner/categories';
import { COOKIE, ownerAction, PENDING } from '@/lib/owner/guard';
import { secureCookies } from '@/lib/cookie-security';
import { Refused } from '@/lib/owner/db';
import * as books from '@/lib/owner/books';
import * as arrivals from '@/lib/owner/arrivals';
import { MAX_PHOTOS } from '@/lib/photo-limits';
import * as photos from '@/lib/owner/photos';
import * as ownerOrders from '@/lib/owner/orders';
import { money, oneOf, optional, text, uuid, whole } from '@/lib/owner/input';
import * as prices from '@/lib/owner/prices';
import * as products from '@/lib/owner/products';
import * as purchasing from '@/lib/owner/purchasing';
import { issue, read, testLoginEnabled } from '@/lib/owner/session';
import * as staff from '@/lib/owner/staff';
import * as ownerSupport from '@/lib/owner/support';
import { CATEGORIES } from '@/lib/support/cases';
import * as stock from '@/lib/owner/stock';

const cookie = (maxAge: number) => ({ httpOnly: true, sameSite: 'strict' as const, path: '/', maxAge, secure: secureCookies() });

/** Step one: choose the test login. It opens nothing until the authenticator code is right. */
export async function signIn(f: FormData) {
  if (!testLoginEnabled()) notFound();
  const actor = oneOf(f, 'actor', ['business_owner', 'developer'] as const);
  (await cookies()).set(PENDING, issue(actor), cookie(600));
  redirect('/owner/login/code');
}
export async function checkCode(f: FormData) {
  if (!testLoginEnabled()) notFound();
  const jar = await cookies();
  const actor = read(jar.get(PENDING)?.value);
  if (!actor) redirect('/owner/login');
  const token = await staff.confirm(actor, String(f.get('code') ?? '').slice(0, 6));
  if (!token) redirect('/owner/login/code?error=1');
  jar.delete(PENDING);
  jar.set(COOKIE, token, cookie(43200));
  redirect('/owner');
}
export async function signOut() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await staff.end(token);
  jar.delete(COOKIE);
  redirect('/owner/login');
}

const categoryNames = (f: FormData) => ({ en: text(f, 'en', { max: 60 }), ne: optional(f, 'ne', 60) });
export async function addCategory(f: FormData) {
  await ownerAction('/owner/categories', async (tx) => {
    await categories.addCategory(tx, categoryNames(f), f.get('parent') ? uuid(f, 'parent') : null);
  });
}
export async function renameCategory(f: FormData) {
  await ownerAction('/owner/categories', (tx) => categories.renameCategory(tx, uuid(f, 'id'), categoryNames(f)));
}
export async function showCategory(f: FormData) {
  await ownerAction('/owner/categories', (tx) =>
    categories.showCategory(tx, uuid(f, 'id'), oneOf(f, 'to', ['shown', 'hidden'] as const) === 'shown'));
}

const productInput = (f: FormData) => ({
  category: uuid(f, 'category'), type: optional(f, 'type', 60), colour: optional(f, 'colour', 40),
  summary: optional(f, 'summary', 500),
  names: { en: text(f, 'en', { max: 120 }), ne: optional(f, 'ne', 120), hi: optional(f, 'hi', 120) },
});
const productCode = (f: FormData) => {
  const code = text(f, 'code', { max: 12 });
  return /^NJ\d{4,}$/.test(code) ? code : 'NJ0000';
};

export async function createProduct(f: FormData) {
  await ownerAction('/owner/products/new', async (tx) => `/owner/products/${await products.createProduct(tx, productInput(f))}`);
}
export async function updateProduct(f: FormData) {
  const code = productCode(f);
  await ownerAction(`/owner/products/${code}`, (tx) => products.updateProduct(tx, code, whole(f, 'version', 999999), productInput(f)));
}
export async function setState(f: FormData) {
  const code = productCode(f);
  await ownerAction(`/owner/products/${code}`, (tx) =>
    products.setState(tx, code, whole(f, 'version', 999999), oneOf(f, 'to', products.STATES)));
}
export async function setFeatured(f: FormData) {
  const code = productCode(f);
  await ownerAction(`/owner/products/${code}`, (tx) => products.setFeatured(tx, code, f.get('featured') === 'yes'));
}
export async function addVariant(f: FormData) {
  const code = productCode(f);
  await ownerAction(`/owner/products/${code}`, (tx) => products.addVariant(tx, code, text(f, 'label', { max: 60 })));
}

export async function publishArrival(f: FormData) {
  await ownerAction('/owner/arrival', async (tx, actor) => {
    let input: arrivals.ArrivalInput;
    try { input = JSON.parse(String(f.get('payload') ?? '').slice(0, 100_000)); } catch { throw new Refused('invalid'); }
    if (typeof input !== 'object' || input === null) throw new Refused('invalid');
    const photos = new Map<number, Buffer[]>();
    for (let i = 0; i < 30; i++) {
      const files = f.getAll(`photo.${i}`).filter((x): x is File => x instanceof File).slice(0, MAX_PHOTOS);
      if (files.length) photos.set(i, await Promise.all(files.map(async (x) => Buffer.from(await x.arrayBuffer()))));
    }
    await arrivals.publishArrival(tx, actor, input, photos);
    return `/owner/arrival?shipment=${input.id}`;
  });
}

/** Returns to the same search and page after a save. */
const keep = (path: string, f: FormData) => {
  const kept = new URLSearchParams();
  for (const [name, field] of [['q', 'back_q'], ['low', 'back_low'], ['page', 'back_page']] as const) {
    const value = String(f.get(field) ?? '').slice(0, 80);
    if (value) kept.set(name, value);
  }
  return kept.size ? `${path}?${kept}` : path;
};

export async function proposePrice(f: FormData) {
  await ownerAction(keep('/owner/prices', f), async (tx, actor) => {
    await prices.priceWithMargin(tx, actor, uuid(f, 'variant'), {
      cost: f.get('cost') ? money(f, 'cost') : null, margin: String(f.get('margin') ?? ''),
      price: f.get('price') ? money(f, 'price') : null, reason: text(f, 'reason', { min: 3, max: 500 }),
    });
  });
}
export async function decidePrice(f: FormData) {
  await ownerAction(keep('/owner/prices', f), (tx, actor) => prices.decidePrice(tx, actor, uuid(f, 'id'), f.get('decision') === 'approve', f.get('allowLoss') === 'yes'));
}

export async function requestAdjustment(f: FormData) {
  await ownerAction(keep('/owner/stock', f), async (tx, actor) => {
    await stock.requestAdjustment(tx, actor, uuid(f, 'variant'), oneOf(f, 'kind', stock.KINDS), whole(f, 'quantity'),
      text(f, 'reason', { min: 3, max: 500 }));
  });
}
export async function decideAdjustment(f: FormData) {
  await ownerAction(keep('/owner/stock', f), (tx, actor) =>
    stock.decideAdjustment(tx, actor, uuid(f, 'id'), f.get('decision') === 'approve'));
}
export async function setThreshold(f: FormData) {
  await ownerAction(keep('/owner/stock', f), (tx) => stock.setThreshold(tx, uuid(f, 'variant'), whole(f, 'quantity')));
}

export async function addSupplier(f: FormData) {
  await ownerAction('/owner/purchasing', async (tx) => {
    await purchasing.addSupplier(tx, text(f, 'name', { max: 120 }), oneOf(f, 'country', purchasing.COUNTRIES), optional(f, 'evidence', 500));
  });
}
export async function verifySupplier(f: FormData) {
  await ownerAction('/owner/purchasing', (tx) => purchasing.verifySupplier(tx, uuid(f, 'id'), text(f, 'evidence', { min: 3, max: 500 })));
}
export async function createOrder(f: FormData) {
  await ownerAction('/owner/purchasing', async (tx) => `/owner/purchasing/${await purchasing.createOrder(tx, uuid(f, 'supplier'))}`);
}
const orderPage = (id: string) => `/owner/purchasing/${id}`;
export async function addLine(f: FormData) {
  const id = uuid(f, 'order');
  await ownerAction(orderPage(id), (tx) => purchasing.addLine(tx, id, uuid(f, 'variant'), whole(f, 'quantity'), money(f, 'cost')));
}
export async function moveOrder(f: FormData) {
  const id = uuid(f, 'order');
  await ownerAction(orderPage(id), (tx, actor) => purchasing.moveOrder(tx, actor, id, text(f, 'to', { max: 20 })));
}
export async function receive(f: FormData) {
  const id = uuid(f, 'order');
  await ownerAction(orderPage(id), (tx, actor) => {
    const lines = f.getAll('item').map(String).map((item) => ({
      item, accepted: whole(f, `accepted.${item}`), damaged: whole(f, `damaged.${item}`), rejected: whole(f, `rejected.${item}`),
    }));
    return purchasing.receive(tx, actor, id, lines);
  });
}

export async function advanceOrder(f: FormData) {
  await ownerAction('/owner/orders', async (tx) => {
    const id = uuid(f, 'id');
    await ownerOrders.advance(tx, id, oneOf(f, 'to', ['packed', 'handed_to_courier', 'delivered', 'failed', 'returned'] as const));
    const [o] = await tx`select order_number as number from orders where id = ${id}`;
    return `/owner/orders/${o!.number}`;
  });
}
export async function refundOrder(f: FormData) {
  await ownerAction('/owner/orders', async (tx) => {
    const id = uuid(f, 'id');
    await ownerOrders.refunded(tx, id, text(f, 'reference', { min: 3, max: 100 }));
    const [o] = await tx`select order_number as number from orders where id = ${id}`;
    return `/owner/orders/${o!.number}`;
  });
}

export async function decideRequest(f: FormData) {
  const number = String(f.get('order') ?? '').replace(/\D/g, '').slice(0, 12);
  const back = number ? `/owner/orders/${number}` : '/owner/orders';
  await ownerAction(back, async (tx) => {
    await ownerOrders.decide(tx, uuid(f, 'id'), f.get('decision') === 'approve');
    return back;
  });
}

export async function receiveReturn(f: FormData) {
  await ownerAction('/owner/orders', (tx) => ownerOrders.receiveBack(tx, uuid(f, 'id'), f.getAll('item').map(String).map((item) => ({
    item, good: Number(f.get(`good-${item}`)) || 0, damaged: Number(f.get(`damaged-${item}`)) || 0,
    send: f.get(`send-${item}`) ? uuid(f, `send-${item}`) : null,
  }))));
}
export async function closeReturn(f: FormData) {
  await ownerAction('/owner/orders', (tx) => ownerOrders.closeBack(tx, uuid(f, 'id')));
}

const refuse = (code: string): never => { throw new Refused(code); };

export async function decideReview(f: FormData) {
  await ownerAction('/owner/reviews', (tx, actor) =>
    ownerSupport.decideReview(tx, actor, uuid(f, 'id'), f.get('decision') === 'approve', optional(f, 'reason', 300)));
}
export async function answerQuestion(f: FormData) {
  await ownerAction('/owner/reviews', (tx, actor) =>
    ownerSupport.answerQuestion(tx, actor, uuid(f, 'id'), f.get('decision') === 'approve' ? optional(f, 'answer', 1000) ?? refuse('need_answer') : null));
}
export async function replySupport(f: FormData) {
  const reference = String(f.get('reference')).replace(/\D/g, '').slice(0, 9);
  await ownerAction(`/owner/support/${reference}`, (tx) =>
    ownerSupport.reply(tx, reference, optional(f, 'body'), oneOf(f, 'status', ownerSupport.STATUSES)));
}
export async function recordSupport(f: FormData) {
  await ownerAction('/owner/support', async (tx) => {
    await ownerSupport.recordCase(tx, {
      contact: text(f, 'contact', { min: 3, max: 120 }),
      channel: oneOf(f, 'channel', ['phone', 'whatsapp', 'email', 'messenger', 'instagram'] as const),
      category: oneOf(f, 'category', CATEGORIES), subject: text(f, 'subject', { min: 3, max: 120 }),
      body: text(f, 'body', { max: 2000 }),
    });
  });
}

export async function addPhoto(f: FormData) {
  const code = productCode(f);
  await ownerAction(`/owner/products/${code}`, async (tx) => {
    const file = f.get('photo');
    if (!(file instanceof File)) throw new Refused('bad_photo');
    await photos.addPhoto(tx, code, Buffer.from(await file.arrayBuffer()), text(f, 'alt', { max: 160 }));
  });
}
export async function makeFirstPhoto(f: FormData) {
  const code = productCode(f);
  await ownerAction(`/owner/products/${code}`, (tx) => photos.makeFirst(tx, code, uuid(f, 'photoId')));
}
export async function removePhoto(f: FormData) {
  const code = productCode(f);
  await ownerAction(`/owner/products/${code}`, (tx) => photos.removePhoto(tx, code, uuid(f, 'photoId')));
}

const booksBack = (f: FormData) => `/owner/books/${oneOf(f, 'tab', books.TABS)}`;
const day = (f: FormData) => {
  const d = text(f, 'date', { max: 10 });
  if (!books.validDay(d)) throw new Refused('invalid');
  return d;
};
export async function addBookEntry(f: FormData) {
  await ownerAction(booksBack(f), (tx, actor) => books.addEntry(tx, actor, {
    kind: oneOf(f, 'kind', books.KINDS), date: day(f), party: text(f, 'party', { min: 2, max: 120 }),
    reference: optional(f, 'reference', 60) ?? '', amount: f.get('amount') ? money(f, 'amount') : null,
  }));
}
export async function removeBookEntry(f: FormData) {
  await ownerAction(booksBack(f), (tx) => books.removeEntry(tx, uuid(f, 'id')));
}
export async function addBookPhoto(f: FormData) {
  await ownerAction(booksBack(f), async (tx, actor) => {
    const file = f.get('photo');
    if (!(file instanceof File)) throw new Refused('bad_photo');
    await books.addFile(tx, actor, uuid(f, 'ref'), Buffer.from(await file.arrayBuffer()));
  });
}
export async function removeBookPhoto(f: FormData) {
  await ownerAction(booksBack(f), (tx) => books.removeFile(tx, uuid(f, 'id')));
}
export async function recordReceived(f: FormData) {
  await ownerAction('/owner/books/sales', (tx, actor) => books.recordReceived(tx, actor, uuid(f, 'order'),
    oneOf(f, 'into', books.ACCOUNTS), text(f, 'reference', { min: 3, max: 60 }), day(f)));
}
