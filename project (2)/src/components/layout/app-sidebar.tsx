'use client';
import Link from 'next/link';
import { Home } from 'lucide-react';
import { Search } from '../memorials/search';
import { CityFilter } from '../memorials/city-filter';

export function AppSidebar({ cities, selectedCity }: { cities: string[], selectedCity: string }) {
  return (
    <div className="flex h-full flex-col gap-4 border-r bg-background p-4 pt-8">
      <Search placeholder="Имя, фамилия или дата..." />
      <nav className="flex-1 space-y-2">
         <Link href="/" className={`flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium ${!selectedCity ? 'bg-accent text-accent-foreground' : 'hover:bg-accent/50'}`}>
            <Home className="h-4 w-4" />
            <span>All Memorials</span>
        </Link>
        <CityFilter cities={cities} selectedCity={selectedCity} />
      </nav>
    </div>
  );
}
