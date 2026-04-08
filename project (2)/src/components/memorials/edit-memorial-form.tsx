'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useActionState } from 'react';
import Image from 'next/image';
import { updateMemorial } from '@/lib/actions';
import type { Memorial } from '@/lib/definitions';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Save, X } from 'lucide-react';

const FILE_SIZE_LIMIT = 10 * 1024 * 1024; // 10MB
const FILE_SIZE_LIMIT_MB = '10MB';

const formSchema = z.object({
  id: z.string(),
  firstName: z.string().min(2, { message: 'First name must be at least 2 characters.' }),
  lastName: z.string().min(2, { message: 'Last name must be at least 2 characters.' }),
  birthDate: z.string().refine((val) => val && !isNaN(Date.parse(val)), { message: 'Invalid date format.' }),
  deathDate: z.string().refine((val) => val && !isNaN(Date.parse(val)), { message: 'Invalid date format.' }),
  city: z.string().min(1, { message: 'City is required.' }),
  epitaph: z.string().min(10, { message: 'Epitaph must be at least 10 characters.' }),
  profilePhoto: z.any().optional(),
  galleryPhotos: z.array(z.instanceof(File)).optional(),
  galleryToDelete: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

export function EditMemorialForm({ memorial, cities }: { memorial: Memorial; cities: string[] }) {
  const [state, dispatch] = useActionState(updateMemorial, { message: null, errors: {} });
  const [galleryImages, setGalleryImages] = useState(memorial.gallery);
  const [imagesToDelete, setImagesToDelete] = useState<string[]>([]);
  
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      id: memorial.id,
      firstName: memorial.firstName,
      lastName: memorial.lastName,
      birthDate: memorial.birthDate,
      deathDate: memorial.deathDate,
      city: memorial.city,
      epitaph: memorial.epitaph,
      galleryPhotos: undefined,
    },
    mode: 'onChange'
  });
  
  const handleRemoveGalleryImage = (imagePath: string) => {
    setGalleryImages(galleryImages.filter(img => img.imagePath !== imagePath));
    const newPathsToDelete = [...imagesToDelete, imagePath];
    setImagesToDelete(newPathsToDelete);
    form.setValue('galleryToDelete', newPathsToDelete.join(','));
  };

  return (
    <Form {...form}>
      <form action={dispatch} className="space-y-8">
        <input type="hidden" name="redirectTo" value="/admin" />
        <FormField
            control={form.control}
            name="id"
            render={({ field }) => <Input type="hidden" {...field} />}
        />
        <FormField
            control={form.control}
            name="galleryToDelete"
            render={({ field }) => <Input type="hidden" {...field} />}
        />

        <Card>
          <CardHeader><CardTitle className="font-headline">Deceased Information</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField control={form.control} name="firstName" render={({ field }) => (
                <FormItem>
                  <FormLabel>First Name</FormLabel>
                  <FormControl><Input {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="lastName" render={({ field }) => (
                <FormItem>
                  <FormLabel>Last Name</FormLabel>
                  <FormControl><Input {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField control={form.control} name="birthDate" render={({ field }) => (
                <FormItem>
                  <FormLabel>Date of Birth</FormLabel>
                  <FormControl><Input type="date" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="deathDate" render={({ field }) => (
                <FormItem>
                  <FormLabel>Date of Death</FormLabel>
                  <FormControl><Input type="date" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </div>
             <FormField control={form.control} name="city" render={({ field }) => (
                <FormItem>
                  <FormLabel>City</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                    <SelectContent>{cities.map((city) => <SelectItem key={city} value={city}>{city}</SelectItem>)}</SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
          </CardContent>
        </Card>

        <Card>
            <CardHeader><CardTitle className="font-headline">Media Files</CardTitle></CardHeader>
            <CardContent className="space-y-6">
                <FormField control={form.control} name="profilePhoto" render={({ field }) => (
                    <FormItem>
                    <FormLabel>Profile Photo (Headstone)</FormLabel>
                    <div className='flex items-center gap-4'>
                        <Image src={memorial.imageUrl} alt="Current profile photo" width={80} height={80} className="rounded-full object-cover aspect-square" />
                        <FormControl>
                            <Input 
                                type="file" 
                                accept="image/*" 
                                name={field.name} 
                                ref={field.ref} 
                                onBlur={field.onBlur} 
                                onChange={(e) => field.onChange(e.target.files ? e.target.files[0] : null)} />
                        </FormControl>
                    </div>
                    <FormDescription>Upload a new photo to replace the current one.</FormDescription>
                    <FormMessage />
                    </FormItem>
                )} />

                <div className="space-y-2">
                  <FormLabel>Memory Photos</FormLabel>
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
                    {galleryImages.map((image, index) => (
                      <div key={index} className="relative group">
                        <Image src={image.imageUrl} alt={`Gallery image ${index+1}`} width={100} height={100} className="rounded-md object-cover aspect-square" />
                        <Button type="button" size="icon" variant="destructive" className="absolute top-1 right-1 h-6 w-6 opacity-0 group-hover:opacity-100" onClick={() => handleRemoveGalleryImage(image.imagePath)}>
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>

                <FormField control={form.control} name="galleryPhotos" render={({ field }) => (
                    <FormItem>
                    <FormLabel>Add New Memory Photos</FormLabel>
                    <FormControl>
                        <Input 
                            type="file" 
                            accept="image/*" 
                            multiple 
                            name={field.name}
                            onBlur={field.onBlur}
                            ref={field.ref}
                            onChange={(e) => field.onChange(e.target.files ? Array.from(e.target.files) : [])}
                        />
                    </FormControl>
                    <FormDescription>Upload one or more new photos to add to the gallery.</FormDescription>
                    <FormMessage />
                    </FormItem>
                )} />
            </CardContent>
        </Card>


        <Card>
          <CardHeader><CardTitle className="font-headline">Epitaph</CardTitle></CardHeader>
          <CardContent>
            <FormField control={form.control} name="epitaph" render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Textarea className="min-h-[100px] font-serif text-base" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
            )} />
          </CardContent>
        </Card>
        
        <div className="flex justify-end">
            <Button type="submit" size="lg">
              <Save className="mr-2 h-4 w-4"/>
              Save Changes
            </Button>
        </div>
        {state?.message && !state.errors && <p className="text-sm text-muted-foreground">{state.message}</p>}
        {state?.errors && (
             <div className="text-sm font-medium text-destructive">
                <p>{state.message}</p>
                 <ul>
                    {Object.values(state.errors).flat().map((error, i) => <li key={i}>{error}</li>)}
                 </ul>
             </div>
        )}
      </form>
    </Form>
  );
}
