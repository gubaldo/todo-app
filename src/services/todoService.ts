import {
  addDoc,
  collection,
  getDocs,
  getFirestore,
  query,
  serverTimestamp,
  where,
} from "@react-native-firebase/firestore";
import type { Todo } from "../types/todo";

const TODOS = "todos";
const db = getFirestore();

export async function createTodo(
  ownerId: string,
  title: string,
): Promise<void> {
  await addDoc(collection(db, TODOS), {
    ownerId,
    title,
    completed: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function listTodosForOwner(ownerId: string): Promise<Todo[]> {
  const snapshot = await getDocs(
    query(collection(db, TODOS), where("ownerId", "==", ownerId)),
  );
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...(doc.data() as Omit<Todo, "id">),
  }));
}
