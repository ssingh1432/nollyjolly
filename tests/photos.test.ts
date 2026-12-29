import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { db } from '@/lib/db';
import { asOwner } from '@/lib/owner/db';
import { addPhoto, listPhotos, process, removePhoto } from '@/lib/owner/photos';

const image = (size = 600) => sharp({ create: { width: size, height: size, channels: 3, background: '#845' } });
const jpeg = () => image().jpeg().withExif({ IFD0: { Copyright: 'secret-place' } }).toBuffer();

describe('product photo files', () => {
  it('are written again as smaller WebP without metadata', async () => {
    const source = await jpeg();
    expect((await sharp(source).metadata()).exif).toBeDefined();
    const out = await process(source);
    const meta = await sharp(out.full).metadata();
    expect([meta.format, meta.exif]).toEqual(['webp', undefined]);
    expect((await sharp(out.thumbnail).metadata()).width).toBe(480);
  });
  it('refuse other content, tiny pictures and large files', async () => {
    for (const bad of [Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="900" height="900"/>'),
      Buffer.from('<?php echo 1;'), await image(50).png().toBuffer(), await image().gif().toBuffer()]) {
      await expect(process(bad)).rejects.toThrow('bad_photo');
    }
    await expect(process(Buffer.alloc(8 * 1024 * 1024 + 1))).rejects.toThrow('photo_too_big');
  });
});

describe('product photo access', () => {
  it('shows the public only photos of visible products', async () => {
    const source = await jpeg();
    const [shown] = await db()`select product_code as code from products where publication_state = 'published' limit 1`;
    const id = await asOwner('developer', async (tx) => {
      await addPhoto(tx, shown!.code, source, 'Test photo');
      return (await listPhotos(tx, shown!.code)).at(-1)!.id;
    });
    const visible = () => db()`select 1 from product_media_files where media_id = ${id}`;
    expect(await visible()).toHaveLength(1);
    await expect(db()`delete from product_media where id = ${id}`).rejects.toThrow(/permission denied/);
    await asOwner('developer', (tx) => removePhoto(tx, shown!.code, id));
    expect(await visible()).toHaveLength(0);

    const draft = await asOwner('developer', async (tx) => {
      const [p] = await tx`insert into products (product_code, primary_category_id)
        select 'NJ9999', primary_category_id from products limit 1 returning id`;
      await addPhoto(tx, 'NJ9999', source, 'Draft photo');
      const [m] = await tx`select id from product_media where product_id = ${p!.id}`;
      return m!.id as string;
    });
    expect(await db()`select 1 from product_media_files where media_id = ${draft}`).toHaveLength(0);
  });
});
