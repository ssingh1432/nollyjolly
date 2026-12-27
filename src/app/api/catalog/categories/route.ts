import { publicRoute } from '@/lib/api';
import { categories } from '@/lib/catalog';

export const GET = (request: Request) =>
  publicRoute(request, async (_url, lang) => ({ items: await categories(lang), language: lang }));
