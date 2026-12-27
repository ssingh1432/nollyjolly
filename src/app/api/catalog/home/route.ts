import { publicRoute } from '@/lib/api';
import { home } from '@/lib/catalog';

export const GET = (request: Request) => publicRoute(request, (_url, lang) => home(lang));
