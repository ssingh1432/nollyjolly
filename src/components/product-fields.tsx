import { Choice, Field } from './owner';
import { categories } from '@/lib/catalog';
import { requestLang } from '@/lib/request-lang';
import { words } from '@/lib/owner/words';

export async function ProductFields({ values = {} }: { values?: Record<string, string | null> }) {
  const { lang } = await requestLang();
  const [tr, tree] = await Promise.all([words(), categories(lang)]);
  const v = (key: string) => values[key] ?? '';
  return (
    <>
      <Field label={tr('Name (English)')} name="en" required maxLength={120} defaultValue={v('en')} />
      <Field label={tr('Name (Nepali)')} name="ne" maxLength={120} defaultValue={v('ne')} />
      <Field label={tr('Name (Hindi)')} name="hi" maxLength={120} defaultValue={v('hi')} />
      <Choice label={tr('Category')} name="category" value={v('category')} options={tree.map((c) => [c.id, c.name])} />
      <Field label={tr('Type')} name="type" maxLength={60} defaultValue={v('type')} />
      <Field label={tr('Colour')} name="colour" maxLength={40} defaultValue={v('colour')} />
      <Field label={tr('Short description (English)')} name="summary" maxLength={500} defaultValue={v('summary')} />
    </>
  );
}
