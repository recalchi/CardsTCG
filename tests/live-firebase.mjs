// Explicit, temporary live smoke test. Cleans up its own users and documents.
import { readFile, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { initializeApp, deleteApp } from "firebase/app";
import { getAuth, signInAnonymously, deleteUser } from "firebase/auth";
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  deleteDoc,
  serverTimestamp,
  terminate,
} from "firebase/firestore";
const env = Object.fromEntries(
  (await readFile(".env.local", "utf8"))
    .split(/\r?\n/)
    .filter((s) => s.includes("="))
    .map((s) => {
      const i = s.indexOf("=");
      return [s.slice(0, i), s.slice(i + 1)];
    }),
);
const config = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  appId: env.VITE_FIREBASE_APP_ID,
};
const apps = [
  initializeApp(config, "qa-owner"),
  initializeApp(config, "qa-other"),
];
let owner, other, ref;
try {
  owner = (await signInAnonymously(getAuth(apps[0]))).user;
  other = (await signInAnonymously(getAuth(apps[1]))).user;
  const path = `users/${owner.uid}/decks/qa-${Date.now()}`;
  ref = doc(getFirestore(apps[0]), path);
  await setDoc(ref, {
    name: "Temporary QA deck",
    format: "casual",
    main: [10000010],
    extra: [],
    side: [],
    updatedAt: serverTimestamp(),
  });
  const saved = await getDoc(ref);
  assert.equal(saved.data().main[0], 10000010);
  await assert.rejects(
    () => getDoc(doc(getFirestore(apps[1]), path)),
    (e) => e.code === "permission-denied",
  );
  await writeFile(
    "docs/firebase-live-report.json",
    JSON.stringify(
      {
        project: config.projectId,
        date: "2026-12-01",
        anonymousAuth: true,
        saveAndRetrieve: true,
        crossUserAccessDenied: true,
        googleInteractiveLogin:
          "not exercised; requires user account interaction",
      },
      null,
      2,
    ),
  );
  console.log(
    "Live Firebase: anonymous sign-in, save/retrieve and cross-user isolation PASS",
  );
} finally {
  if (ref) await deleteDoc(ref);
  for (const user of [owner, other]) if (user) await deleteUser(user);
  for (const app of apps) {
    await terminate(getFirestore(app));
    await deleteApp(app);
  }
  console.log("Temporary QA documents and users cleaned up");
}
