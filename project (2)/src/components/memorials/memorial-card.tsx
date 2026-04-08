import Link from 'next/link';
import Image from 'next/image';
import type { Memorial } from '@/lib/definitions';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from '@/components/ui/card';

export function MemorialCard({ memorial }: { memorial: Memorial }) {
  return (
    <Link href={`/memorial/${memorial.id}`}>
      <Card className="h-full flex flex-col group overflow-hidden transition-all hover:border-accent hover:shadow-lg hover:shadow-accent/10">
        <CardHeader className="p-0">
          <div className="aspect-w-3 aspect-h-2 overflow-hidden">
            <Image
              src={memorial.imageUrl}
              alt={`Memorial for ${memorial.firstName} ${memorial.lastName}`}
              width={600}
              height={400}
              data-ai-hint={memorial.imageHint}
              className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
            />
          </div>
        </CardHeader>
        <CardContent className="flex-1 p-4">
          <h3 className="font-headline text-xl font-bold text-foreground truncate">
            {memorial.firstName} {memorial.lastName}
          </h3>
        </CardContent>
        <CardFooter className="p-4 pt-0">
          <p className="text-sm text-muted-foreground">
            {memorial.birthDate.split('-')[0]} - {memorial.deathDate.split('-')[0]}
          </p>
        </CardFooter>
      </Card>
    </Link>
  );
}
