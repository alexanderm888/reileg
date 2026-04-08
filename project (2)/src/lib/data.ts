'use server';

import { collection, getDocs, doc, getDoc, query as firestoreQuery, where, orderBy, Timestamp } from 'firebase/firestore';
import { db } from './firebase';
import type { Memorial } from './definitions';
import { unstable_noStore as noStore } from 'next/cache';

const irishCities = [
  'Athlone', 'Balbriggan', 'Bray', 'Carlow', 'Carrigaline', 'Celbridge', 'Clonmel', 'Cork', 'Drogheda', 'Dublin', 'Dundalk', 'Ennis', 'Galway', 'Greystones', 'Kilkenny', 'Letterkenny', 'Limerick', 'Mullingar', 'Naas', 'Navan', 'Newbridge', 'Portlaoise', 'Sligo', 'Swords', 'Tralee', 'Tullamore', 'Waterford', 'Wexford'
].sort();


function fromFirestore(doc: any): Memorial {
  const data = doc.data();
  return {
    id: doc.id,
    firstName: data.firstName || '',
    lastName: data.lastName || '',
    birthDate: data.birthDate || '',
    deathDate: data.deathDate || '',
    city: data.city || '',
    epitaph: data.epitaph || '',
    imageUrl: data.imageUrl || 'https://placehold.co/600x400?text=No+Image',
    imagePath: data.imagePath || '',
    gallery: data.gallery || [],
    videos: data.videos || [],
  };
}


export async function getMemorials(query?: string, city?: string): Promise<Memorial[]> {
  noStore();
  if (!db) {
    console.error("Firebase is not configured.");
    return [];
  }
  try {
    const memorialsCol = collection(db, 'memorials');
    
    let q;
    if (city) {
        q = firestoreQuery(memorialsCol, where('city', '==', city), orderBy('lastName', 'asc'));
    } else {
        q = firestoreQuery(memorialsCol, orderBy('createdAt', 'desc'));
    }

    const querySnapshot = await getDocs(q);
    
    let memorials = querySnapshot.docs.map(fromFirestore);

    if (query) {
      const lowercasedQuery = query.toLowerCase();
      memorials = memorials.filter(m => 
        m.firstName.toLowerCase().includes(lowercasedQuery) ||
        m.lastName.toLowerCase().includes(lowercasedQuery) ||
        `${m.firstName.toLowerCase()} ${m.lastName.toLowerCase()}`.includes(lowercasedQuery)
      );
    }
    
    return memorials;
  } catch (error) {
    console.error("Error fetching memorials:", error);
    return [];
  }
}

export async function getMemorialById(id: string): Promise<Memorial | undefined> {
  noStore();
  if (!db) {
    console.error("Firebase is not configured.");
    return undefined;
  }
  try {
    const docRef = doc(db, 'memorials', id);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      return fromFirestore(docSnap);
    } else {
      return undefined;
    }
  } catch (error) {
    console.error("Error fetching memorial by ID:", error);
    return undefined;
  }
}

export async function getCities(): Promise<string[]> {
    noStore();
    if (!db) {
        return irishCities; // fallback to static list
    }
    try {
        const querySnapshot = await getDocs(collection(db, "memorials"));
        const cities = new Set(querySnapshot.docs.map(doc => doc.data().city));
        // Combine with static list to ensure all cities are available even if no memorial exists for them
        const dynamicCities = Array.from(cities) as string[];
        const allCities = new Set([...irishCities, ...dynamicCities]);
        return Array.from(allCities).sort();
    } catch (error) {
        console.error("Could not fetch dynamic cities, returning static list.", error);
        return irishCities;
    }
}
