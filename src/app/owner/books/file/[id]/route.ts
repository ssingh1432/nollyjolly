import { file } from '@/lib/owner/books';
import { ownerRead } from '@/lib/owner/guard';

/** Owner only. Book photos are never public and never cached. */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) return new Response(null, { status: 404 });
  const small = new URL(request.url).searchParams.has('small');
  const data = await ownerRead((tx) => file(tx, id, small));
  if (!data) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(data), { headers: { 'Content-Type': 'image/webp', 'Cache-Control': 'private, no-store' } });
}
