import { initializeApp } from "firebase/app";
import { Capacitor } from "@capacitor/core";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  signInAnonymously,
  linkWithPopup,
  linkWithCredential,
  signInWithCredential,
} from "firebase/auth";
import {
  getFirestore,
  collection,
  getDocs,
  setDoc,
  doc,
  serverTimestamp,
  deleteDoc,
} from "firebase/firestore";
const env = import.meta.env;
export const configured = Boolean(
  env.VITE_FIREBASE_API_KEY &&
  env.VITE_FIREBASE_PROJECT_ID &&
  env.VITE_FIREBASE_APP_ID,
);
let auth, db;
if (configured) {
  const app = initializeApp({
    apiKey: env.VITE_FIREBASE_API_KEY,
    authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: env.VITE_FIREBASE_PROJECT_ID,
    appId: env.VITE_FIREBASE_APP_ID,
  });
  auth = getAuth(app);
  db = getFirestore(app);
}
export const watchUser = (cb) =>
  auth ? onAuthStateChanged(auth, cb) : () => {};
export async function login() {
  if (Capacitor.isNativePlatform()) {
    const { FirebaseAuthentication } =
      await import("@capacitor-firebase/authentication");
    const result = await FirebaseAuthentication.signInWithGoogle();
    const credential = GoogleAuthProvider.credential(
      result.credential?.idToken,
    );
    return auth.currentUser?.isAnonymous
      ? linkWithCredential(auth.currentUser, credential)
      : signInWithCredential(auth, credential);
  }
  return auth.currentUser?.isAnonymous
    ? linkWithPopup(auth.currentUser, new GoogleAuthProvider())
    : signInWithPopup(auth, new GoogleAuthProvider());
}
export const loginGuest = () => signInAnonymously(auth);
export async function logout() {
  if (Capacitor.isNativePlatform()) {
    const { FirebaseAuthentication } =
      await import("@capacitor-firebase/authentication");
    await FirebaseAuthentication.signOut();
  }
  return signOut(auth);
}
export async function saveCloud(user, deck) {
  if (!user) throw Error("loginRequired");
  const { id, name, format, main, extra, side } = deck;
  await setDoc(doc(db, "users", user.uid, "decks", id), {
    name,
    format,
    main,
    extra,
    side,
    updatedAt: serverTimestamp(),
  });
}
export async function readCloud(user) {
  if (!user) throw Error("loginRequired");
  const result = await getDocs(collection(db, "users", user.uid, "decks"));
  return result.docs.map((d) => ({ id: d.id, ...d.data() }));
}
export async function removeCloud(user, id) {
  if (!user) throw Error("loginRequired");
  await deleteDoc(doc(db, "users", user.uid, "decks", id));
}
