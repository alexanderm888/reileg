'use client';

import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Filter } from "lucide-react";
import { Search } from "./search";
import { CityFilter } from "./city-filter";

type MobileSearchProps = {
    cities: string[];
    selectedCity: string;
}

export function MobileSearch({ cities, selectedCity }: MobileSearchProps) {
    return (
        <Sheet>
            <SheetTrigger asChild>
                <Button variant="outline" className="w-full justify-start text-muted-foreground">
                    <Filter className="mr-2 h-4 w-4" />
                    <span>Search by name and city...</span>
                </Button>
            </SheetTrigger>
            <SheetContent side="top" className="h-auto rounded-b-lg p-4">
                <div className="flex flex-col gap-4">
                    <p className="text-lg font-semibold font-headline">Search and Filters</p>
                    <Search placeholder="Name, surname, date, epitaph..." />
                    <CityFilter cities={cities} selectedCity={selectedCity} />
                </div>
            </SheetContent>
        </Sheet>
    );
}
