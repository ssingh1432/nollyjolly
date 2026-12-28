import { beforeAll, describe, expect, it } from 'vitest';
import { allow } from '@/lib/rate-limit';
import { alternativesTo, categories, product, search, suggest } from '@/lib/catalog';
import { db } from '@/lib/db';
import { BadRequest, parseSearch, type SearchInput } from '@/lib/search-params';

beforeAll(() => { process.env.DATABASE_URL ??= 'postgres://postgres:postgres@127.0.0.1:5432/nollyjolly'; });

const query = (q: string, more: Partial<SearchInput> = {}) =>
  search({ q, category: null, filters: {}, sort: 'relevance', page: 1, pageSize: 48, ...more }, 'en');
const names = async (q: string, more?: Partial<SearchInput>) => (await query(q, more)).items.map((i) => i.name);

describe('search', () => {
  it.each([
    ['kurta', 'Printed Cotton Kurta'],
    ['कुर्ता', 'Printed Cotton Kurta'],
    ['जैकेट', 'Light Winter Jacket'],
    ['jyaket', 'Light Winter Jacket'],
    ['chhata', 'Folding Umbrella'],
    ['jaket', 'Light Winter Jacket'],
    ['umbrela', 'Folding Umbrella'],
    ['tshirt', 'Polo T-Shirt'],
    ['black charger', 'Sample none'],
  ])('%s', async (q, expected) => {
    const found = await names(q);
    if (expected === 'Sample none') expect(found).toEqual([]);
    else expect(found).toContain(expected);
  });

  it('does not return unrelated products', async () => {
    expect(await names('umbrella')).toEqual(['Folding Umbrella']);
    expect(await names('zzzzqqq')).toEqual([]);
  });

  it('never shows draft, discontinued or withdrawn products', async () => {
    const all = (await names('')).join('|');
    expect(all).not.toMatch(/Draft|Old Model|Recalled/);
    expect(await names('recalled')).toEqual([]);
  });

  it('combines category and colour filters', async () => {
    const found = await names('', { category: 'fashion', filters: { colour: ['Blue'] } });
    expect(found.sort()).toEqual(['Embroidered Kurta Set', 'Polo T-Shirt']);
  });

  it('sorts by public price and pages', async () => {
    const first = await query('', { sort: 'price_asc', pageSize: 5 });
    const prices = first.items.map((i) => Number(i.price));
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
    expect(first.hasNext).toBe(true);
  });

  it('suggests only published names', async () => {
    expect((await suggest('char', 'en')).map((s) => s.name)).not.toContain('Recalled Car Charger');
  });

  it('rejects unknown input', () => {
    for (const bad of ['f.cost=1', 'sort=price;drop', 'page_size=1000', `q=${'a'.repeat(81)}`, 'supplier=1'])
      expect(() => parseSearch(new URLSearchParams(bad), ['colour'])).toThrow(BadRequest);
  });
});

describe('product pages', () => {
  const state = async (handle: string) => (await product(handle, 'en'))?.availability;

  it('resolves by ID and reports each state', async () => {
    expect((await product('any-old-name-nj1001', 'en'))?.handle).toBe('cotton-round-neck-t-shirt-nj1001');
    expect(await state('x-nj1003')).toBe('out_of_stock');
    expect(await state('x-nj1101')).toBe('discontinued');
    expect(await state('x-nj1102')).toBe('unavailable');
    expect(await state('x-nj1103')).toBeUndefined();
  });

  it('offers at most eight in-stock alternatives, same category first', async () => {
    const found = await alternativesTo('NJ1003', 'en');
    expect(found.length).toBeGreaterThan(0);
    expect(found.length).toBeLessThanOrEqual(8);
    expect(found.every((p) => p.availability === 'in_stock')).toBe(true);
    expect(found[0]!.name).toMatch(/T-Shirt|Jacket/);
  });
});

describe('database rules', () => {
  it('blocks the public role from stock and writes', async () => {
    await expect(db()`select * from inventory_balances`).rejects.toThrow(/permission denied/);
    await expect(db()`delete from products`).rejects.toThrow(/permission denied/);
  });

  it('limits categories to three levels', async () => {
    const { default: postgres } = await import('postgres');
    const admin = postgres(process.env.DATABASE_URL!);
    await expect(admin.begin(async (tx) => {
      const [level2] = await tx`select id from categories where category_key = 'mens'`;
      const [level3] = await tx`insert into categories (category_key, parent_id) values ('t3', ${level2!.id}) returning id`;
      await tx`insert into categories (category_key, parent_id) values ('t4', ${level3!.id})`;
    })).rejects.toThrow(/three levels/);
    await admin.end();
  });

  it('lists categories in the chosen language', async () => {
    expect((await categories('ne')).map((c) => c.name)).toContain('महिला पहिरन');
  });

  it('rate limits', () => {
    expect([1, 2, 3].map(() => allow('t', 2, 1000, 0))).toEqual([true, true, false]);
  });
});
