'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useActionState } from 'react';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { createMemorial } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';
import { Save } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';

const FILE_SIZE_LIMIT = 10 * 1024 * 1024; // 10MB
const FILE_SIZE_LIMIT_MB = '10MB';

const formSchema = z.object({
  firstName: z.string().min(2, { message: 'First name must be at least 2 characters.' }),
  lastName: z.string().min(2, { message: 'Last name must be at least 2 characters.' }),
  birthDate: z.string().refine((val) => val && !isNaN(Date.parse(val)), { message: 'Invalid date format.' }),
  deathDate: z.string().refine((val) => val && !isNaN(Date.parse(val)), { message: 'Invalid date format.' }),
  city: z.string().min(1, { message: 'City is required.' }),
  epitaph: z.string().min(10, { message: 'Epitaph must be at least 10 characters.' }),
  profilePhoto: z.any()
    .refine((file) => file, 'Profile photo is required.')
    .refine((file) => file?.size <= FILE_SIZE_LIMIT, `Maximum file size is ${FILE_SIZE_LIMIT_MB}.`)
    .refine(
      (file) => file?.type.startsWith("image/"),
      "Only image files are allowed."
    ),
  galleryPhotos: z.array(z.instanceof(File))
    .optional()
    .refine(
        (files) => {
            if (!files || files.length === 0) return true;
            return files.every((file: File) => file.size <= FILE_SIZE_LIMIT);
        },
        `Max file size for each photo is ${FILE_SIZE_LIMIT_MB}.`
    )
    .refine(
        (files) => {
            if (!files || files.length === 0) return true;
            return files.every((file: File) => file.type.startsWith("image/"));
        },
        "Only image files are allowed."
    ),
});

type FormValues = z.infer<typeof formSchema>;

export function AdminCreateMemorialForm({ cities }: { cities: string[] }) {
  const [state, dispatch] = useActionState(createMemorial, { message: null, errors: {} });
  
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      birthDate: '',
      deathDate: '',
      city: '',
      epitaph: '',
      profilePhoto: undefined,
      galleryPhotos: undefined,
    },
    mode: 'onChange'
  });
  
  return (
    <Form {...form}>
      <form action={dispatch} className="space-y-8">
        <input type="hidden" name="redirectTo" value="/admin" />
        <Card>
          <CardHeader>
            <CardTitle className="font-headline">Deceased Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="firstName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>First Name</FormLabel>
                    <FormControl><Input placeholder="Seán" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="lastName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Last Name</FormLabel>
                    <FormControl><Input placeholder="O'Brien" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="birthDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Date of Birth</FormLabel>
                    <FormControl><Input type="date" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="deathDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Date of Death</FormLabel>
                    <FormControl><Input type="date" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
             <FormField
                control={form.control}
                name="city"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>City</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value} name={field.name}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a city" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {cities.map((city) => (
                          <SelectItem key={city} value={city}>{city}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                     <FormDescription>The city where the memorial is located.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
          </CardContent>
        </Card>

        <Card>
            <CardHeader>
                <CardTitle className="font-headline">Media Files</CardTitle>
                <FormDescription>Upload a photo for the headstone, as well as photos for the memory gallery.</FormDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <FormField
                    control={form.control}
                    name="profilePhoto"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Profile Photo (for headstone)</FormLabel>
                        <FormControl>
                            <Input 
                                type="file" 
                                accept="image/*"
                                name={field.name}
                                onBlur={field.onBlur}
                                ref={field.ref}
                                onChange={(e) => {
                                    field.onChange(e.target.files ? e.target.files[0] : null);
                                }} 
                            />
                        </FormControl>
                        <FormDescription>This photo will be displayed on the headstone in the 3D scene.</FormDescription>
                        <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="galleryPhotos"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Memory Photos</FormLabel>
                        <FormControl>
                            <Input 
                                type="file" 
                                accept="image/*" 
                                multiple 
                                name={field.name}
                                onBlur={field.onBlur}
                                ref={field.ref}
                                onChange={(e) => {
                                  field.onChange(e.target.files ? Array.from(e.target.files) : []);
                                }}
                            />
                        </FormControl>
                        <FormDescription>You can upload multiple photos for the gallery.</FormDescription>
                        <FormMessage />
                        </FormItem>
                    )}
                />
            </CardContent>
        </Card>


        <Card>
          <CardHeader>
            <CardTitle className="font-headline">Epitaph</CardTitle>
            <FormDescription>Write a heartfelt epitaph.</FormDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <FormField
              control={form.control}
              name="epitaph"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Epitaph</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Their memory is a treasure..."
                      className="min-h-[100px] font-serif text-base"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>
        
        <div className="flex justify-end">
            <Button type="submit" size="lg">
              Create Memorial
              <Save className="ml-2 h-4 w-4"/>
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
