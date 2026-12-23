import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  getFirestore,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "@react-native-firebase/firestore";
import { z } from "zod";
import {
  createTodoInputSchema,
  todoSchema,
  updateTodoInputSchema,
  type CreateTodoInput,
  type Todo,
  type UpdateTodoInput,
} from "../schemas/todoSchema";

const db = getFirestore();
const todosCollection = collection(db, "todos");

type TodoWriteFailureSimulation = {
  enabled: boolean;
};

const writeFailureSimulation: TodoWriteFailureSimulation = { enabled: false };

export type TodosSnapshotListener = () => void;

export function setSimulateTodoWriteFailure(enabled: boolean): void {
  writeFailureSimulation.enabled = enabled;
}

function maybeThrowSimulatedWriteFailure(action: string): void {
  if (writeFailureSimulation.enabled) {
    throw new Error(`Simulated ${action} failure`);
  }
}

function toMillis(value: unknown): number {
  if (typeof value === "number") return value;
  if (value && typeof value === "object" && "toMillis" in value) {
    const maybe = value as { toMillis?: () => number };
    if (typeof maybe.toMillis === "function") return maybe.toMillis();
  }
  return Date.now();
}

function mapTodoDoc(id: string, data: Record<string, unknown>): Todo {
  return todoSchema.parse({
    id,
    title: data.title,
    completed: data.completed,
    ownerId: data.ownerId,
    createdAt: toMillis(data.createdAt),
    updatedAt: toMillis(data.updatedAt),
  });
}

export async function listTodos(ownerId: string): Promise<Todo[]> {
  const owner = z.string().min(1).parse(ownerId);
  const q = query(todosCollection, where("ownerId", "==", owner));
  const snapshot = await getDocs(q);
  return snapshot.docs
    .map((d) => mapTodoDoc(d.id, d.data() as Record<string, unknown>))
    .sort((a, b) => b.createdAt - a.createdAt);
}

export async function createTodo(input: CreateTodoInput): Promise<Todo> {
  const parsed = createTodoInputSchema.parse(input);
  maybeThrowSimulatedWriteFailure("create");
  const docRef = await addDoc(todosCollection, {
    title: parsed.title,
    ownerId: parsed.ownerId,
    completed: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  const now = Date.now();
  return todoSchema.parse({
    id: docRef.id,
    title: parsed.title,
    ownerId: parsed.ownerId,
    completed: false,
    createdAt: now,
    updatedAt: now,
  });
}

export async function updateTodo(
  id: string,
  input: UpdateTodoInput,
): Promise<void> {
  const todoId = z.string().min(1).parse(id);
  const parsed = updateTodoInputSchema.parse(input);
  maybeThrowSimulatedWriteFailure("update");
  await updateDoc(doc(db, "todos", todoId), {
    ...parsed,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteTodo(id: string): Promise<void> {
  const todoId = z.string().min(1).parse(id);
  maybeThrowSimulatedWriteFailure("delete");
  await deleteDoc(doc(db, "todos", todoId));
}

export type TodosSyncMeta = {
  hasPendingWrites: boolean;
  fromCache: boolean;
};

export function subscribeToTodos(
  ownerId: string,
  onTodos: (todos: Todo[], meta: TodosSyncMeta) => void,
  onError: (error: Error) => void,
): TodosSnapshotListener {
  const db = getFirestore();
  const q = query(collection(db, "todos"), where("ownerId", "==", ownerId));

  return onSnapshot(
    q,
    { includeMetadataChanges: true },
    (snapshot) => {
      const todos = snapshot.docs
        .map((d) => mapTodoDoc(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => b.createdAt - a.createdAt);
      onTodos(todos, {
        hasPendingWrites: snapshot.metadata.hasPendingWrites,
        fromCache: snapshot.metadata.fromCache,
      });
    },
    onError,
  );
}
