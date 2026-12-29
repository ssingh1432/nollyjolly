import { cookies } from 'next/headers';
import { db } from '@/lib/db';
import { asOwner } from '@/lib/owner/db';
import { COOKIE } from '@/lib/owner/guard';
import { testLoginEnabled } from '@/lib/owner/session';
import * as staff from '@/lib/owner/staff';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) return new Response(null, { status: 404 });
  const small = new URL(request.url).searchParams.get('s') === 'thumb';
  const sql = db();
  const column = sql(small ? 'thumbnail' : 'full_image');
  const [shown] = await sql`select ${column} as file from product_media_files where media_id = ${id}`;
  let file = shown?.file as Buffer | undefined;
  let cache = 'public, max-age=3600';
  // Photos of unpublished products: signed-in owner only, never cached.
  if (!file && testLoginEnabled()) {
    const token = (await cookies()).get(COOKIE)?.value;
    const actor = token ? await staff.who(token) : null;
    if (actor) {
      file = await asOwner(actor, async (tx) =>
        (await tx`select ${tx(small ? 'thumbnail' : 'full_image')} as file from product_media_files where media_id = ${id}`)[0]?.file);
      cache = 'private, no-store';
    }
  }
  if (!file) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(file), { headers: { 'Content-Type': 'image/webp', 'Cache-Control': cache } });
}
