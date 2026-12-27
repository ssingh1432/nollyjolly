import { Message, panel, primary, type Search } from '@/components/owner';
import { ProductFields } from '@/components/product-fields';
import { requireOwner } from '@/lib/owner/guard';
import { words } from '@/lib/owner/words';
import { createProduct } from '../../actions';
import { SubmitButton } from '@/components/submit-button';

export default async function NewProductPage({ searchParams }: { searchParams: Search }) {
  await requireOwner();
  const tr = await words();
  return (
    <>
      <Message search={await searchParams} />
      <h1 className="text-xl font-semibold">{tr('New product')}</h1>
      <form action={createProduct} className={panel}>
        <ProductFields />
        <SubmitButton className={primary}>{tr('Save')}</SubmitButton>
      </form>
    </>
  );
}
