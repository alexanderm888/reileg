
export type GalleryImage = {
  imageUrl: string;
  imagePath: string;
};

export type Memorial = {
  id: string;
  firstName: string;
  lastName: string;
  birthDate: string; // YYYY-MM-DD
  deathDate: string; // YYYY-MM-DD
  city: string;
  epitaph: string;
  imageUrl: string; // Main profile image
  imagePath: string; // Path for the main profile image in storage
  imageHint?: string;
  gallery: GalleryImage[];
  videos: string[]; // URLs to videos in storage
};
