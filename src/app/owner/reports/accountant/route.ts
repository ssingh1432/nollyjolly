import { accountantFile, months } from '@/lib/owner/accountant';
import { ownerRead } from '@/lib/owner/guard';

/** Owner only: ownerRead sends a signed-out visitor to the login page. */
export async function GET(request: Request) {
  const asked = new URL(request.url).searchParams.get('month') ?? '';
  const month = months().includes(asked) ? asked : months()[0]!;
  const file = await ownerRead((tx) => accountantFile(tx, month));
  return new Response(file, { headers: {
    'Content-Type': 'text/csv; charset=utf-8',
    'Content-Disposition': `attachment; filename="nollyjolly-${month}.csv"`,
    'Cache-Control': 'no-store',
  } });
}
