'use client';

import { AdminCreateMemorialForm } from '@/components/memorials/admin-create-memorial-form';
import { getCities } from '@/lib/data';
import { useEffect, useState } from 'react';
import Loading from '@/app/loading';
import { BackButton } from '@/components/layout/back-button';

export default function AdminCreateMemorialPage() {
  const [cities, setCities] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchCities() {
      const cityData = await getCities();
      setCities(cityData);
      setIsLoading(false);
    }
    fetchCities();
  }, []);

  if (isLoading) {
    return <Loading />;
  }

  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <div className="max-w-3xl mx-auto">
        <BackButton />
        <div className="text-center mb-8">
          <h1 className="font-headline text-4xl md:text-5xl font-bold tracking-tight text-foreground">
            Create New Memorial
          </h1>
          <p className="mt-3 text-lg text-muted-foreground font-serif">
            Fill out the form below to add a new memorial to the cemetery.
          </p>
        </div>
        <AdminCreateMemorialForm cities={cities} />
      </div>
    </div>
  );
}
