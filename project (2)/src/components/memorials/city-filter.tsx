'use client';

import { useSearchParams, usePathname, useRouter } from 'next/navigation';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Globe } from 'lucide-react';

export function CityFilter({ cities, selectedCity }: { cities: string[], selectedCity: string }) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { replace } = useRouter();

  const handleCityChange = (city: string) => {
    const params = new URLSearchParams(searchParams);
    if (city && city !== 'all') {
      params.set('city', city);
    } else {
      params.delete('city');
    }
    replace(`${pathname}?${params.toString()}`);
  };

  return (
    <Select onValueChange={handleCityChange} defaultValue={selectedCity || 'all'}>
      <SelectTrigger className="w-full md:w-[180px]">
        <Globe className="mr-2 h-4 w-4 text-muted-foreground" />
        <SelectValue placeholder="Select a city" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">All Memorials</SelectItem>
        {cities.map((city) => (
          <SelectItem key={city} value={city}>
            {city}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
