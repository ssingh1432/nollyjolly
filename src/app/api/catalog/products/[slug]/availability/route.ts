import { publicRoute } from '@/lib/api';
import { product } from '@/lib/catalog';

export const GET = async (request: Request, { params }: { params: Promise<{ slug: string }> }) => {
  const { slug } = await params;
  return publicRoute(request, async (_url, lang) => {
    const found = await product(slug, lang);
    return found && { id: found.id, availability: found.availability };
  });
};
