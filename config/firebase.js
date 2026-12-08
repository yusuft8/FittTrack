import {
  initializeApp,
  getApp,
  getApps,
} from 'firebase/app';

import {
  initializeAuth,
  getAuth,
  getReactNativePersistence,
} from 'firebase/auth';

import { getFirestore } from 'firebase/firestore';

import AsyncStorage from
  '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: "AIzaSyDOJ8AzNuS_xu8b5aQrNeS_YnA_pkj0qhk",
  authDomain: "fittrack-c8126.firebaseapp.com",
  projectId: "fittrack-c8126",
  storageBucket: "fittrack-c8126.firebasestorage.app",
  messagingSenderId: "366821956476",
  appId: "1:366821956476:web:6af7c0ddb05738194662f9",
  measurementId: "G-4P01C003R1",
};

const app = getApps().length
  ? getApp()
  : initializeApp(firebaseConfig);

let auth;

try {
  auth = initializeAuth(app, {
    persistence:
      getReactNativePersistence(AsyncStorage),
  });
} catch (error) {
  if (error.code === 'auth/already-initialized') {
    auth = getAuth(app);
  } else {
    throw error;
  }
}

const db = getFirestore(app);

export { auth, db };
