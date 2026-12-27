import 'server-only';
import { cookies, headers } from 'next/headers';
import { pickLang, STRINGS } from './i18n';

export async function requestLang() {
  const lang = pickLang((await cookies()).get('lang')?.value, (await headers()).get('accept-language'));
  return { lang, t: STRINGS[lang] };
}
