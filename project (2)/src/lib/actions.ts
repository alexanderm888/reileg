'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { db, storage } from './firebase';
import { addDoc, collection, doc, updateDoc, deleteDoc, getDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import type { Memorial } from './definitions';

const MemorialSchema = z.object({
  id: z.string().optional(),
  firstName: z.string().min(2, { message: 'First name must be at least 2 characters.' }),
  lastName: z.string().min(2, { message: 'Last name must be at least 2 characters.' }),
  birthDate: z.string().refine((val) => val && !isNaN(Date.parse(val)), { message: 'Invalid date format.' }),
  deathDate: z.string().refine((val) => val && !isNaN(Date.parse(val)), { message: 'Invalid date format.' }),
  city: z.string().min(1, { message: 'City is required.' }),
  epitaph: z.string().min(10, { message: 'Epitaph must be at least 10 characters.' }),
  redirectTo: z.string().optional(),
});

export type State = {
  errors?: z.ZodError<any>['flatten']['fieldErrors'];
  message?: string | null;
};

export async function createMemorial(prevState: State, formData: FormData): Promise<State> {
  const validatedFields = MemorialSchema.safeParse(Object.fromEntries(formData.entries()));

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: 'Missing or invalid fields. Failed to create memorial.',
    };
  }

  const { redirectTo, ...data } = validatedFields.data;
  const profilePhoto = formData.get('profilePhoto');
  const galleryPhotos = formData.getAll('galleryPhotos');

  try {
    if (!db || !storage) {
      throw new Error('Database Error: Firebase is not configured.');
    }

    let profilePhotoDownloadURL = 'https://placehold.co/600x400?text=No+Image';
    let profilePhotoPath = '';
    
    if (profilePhoto instanceof File && profilePhoto.size > 0) {
      const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1E9)}`;
      profilePhotoPath = `memorials/profile/${uniqueSuffix}-${profilePhoto.name.replace(/\s/g, '_')}`;
      const profilePhotoStorageRef = ref(storage, profilePhotoPath);
      await uploadBytes(profilePhotoStorageRef, profilePhoto);
      profilePhotoDownloadURL = await getDownloadURL(profilePhotoStorageRef);
    }

    const galleryUploads = await Promise.all(
        galleryPhotos
            .filter(file => file instanceof File && file.size > 0)
            .map(async (file) => {
                const f = file as File;
                const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1E9)}`;
                const filePath = `memorials/gallery/${uniqueSuffix}-${f.name.replace(/\s/g, '_')}`;
                const storageRef = ref(storage, filePath);
                await uploadBytes(storageRef, f);
                const downloadURL = await getDownloadURL(storageRef);
                return { imageUrl: downloadURL, imagePath: filePath };
            })
    );
    
    await addDoc(collection(db, 'memorials'), {
      ...data,
      imageUrl: profilePhotoDownloadURL,
      imagePath: profilePhotoPath,
      gallery: galleryUploads,
      videos: [], // Placeholder for video functionality
      createdAt: new Date(),
    });

  } catch (e: any) {
    return { message: e.message };
  }

  const path = redirectTo || '/';
  revalidatePath(path);
  if (path !== '/') {
    revalidatePath('/');
  }

  const url = new URL(path, 'http://localhost'); // a base is required
  url.searchParams.set('refresh', Date.now().toString());
  redirect(url.pathname + url.search);
}


export async function updateMemorial(prevState: State, formData: FormData): Promise<State> {
  const id = formData.get('id') as string;
  if (!id) return { message: 'Memorial ID is missing.' };

  const validatedFields = MemorialSchema.safeParse(Object.fromEntries(formData.entries()));

  if (!validatedFields.success) {
      return {
          errors: validatedFields.error.flatten().fieldErrors,
          message: 'Missing or invalid fields. Failed to update memorial.',
      };
  }
  
  const { redirectTo, ...data } = validatedFields.data;

  try {
    if (!db || !storage) {
        throw new Error('Database Error: Firebase is not configured.');
    }
    
    const docRef = doc(db, 'memorials', id);
    const updateData: any = { ...data };

    const newProfilePhoto = formData.get('profilePhoto');
    if (newProfilePhoto instanceof File && newProfilePhoto.size > 0) {
        const oldImagePath = (await getDoc(docRef)).data()?.imagePath;
        if (oldImagePath) {
            await deleteObject(ref(storage, oldImagePath)).catch(e => console.error("Failed to delete old profile photo:", e));
        }
        
        const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1E9)}`;
        const filePath = `memorials/profile/${uniqueSuffix}-${newProfilePhoto.name.replace(/\s/g, '_')}`;
        const storageRef = ref(storage, filePath);
        await uploadBytes(storageRef, newProfilePhoto);
        const downloadURL = await getDownloadURL(storageRef);

        updateData.imageUrl = downloadURL;
        updateData.imagePath = filePath;
    }

    const imagesToDelete = (formData.get('galleryToDelete') as string || '').split(',').filter(Boolean);
    if (imagesToDelete.length > 0) {
        const currentDoc = (await getDoc(docRef)).data();
        let currentGallery = currentDoc?.gallery || [];
        
        await Promise.all(
            imagesToDelete.map(path => deleteObject(ref(storage, path)).catch(e => console.error("Failed to delete gallery image:", e)))
        );
        
        updateData.gallery = currentGallery.filter((img: { imagePath: string }) => !imagesToDelete.includes(img.imagePath));
    }

    const newGalleryPhotos = formData.getAll('galleryPhotos');
    if (newGalleryPhotos.some(file => file instanceof File && file.size > 0)) {
        const currentGallery = updateData.gallery || (await getDoc(docRef)).data()?.gallery || [];
        
        const galleryUploads = await Promise.all(
            newGalleryPhotos
                .filter(file => file instanceof File && file.size > 0)
                .map(async (file) => {
                    const f = file as File;
                    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1E9)}`;
                    const filePath = `memorials/gallery/${uniqueSuffix}-${f.name.replace(/\s/g, '_')}`;
                    const storageRef = ref(storage, filePath);
                    await uploadBytes(storageRef, f);
                    const downloadURL = await getDownloadURL(storageRef);
                    return { imageUrl: downloadURL, imagePath: filePath };
                })
        );

        updateData.gallery = [...currentGallery, ...galleryUploads];
    }

    await updateDoc(docRef, updateData);

  } catch (e: any) {
      return { message: e.message };
  }

  const path = redirectTo || `/admin`;
  revalidatePath(path);
  revalidatePath(`/memorial/${id}`);
  revalidatePath('/');
  revalidatePath('/admin');
  
  const url = new URL(path, 'http://localhost'); // a base is required
  url.searchParams.set('refresh', Date.now().toString());
  redirect(url.pathname + url.search);
}


export async function deleteMemorial(id: string, imagePath: string, gallery: { imagePath: string }[]): Promise<{ message: string} | void> {
    'use server';
    if (!db || !storage) {
        return { message: 'Database Error: Firebase is not configured.' };
    }

    if (!id) return { message: 'Memorial ID is missing.' };
    
    try {
        if (imagePath) {
            await deleteObject(ref(storage, imagePath)).catch(e => console.error("Failed to delete profile image", e));
        }
        if (gallery && gallery.length > 0) {
            await Promise.all(gallery.map(img => deleteObject(ref(storage, img.imagePath)).catch(e => console.error("Failed to delete gallery image", e))));
        }

        await deleteDoc(doc(db, "memorials", id));

    } catch (e: any) {
        return { message: e.message };
    }
    
    revalidatePath('/admin');
    revalidatePath('/');
}
