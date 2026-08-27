import { initializeApp, getApps, getApp } from 'firebase/app';
import { initializeFirestore, getFirestore, Firestore } from 'firebase/firestore';
import { getAuth, Auth } from 'firebase/auth';
import firebaseConfigJson from '../../firebase-applet-config.json';

// Safe environment variable helper
const env = (import.meta as any).env || {};

export const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY || firebaseConfigJson.apiKey,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || firebaseConfigJson.authDomain,
  projectId: env.VITE_FIREBASE_PROJECT_ID || firebaseConfigJson.projectId,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || firebaseConfigJson.storageBucket,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID || firebaseConfigJson.messagingSenderId,
  appId: env.VITE_FIREBASE_APP_ID || firebaseConfigJson.appId,
  firestoreDatabaseId: firebaseConfigJson.firestoreDatabaseId || "ai-studio-vivareservas-267ad982-c96f-4a47-8535-7922379a760d"
};

let app;
let db: Firestore | null = null;
let auth: Auth | null = null;
let isFirebaseConfigured = true;

try {
  if (getApps().length === 0) {
    app = initializeApp(firebaseConfig);
  } else {
    app = getApp();
  }
  
  // Initialize Firestore with forced long polling to bypass WebSocket connection timeouts in iframe/proxy environments
  try {
    db = initializeFirestore(
      app,
      {
        experimentalForceLongPolling: true,
      },
      firebaseConfig.firestoreDatabaseId
    );
  } catch {
    try {
      db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
    } catch {
      try {
        db = initializeFirestore(app, {
          experimentalForceLongPolling: true,
        });
      } catch {
        db = getFirestore(app);
      }
    }
  }
  auth = getAuth(app);
} catch (err) {
  console.warn("Firebase initialization notice:", err);
  isFirebaseConfigured = false;
}

export { app, db, auth, isFirebaseConfigured };
