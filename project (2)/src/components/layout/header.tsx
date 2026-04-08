import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { CelticCross } from '@/components/icons';
import { Search } from '@/components/memorials/search';
import { CityFilter } from '@/components/memorials/city-filter';

type HeaderProps = {
  cities: string[];
  selectedCity: string;
}

export function Header({ cities, selectedCity }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-transparent backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-auto min-h-14 flex-col items-center justify-between gap-4 py-2 md:flex-row">
        <div className="flex items-center gap-4">
            <Link href="/" className="flex items-center gap-2">
                <CelticCross className="h-8 w-8 text-primary" />
                <span className="font-headline text-xl font-bold">Reilig Online</span>
            </Link>
        </div>
        <div className="flex w-full flex-col items-center gap-2 md:w-auto md:flex-row">
            <div className="w-full md:w-64">
              <Search placeholder="Имя, фамилия..." />
            </div>
            <div className="w-full md:w-auto">
              <CityFilter cities={cities} selectedCity={selectedCity} />
            </div>
            <Button asChild className="w-full md:w-auto">
                <Link href="/create">
                    <Plus className="h-4 w-4" />
                    <span className="hidden sm:inline">Create Memorial</span>
                </Link>
            </Button>
        </div>
      </div>
    </header>
  );
}
