import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createTodo,
  deleteTodo,
  listTodos,
  subscribeToTodos,
  TodosSyncMeta,
  updateTodo,
} from "../services/todoService";
import type {
  CreateTodoInput,
  Todo,
  UpdateTodoInput,
} from "../schemas/todoSchema";

export const todosQueryKey = (ownerId: string) => ["todos", ownerId] as const;

export function useTodosQuery(ownerId: string | undefined) {
  const queryClient = useQueryClient();

  const todosQuery = useQuery({
    queryKey: todosQueryKey(ownerId ?? "missing-owner"),
    queryFn: () => listTodos(ownerId as string),
    enabled: Boolean(ownerId),
  });

  const [syncMeta, setSyncMeta] = useState<TodosSyncMeta>({
    hasPendingWrites: false,
    fromCache: false,
  });

  useEffect(() => {
    if (!ownerId) return;
    const unsubscribe = subscribeToTodos(
      ownerId,
      (todos, meta) => {
        queryClient.setQueryData(todosQueryKey(ownerId), todos);
        setSyncMeta(meta);
      },
      (error) => console.error("todos snapshot error", error),
    );
    return () => unsubscribe();
  }, [ownerId, queryClient]);

  return { ...todosQuery, syncMeta };
}

export function useCreateTodoMutation(ownerId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateTodoInput) => createTodo(input),
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey: todosQueryKey(ownerId) });
    },
  });
}

export function useDeleteTodoMutation(ownerId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteTodo(id),
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey: todosQueryKey(ownerId) });
    },
  });
}

export function useUpdateTodoMutation(ownerId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateTodoInput }) =>
      updateTodo(id, input),

    onMutate: async ({ id, input }) => {
      await queryClient.cancelQueries({ queryKey: todosQueryKey(ownerId) });
      const previousTodos = queryClient.getQueryData<Todo[]>(
        todosQueryKey(ownerId),
      );

      queryClient.setQueryData<Todo[]>(todosQueryKey(ownerId), (old) =>
        (old ?? []).map((todo) =>
          todo.id === id
            ? {
                ...todo,
                ...input,
                updatedAt: Date.now(),
              }
            : todo,
        ),
      );

      return { previousTodos };
    },

    onError: (_error, _variables, context) => {
      if (context?.previousTodos) {
        queryClient.setQueryData(todosQueryKey(ownerId), context.previousTodos);
      }
    },

    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey: todosQueryKey(ownerId) });
    },
  });
}
