export type Todo = {
  id: string;
  ownerId: string;
  title: string;
  completed: boolean;
  createdAt: unknown; // Firestore Timestamp / serverTimestamp sentinel
  updatedAt: unknown;
};
