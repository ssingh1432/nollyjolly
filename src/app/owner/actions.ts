'use server';
import { cookies } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { COOKIE, ownerAction, PENDING } from '@/lib/owner/guard';
import * as ownerOrders from '@/lib/owner/orders';
import { money, oneOf, optional, text, uuid, whole } from '@/lib/owner/input';
import * as prices from '@/lib/owner/prices';
import * as products from '@/lib/owner/products';
import * as purchasing from '@/lib/owner/purchasing';
import { issue, read, testLoginEnabled } from '@/lib/owner/session';
import * as staff from '@/lib/owner/staff';
import * as stock from '@/lib/owner/stock';

const cookie = (maxAge: number) => ({ httpOnly: true, sameSite: 'strict' as const, path: '/', maxAge });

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

export async function proposePrice(f: FormData) {
  await ownerAction('/owner/prices', async (tx, actor) => {
    await prices.proposePrice(tx, actor, uuid(f, 'variant'), money(f, 'price'), text(f, 'reason', { min: 3, max: 500 }));
  });
}
export async function decidePrice(f: FormData) {
  await ownerAction('/owner/prices', (tx, actor) => prices.decidePrice(tx, actor, uuid(f, 'id'), f.get('decision') === 'approve'));
}

export async function requestAdjustment(f: FormData) {
  await ownerAction('/owner/stock', async (tx, actor) => {
    await stock.requestAdjustment(tx, actor, uuid(f, 'variant'), oneOf(f, 'kind', stock.KINDS), whole(f, 'quantity'),
      text(f, 'reason', { min: 3, max: 500 }));
  });
}
export async function decideAdjustment(f: FormData) {
  await ownerAction('/owner/stock', (tx, actor) =>
    stock.decideAdjustment(tx, actor, uuid(f, 'id'), f.get('decision') === 'approve'));
}
export async function setThreshold(f: FormData) {
  await ownerAction('/owner/stock', (tx) => stock.setThreshold(tx, uuid(f, 'variant'), whole(f, 'quantity')));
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
  await ownerAction('/owner/orders', (tx) => ownerOrders.advance(tx, uuid(f, 'id'), oneOf(f, 'to', ['packed', 'handed_to_courier', 'delivered', 'failed'] as const)));
}
export async function decideRequest(f: FormData) {
  await ownerAction('/owner/orders', (tx) => ownerOrders.decide(tx, uuid(f, 'id'), f.get('decision') === 'approve'));
}
