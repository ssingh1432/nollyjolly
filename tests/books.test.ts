import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { accountantFile, months } from '@/lib/owner/accountant';
import * as books from '@/lib/owner/books';
import { asOwner } from '@/lib/owner/db';

describe('owner books', () => {
  it('records a cost with a photo, adds it to the accountant file and drops it when removed', async () => {
    const month = months()[0]!;
    const photo = await sharp({ create: { width: 600, height: 900, channels: 3, background: '#fff' } }).jpeg().toBuffer();
    await asOwner('developer', async (tx) => {
      await books.addEntry(tx, 'developer', { kind: 'courier', date: `${month}-01`, party: 'Test Courier Books', reference: 'C-1', amount: '250' });
      const row = (await books.bookRows(tx, 'costs', 1)).find((r) => r.title === 'Test Courier Books')!;
      await books.addFile(tx, 'developer', row.id, photo);
      const withPhoto = (await books.bookRows(tx, 'costs', 1)).find((r) => r.id === row.id)!;
      expect(withPhoto.files).toHaveLength(1);
      expect(await books.file(tx, withPhoto.files[0]!, true)).toBeTruthy();
      expect(await accountantFile(tx, month)).toContain('Test Courier Books');
      await books.removeEntry(tx, row.id);
      expect(await accountantFile(tx, month)).not.toContain('Test Courier Books');
    });
  });
  it('lets the owner role read bills but never write or delete them', async () => {
    for (const run of [
      (tx: Parameters<Parameters<typeof asOwner>[1]>[0]) => tx`delete from sales_bills`,
      (tx: Parameters<Parameters<typeof asOwner>[1]>[0]) => tx`update sales_bills set total = 0`,
      (tx: Parameters<Parameters<typeof asOwner>[1]>[0]) => tx`delete from book_entries`,
    ]) await expect(asOwner('developer', run)).rejects.toThrow(/permission denied/);
  });
  it('refuses impossible dates', () => {
    expect(books.validDay('2027-02-29')).toBe(false);
    expect(books.validDay('2027-01-31')).toBe(true);
  });
});
