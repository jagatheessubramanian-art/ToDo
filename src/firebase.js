// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAnalytics, isSupported } from 'firebase/analytics';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: 'AIzaSyAFrlD7tmG9p7ymJOa40CMPoWzDYG2v2xY',
  authDomain: 'todo-63fbb.firebaseapp.com',
  projectId: 'todo-63fbb',
  storageBucket: 'todo-63fbb.firebasestorage.app',
  messagingSenderId: '175079647578',
  appId: '1:175079647578:web:c55ce333e979e05f552b63',
  measurementId: 'G-8K199LYBV1',
};

// Initialize Firebase (reuse existing instance if already initialized, e.g. during HMR)
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// Firebase services
const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

// Initialize Analytics only in supported browser environments (avoids errors in jsdom/SSR/tests)
let analytics = null;
if (typeof window !== 'undefined') {
  isSupported()
    .then((supported) => {
      if (supported) {
        analytics = getAnalytics(app);
      }
    })
    .catch(() => {
      // Analytics not supported in this environment
    });
}

export { app, auth, db, googleProvider, analytics, firebaseConfig };
