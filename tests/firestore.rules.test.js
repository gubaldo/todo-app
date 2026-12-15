const { readFileSync } = require("node:fs");
const {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
} = require("@firebase/rules-unit-testing");
const {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
} = require("firebase/firestore");

let testEnv;

beforeAll(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: "demo-todoapp-rules",
    firestore: {
      rules: readFileSync("firestore.rules", "utf8"),
      host: "127.0.0.1",
      port: 8080,
    },
  });
});

afterAll(async () => {
  if (testEnv) await testEnv.cleanup();
});

beforeEach(async () => {
  await testEnv.clearFirestore();
});

test("user A can create their own todo", async () => {
  const db = testEnv.authenticatedContext("userA").firestore();
  await assertSucceeds(
    setDoc(doc(db, "todos/todoA"), {
      ownerId: "userA",
      title: "A todo",
      completed: false,
    }),
  );
});

test("user B cannot read user A todo", async () => {
  await testEnv.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), "todos/todoA"), {
      ownerId: "userA",
      title: "A todo",
      completed: false,
    });
  });

  const dbB = testEnv.authenticatedContext("userB").firestore();
  await assertFails(getDoc(doc(dbB, "todos/todoA")));
});

test("user B cannot update or delete user A todo", async () => {
  await testEnv.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), "todos/todoA"), {
      ownerId: "userA",
      title: "A todo",
      completed: false,
    });
  });

  const dbB = testEnv.authenticatedContext("userB").firestore();
  await assertFails(updateDoc(doc(dbB, "todos/todoA"), { title: "hacked" }));
  await assertFails(deleteDoc(doc(dbB, "todos/todoA")));
});
