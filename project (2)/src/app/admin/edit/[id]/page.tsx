import { getMemorialById, getCities } from '@/lib/data';
import { notFound } from 'next/navigation';
import { EditMemorialForm } from '@/components/memorials/edit-memorial-form';
import { BackButton } from '@/components/layout/back-button';


export default async function EditMemorialPage({ params }: { params: { id: string } }) {
  const id = params.id;
  const [memorial, cities] = await Promise.all([
    getMemorialById(id),
    getCities()
  ]);

  if (!memorial) {
    notFound();
  }

  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <div className="max-w-3xl mx-auto">
        <BackButton />
        <div className="text-center mb-8">
            <h1 className="font-headline text-4xl md:text-5xl font-bold tracking-tight text-foreground">
                Edit Memorial
            </h1>
            <p className="mt-3 text-lg text-muted-foreground font-serif">
                Editing the record for {memorial.firstName} {memorial.lastName}.
            </p>
        </div>
        <EditMemorialForm memorial={memorial} cities={cities} />
      </div>
    </div>
  );
}
