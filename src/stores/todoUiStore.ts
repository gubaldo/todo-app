import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { useShallow } from "zustand/react/shallow";

export type TodoFilter = "all" | "active" | "completed";

export type TodoDraft = {
  id: string;
  text: string;
};

type TodoUiState = {
  filter: TodoFilter;
  drafts: TodoDraft[];
  setFilter: (filter: TodoFilter) => void;
  addDraft: (text: string) => void;
  updateDraft: (id: string, text: string) => void;
  removeDraft: (id: string) => void;
  clearDrafts: () => void;
};

export const useTodoUiStore = create<TodoUiState>()(
  persist(
    (set) => ({
      filter: "all",
      drafts: [],
      setFilter: (filter) => set({ filter }),
      addDraft: (text) =>
        set((state) => ({
          drafts: [
            ...state.drafts,
            {
              id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
              text,
            },
          ],
        })),
      updateDraft: (id, text) =>
        set((state) => ({
          drafts: state.drafts.map((draft) =>
            draft.id === id ? { ...draft, text } : draft,
          ),
        })),
      removeDraft: (id) =>
        set((state) => ({
          drafts: state.drafts.filter((draft) => draft.id !== id),
        })),
      clearDrafts: () => set({ drafts: [] }),
    }),
    {
      name: "todo-ui-store",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ filter: state.filter, drafts: state.drafts }),
    },
  ),
);

export const useTodoFilter = () => useTodoUiStore((state) => state.filter);
export const useTodoDrafts = () => useTodoUiStore((state) => state.drafts);
export const useTodoUiActions = () =>
  useTodoUiStore(
    useShallow((state) => ({
      setFilter: state.setFilter,
      addDraft: state.addDraft,
      updateDraft: state.updateDraft,
      removeDraft: state.removeDraft,
      clearDrafts: state.clearDrafts,
    })),
  );
