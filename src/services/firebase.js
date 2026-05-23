// ---------------------------------------------------------------------------
// FIREBASE INTEGRATION POINT
// ---------------------------------------------------------------------------
// Assessment 4 requires three Firebase technologies (Firestore, Authentication,
// Test Lab). This file is the single place to wire them in.
//
// The app currently runs fully offline using AsyncStorage (src/utils/storage.js)
// so it is demonstrable immediately. To add Firebase for your submission:
//
// 1. Create a Firebase project at https://console.firebase.google.com
// 2. Install the SDK:           npx expo install firebase
// 3. Create a Firebase Web App and copy its config.
// 4. DO NOT hard-code keys in source (the rubric forbids this).
//    Put them in an .env file and read them via app.config.js / expo-constants,
//    or use a firebaseConfig.js that is listed in .gitignore.
// 5. Uncomment the block below and swap the storage calls in the screens
//    (saveResult / loadResults) for the Firestore versions.
//
// Suggested mapping for the report's "three Firebase technologies" section:
//   - Authentication: anonymous sign-in so each team has a stable uid.
//   - Firestore:      store team profiles + activity results, power the
//                     real cross-team leaderboard.
//   - Test Lab:       run the built APK against real devices (see README).
// ---------------------------------------------------------------------------

/*
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  initializeAuth,
  getReactNativePersistence,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  addDoc,
  query,
  where,
  orderBy,
  getDocs,
} from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';

const firebaseConfig = Constants.expoConfig.extra.firebase; // loaded from env

const app = initializeApp(firebaseConfig);
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});
export const db = getFirestore(app);

export async function ensureSignedIn() {
  if (!auth.currentUser) await signInAnonymously(auth);
  return auth.currentUser;
}

export async function pushResult(activityId, submission) {
  const user = await ensureSignedIn();
  return addDoc(collection(db, 'results'), {
    uid: user.uid,
    activityId,
    ...submission,
    createdAt: new Date().toISOString(),
  });
}

export async function fetchLeaderboard(activityId) {
  const q = query(
    collection(db, 'results'),
    where('activityId', '==', activityId),
    orderBy('score', 'desc')
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}
*/

export const FIREBASE_READY = false;
