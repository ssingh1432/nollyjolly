import { randomUUID } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { categories } from '@/lib/catalog';
import { addCategory, allCategories, renameCategory, showCategory } from '@/lib/owner/categories';
import { asOwner, type Tx } from '@/lib/owner/db';

process.env.DATABASE_URL ??= 'postgres://postgres:postgres@127.0.0.1:5432/nollyjolly';
const run = <T>(work: (tx: Tx) => Promise<T>) => asOwner('business_owner', work);

describe('owner categories', () => {
  it('adds, renames and hides only empty categories', async () => {
    const name = `Bags ${randomUUID().slice(0, 8)}`;
    const id = await run((tx) => addCategory(tx, { en: name, ne: 'झोला' }, null));
    const child = await run((tx) => addCategory(tx, { en: 'School', ne: null }, id));
    await expect(run((tx) => addCategory(tx, { en: name.toLowerCase(), ne: null }, null))).rejects.toThrow('category_exists');
    expect((await categories('ne')).find((c) => c.id === id)?.name).toBe('झोला');

    await run((tx) => renameCategory(tx, id, { en: `${name} new`, ne: null }));
    expect((await categories('ne')).find((c) => c.id === id)?.name).toBe(`${name} new`);

    await expect(run((tx) => showCategory(tx, id, false))).rejects.toThrow('category_in_use');
    await run((tx) => showCategory(tx, child, false));
    await run((tx) => showCategory(tx, id, false));
    expect((await categories('en')).some((c) => c.id === id)).toBe(false);
    await expect(run((tx) => showCategory(tx, child, true))).rejects.toThrow('show_parent_first');

    const used = (await run(allCategories)).find((c) => c.products > 0)!;
    await expect(run((tx) => showCategory(tx, used.id, false))).rejects.toThrow('category_in_use');
  });
});
