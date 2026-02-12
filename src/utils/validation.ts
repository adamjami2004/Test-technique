import { CreateTaskInput, UpdateTaskInput, ValidationResult } from "../domain/types";

function isValidISODate(date: string): boolean {
  const isoRegex = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?Z?$/;
  return isoRegex.test(date) && !isNaN(new Date(date).getTime());
}

export function validateCreateTask(input: unknown): ValidationResult<CreateTaskInput> {
  if (typeof input !== "object" || input === null) {
    return { success: false, error: "Input must be an object" };
  }

  const obj = input as Record<string, unknown>;

  if (!obj.title || typeof obj.title !== "string" || (obj.title as string).trim() === "") {
    return { success: false, error: "Title is required and cannot be empty" };
  }

  if (obj.description && typeof obj.description !== "string") {
    return { success: false, error: "Description must be a string" };
  }

  if (obj.labels && (!Array.isArray(obj.labels) || !obj.labels.every(l => typeof l === "string"))) {
    return { success: false, error: "Labels must be an array of strings" };
  }

  if (obj.dueAt && typeof obj.dueAt === "string" && !isValidISODate(obj.dueAt)) {
    return { success: false, error: "dueAt must be a valid ISO 8601 date" };
  }

  return {
    success: true,
    data: {
      title: (obj.title as string).trim(),
      description: obj.description ? (obj.description as string).trim() : undefined,
      labels: (obj.labels as string[]) || [],
      dueAt: obj.dueAt as string | undefined
    }
  };
}

export function validateUpdateTask(input: unknown): ValidationResult<UpdateTaskInput> {
  if (typeof input !== "object" || input === null) {
    return { success: false, error: "Input must be an object" };
  }

  const obj = input as Record<string, unknown>;

  if (obj.title !== undefined) {
    if (typeof obj.title !== "string" || (obj.title as string).trim() === "") {
      return { success: false, error: "Title cannot be empty" };
    }
  }

  if (obj.description !== undefined && typeof obj.description !== "string") {
    return { success: false, error: "Description must be a string" };
  }

  if (obj.labels !== undefined && (!Array.isArray(obj.labels) || !obj.labels.every(l => typeof l === "string"))) {
    return { success: false, error: "Labels must be an array of strings" };
  }

  if (obj.dueAt !== undefined && typeof obj.dueAt === "string" && !isValidISODate(obj.dueAt)) {
    return { success: false, error: "dueAt must be a valid ISO 8601 date" };
  }

  if (obj.status !== undefined && !["todo", "doing", "done"].includes(obj.status as string)) {
    return { success: false, error: "Status must be 'todo', 'doing', or 'done'" };
  }

  return {
    success: true,
    data: {
      title: obj.title as string | undefined,
      description: obj.description as string | undefined,
      labels: obj.labels as string[] | undefined,
      dueAt: obj.dueAt as string | undefined,
      status: obj.status as "todo" | "doing" | "done" | undefined
    }
  };
}