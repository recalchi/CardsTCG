import { readFile } from "node:fs/promises";
import { test, before, after } from "node:test";
import {
  initializeTestEnvironment,
  assertSucceeds,
  assertFails,
} from "@firebase/rules-unit-testing";
import {
  doc,
  setDoc,
  getDoc,
  deleteDoc,
  serverTimestamp,
} from "firebase/firestore";
let env;
before(async () => {
  env = await initializeTestEnvironment({
    projectId: "demo-duel-atlas",
    firestore: {
      host: "127.0.0.1",
      port: 8188,
      rules: await readFile("firestore.rules", "utf8"),
    },
  });
});
after(async () => env?.cleanup());
const deck = () => ({
  name: "Chaos Ra",
  format: "casual",
  main: [1],
  extra: [],
  side: [],
  updatedAt: serverTimestamp(),
});
test("owner can save and retrieve, other users and guests cannot", async () => {
  const owner = env.authenticatedContext("alice").firestore();
  await assertSucceeds(setDoc(doc(owner, "users/alice/decks/a"), deck()));
  await assertSucceeds(getDoc(doc(owner, "users/alice/decks/a")));
  for (const db of [
    env.authenticatedContext("bob").firestore(),
    env.unauthenticatedContext().firestore(),
  ]) {
    await assertFails(getDoc(doc(db, "users/alice/decks/a")));
    await assertFails(setDoc(doc(db, "users/alice/decks/a"), deck()));
    await assertFails(deleteDoc(doc(db, "users/alice/decks/a")));
  }
});
test("rejects unexpected fields, oversized decks and stale timestamps", async () => {
  const ref = doc(
    env.authenticatedContext("alice").firestore(),
    "users/alice/decks/b",
  );
  for (const d of [
    { ...deck(), admin: true },
    { ...deck(), main: Array(61).fill(1) },
    { ...deck(), extra: Array(16).fill(1) },
    { ...deck(), name: "" },
    { ...deck(), updatedAt: new Date(0) },
    { ...deck(), format: "anything" },
  ])
    await assertFails(setDoc(ref, d));
  await assertFails(
    setDoc(
      doc(env.authenticatedContext("alice").firestore(), "catalog/x"),
      deck(),
    ),
  );
});
