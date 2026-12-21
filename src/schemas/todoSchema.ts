import { z } from "zod";

export const todoSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1, "Title is required"),
  completed: z.boolean(),
  ownerId: z.string().min(1),
  createdAt: z.number().int().nonnegative(),
  updatedAt: z.number().int().nonnegative(),
});

export const createTodoInputSchema = z.object({
  title: z.string().trim().min(1, "Title is required"),
  ownerId: z.string().min(1),
});

export const updateTodoInputSchema = z.object({
  title: z.string().trim().min(1).optional(),
  completed: z.boolean().optional(),
});

export type Todo = z.infer<typeof todoSchema>;
export type CreateTodoInput = z.infer<typeof createTodoInputSchema>;
export type UpdateTodoInput = z.infer<typeof updateTodoInputSchema>;
