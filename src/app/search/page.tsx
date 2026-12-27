import { Listing, type Query } from '@/components/listing';

export default async function SearchPage({ searchParams }: { searchParams: Promise<Query> }) {
  return <Listing path="/search" query={await searchParams} />;
}
