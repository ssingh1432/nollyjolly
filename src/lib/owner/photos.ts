import 'server-only';
import { randomUUID } from 'node:crypto';
import sharp from 'sharp';
import { MAX_PHOTO_BYTES, MAX_PHOTOS } from '../photo-limits';
import { Refused, type Tx } from './db';

/**
 * The content decides the type, never the file name. Every photo is decoded and written again,
 * which drops location and camera data and anything hidden in the file.
 */
export async function process(input: Buffer, max = 1200) {
  if (!input.length || input.length > MAX_PHOTO_BYTES) throw new Refused('photo_too_big');
  try {
    const open = () => sharp(input, { limitInputPixels: 40_000_000, failOn: 'error' });
    const { format, width = 0, height = 0 } = await open().metadata();
    if (!['jpeg', 'png', 'webp'].includes(format ?? '') || Math.min(width, height) < 200) throw new Refused('bad_photo');
    const resize = (size: number) => open().rotate()
      .resize(size, size, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 80 }).toBuffer();
    return { full: await resize(max), thumbnail: await resize(480) };
  } catch (error) {
    throw error instanceof Refused ? error : new Refused('bad_photo');
  }
}

async function productId(tx: Tx, code: string) {
  const [p] = await tx`select id from products where product_code = ${code} for update`;
  if (!p) throw new Refused('missing');
  return p.id as string;
}

export async function addPhoto(tx: Tx, code: string, input: Buffer, alt: string) {
  const product = await productId(tx, code);
  const [n] = await tx`select count(*)::int as n, coalesce(max(sort_order), 0) + 1 as next
    from product_media where product_id = ${product}`;
  if (n!.n >= MAX_PHOTOS) throw new Refused('too_many_photos');
  const files = await process(input);
  const id = randomUUID();
  await tx`insert into product_media (id, product_id, object_key, media_type, alt_text, sort_order, publication_state)
    values (${id}, ${product}, ${id}, 'image', ${alt}, ${n!.next}, 'published')`;
  await tx`insert into product_media_files (media_id, full_image, thumbnail)
    values (${id}, ${files.full}, ${files.thumbnail})`;
}

export async function makeFirst(tx: Tx, code: string, id: string) {
  const product = await productId(tx, code);
  await tx`update product_media set sort_order =
      (select min(sort_order) - 1 from product_media where product_id = ${product})
    where id = ${id} and product_id = ${product}`;
}

export async function removePhoto(tx: Tx, code: string, id: string) {
  const product = await productId(tx, code);
  await tx`delete from product_media where id = ${id} and product_id = ${product}`;
}

export const listPhotos = (tx: Tx, code: string) => tx<{ id: string; alt: string }[]>`
  select m.id, m.alt_text as alt from product_media m join products p on p.id = m.product_id
  where p.product_code = ${code} order by m.sort_order`;
