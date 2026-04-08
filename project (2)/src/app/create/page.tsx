'use client';

import { CreateMemorialForm } from '@/components/memorials/create-memorial-form';
import { BackButton } from '@/components/layout/back-button';
import { getCities } from '@/lib/data';
import { useEffect, useState } from 'react';
import Loading from '@/app/loading';

export default function CreateMemorialPage() {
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
            Create a Memorial
          </h1>
          <p className="mt-3 text-lg text-muted-foreground font-serif">
            This form allows you to create a lasting digital tribute for a loved one.
          </p>
        </div>
        <CreateMemorialForm cities={cities} />
      </div>
    </div>
  );
}
