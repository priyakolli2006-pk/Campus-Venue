import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getAuth, connectAuthEmulator, type Auth } from 'firebase/auth';
import { getFirestore, connectFirestoreEmulator, type Firestore } from 'firebase/firestore';
import { getFunctions, connectFunctionsEmulator, type Functions } from 'firebase/functions';
import { getStorage, connectStorageEmulator, type FirebaseStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
};

const FUNCTIONS_REGION = import.meta.env.VITE_FIREBASE_REGION || 'asia-south1';

export const USE_FIREBASE_EMULATOR =
  String(import.meta.env.VITE_USE_FIREBASE_EMULATOR || '').toLowerCase() === 'true';

/**
 * Returns true when real Firebase credentials (or local emulator mode) are configured.
 */
export function isFirebaseConfigured(): boolean {
  if (USE_FIREBASE_EMULATOR) return true;
  return Boolean(
    firebaseConfig.apiKey &&
      !firebaseConfig.apiKey.startsWith('your_') &&
      firebaseConfig.projectId &&
      !firebaseConfig.projectId.startsWith('your_') &&
      firebaseConfig.appId &&
      !firebaseConfig.appId.startsWith('your_')
  );
}

/**
 * Explicitly determines whether the app should run in real Firebase mode.
 * Demo/mock mode is ONLY active when VITE_USE_MOCK_SERVICES === 'true' AND not configured for Firebase.
 */
export function shouldUseFirebase(): boolean {
  const mockFlag = String(import.meta.env.VITE_USE_MOCK_SERVICES || '').toLowerCase();
  if (mockFlag === 'false') return true;
  return isFirebaseConfigured();
}

let appInstance: FirebaseApp | null = null;
let authInstance: Auth | null = null;
let dbInstance: Firestore | null = null;
let functionsInstance: Functions | null = null;
let storageInstance: FirebaseStorage | null = null;
let emulatorsConnected = false;

function getEffectiveConfig() {
  if (USE_FIREBASE_EMULATOR && !firebaseConfig.projectId) {
    return {
      apiKey: 'demo-campusspace-api-key',
      authDomain: 'demo-campusspace.firebaseapp.com',
      projectId: 'demo-campusspace',
      storageBucket: 'demo-campusspace.appspot.com',
      messagingSenderId: '000000000000',
      appId: '1:000000000000:web:campusspace',
    };
  }
  return firebaseConfig;
}

export function getFirebaseServices(): {
  app: FirebaseApp;
  auth: Auth;
  db: Firestore;
  functions: Functions;
  storage: FirebaseStorage;
} {
  if (!appInstance) {
    appInstance =
      getApps().length > 0 ? getApps()[0] : initializeApp(getEffectiveConfig());
    authInstance = getAuth(appInstance);
    dbInstance = getFirestore(appInstance);
    functionsInstance = getFunctions(appInstance, FUNCTIONS_REGION);
    storageInstance = getStorage(appInstance);

    if (USE_FIREBASE_EMULATOR && !emulatorsConnected) {
      connectAuthEmulator(authInstance, 'http://127.0.0.1:9099', { disableWarnings: true });
      connectFirestoreEmulator(dbInstance, '127.0.0.1', 8080);
      connectFunctionsEmulator(functionsInstance, '127.0.0.1', 5001);
      connectStorageEmulator(storageInstance, '127.0.0.1', 9199);
      emulatorsConnected = true;
    }
  }

  return {
    app: appInstance,
    auth: authInstance!,
    db: dbInstance!,
    functions: functionsInstance!,
    storage: storageInstance!,
  };
}
