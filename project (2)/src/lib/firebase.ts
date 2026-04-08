import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { getStorage, type Storage } from 'firebase/storage';
import { firebaseConfig } from './firebase-config';

let app: FirebaseApp;
let auth: Auth;
let db: Firestore;
let storage: Storage;

// This check prevents the app from crashing if the Firebase config is missing.
if (!firebaseConfig.projectId) {
  console.warn(
    'Firebase is not configured. Please ensure your Firebase environment variables are set in the .env file. Firebase services will be disabled.'
  );
  // Assign null to satisfy TypeScript when config is missing, but this will cause runtime errors if used.
  app = null!;
  auth = null!;
  db = null!;
  storage = null!;
} else {
  // Initialize Firebase app singleton
  if (!getApps().length) {
    app = initializeApp(firebaseConfig as any);
  } else {
    app = getApp();
  }

  auth = getAuth(app);
  db = getFirestore(app);
  
  // Explicitly set the storage bucket URL to prevent context issues in server environments.
  // This is the definitive fix for the "storage/unknown" error.
  const storageUrl = `gs://${firebaseConfig.storageBucket}`;
  storage = getStorage(app, storageUrl);
}

export { app, auth, db, storage };
