import { getMemorials, getCities } from '@/lib/data';
import { Header } from '@/components/layout/header';
import { CemeteryScene } from '@/components/memorials/cemetery-scene';
import { Suspense } from 'react';
import Loading from './loading';

type HomePageProps = {
  searchParams?: {
    query?: string;
    city?: string;
  };
};

export default async function Home({ searchParams }: HomePageProps) {
  const query = searchParams?.query || '';
  const city = searchParams?.city || '';
  
  const [memorials, cities] = await Promise.all([
    getMemorials(query, city),
    getCities()
  ]);

  return (
    <div className="flex h-full w-full flex-col">
      <Header cities={cities} selectedCity={city} />
      <main className="relative flex-1">
        <Suspense fallback={<Loading />}>
          <CemeteryScene memorials={memorials} />
        </Suspense>
      </main>
    </div>
  );
}
