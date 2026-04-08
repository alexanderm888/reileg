import Image from 'next/image';
import { getMemorialById } from '@/lib/data';
import { notFound } from 'next/navigation';
import { Calendar, MapPin, Feather } from 'lucide-react';
import { BackButton } from '@/components/layout/back-button';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"
import { AspectRatio } from '@/components/ui/aspect-ratio';


export default async function MemorialPage({ params }: { params: { id: string } }) {
  const memorial = await getMemorialById(params.id);

  if (!memorial) {
    notFound();
  }

  const lifeSpan = `${memorial.birthDate.split('-')[0]} - ${memorial.deathDate.split('-')[0]}`;

  return (
    <div className="bg-background text-foreground">
      <div className="container mx-auto px-4 py-8 md:py-12">
        <BackButton />
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 md:gap-12 mt-6">
          
          {/* Left Column (Image) */}
          <div className="lg:col-span-2">
            <div className="sticky top-24">
              <div className="aspect-w-1 aspect-h-1 w-full overflow-hidden rounded-lg shadow-lg">
                <Image
                  src={memorial.imageUrl}
                  alt={`Portrait of ${memorial.firstName} ${memorial.lastName}`}
                  fill
                  className="object-cover"
                />
              </div>
              <div className="mt-4 text-center">
                <h1 className="text-4xl font-bold font-headline">{memorial.firstName} {memorial.lastName}</h1>
                <p className="text-lg text-muted-foreground font-serif">{lifeSpan}</p>
              </div>
            </div>
          </div>

          {/* Right Column (Details) */}
          <div className="lg:col-span-3">
            <div className="space-y-8">

              {/* Epitaph */}
              <div className="border-l-4 border-primary pl-6 py-4 bg-muted/20 rounded-r-lg">
                <blockquote className="text-xl font-serif italic text-foreground">
                  &ldquo;{memorial.epitaph}&rdquo;
                </blockquote>
              </div>
              
              {/* Key Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-lg">
                <div className="flex items-center gap-3">
                  <Calendar className="h-6 w-6 text-accent" />
                  <span>{memorial.birthDate}</span>
                </div>
                <div className="flex items-center gap-3">
                   <Calendar className="h-6 w-6 text-accent" />
                  <span>{memorial.deathDate}</span>
                </div>
                <div className="flex items-center gap-3 col-span-full">
                  <MapPin className="h-6 w-6 text-accent" />
                  <span>{memorial.city}, Ireland</span>
                </div>
              </div>
              
              {/* Gallery */}
              {memorial.gallery && memorial.gallery.length > 0 && (
                <div>
                  <h2 className="text-3xl font-bold font-headline mb-4">Memory Gallery</h2>
                   <Carousel
                    opts={{
                      align: "start",
                      loop: true,
                    }}
                    className="w-full"
                  >
                    <CarouselContent>
                      {memorial.gallery.map((photo, index) => (
                        <CarouselItem key={index} className="md:basis-1/2 lg:basis-1/3">
                          <div className="p-1">
                             <AspectRatio ratio={1 / 1}>
                                <Image
                                  src={photo.imageUrl}
                                  alt={`Gallery image ${index + 1}`}
                                  fill
                                  className="rounded-md object-cover"
                                />
                              </AspectRatio>
                          </div>
                        </CarouselItem>
                      ))}
                    </CarouselContent>
                    <CarouselPrevious className="ml-12" />
                    <CarouselNext className="mr-12" />
                  </Carousel>
                </div>
              )}

              {/* Videos would go here */}

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
