// Logique métier - indépendante d'Express


import { Task, CreateTaskInput, UpdateTaskInput, ListTasksQuery, ListTasksResponse } from "../types";
import { NotFoundError } from "../../utils/errors";
import { validateCreateTask, validateUpdateTask } from "../../utils/validation";

export class TaskService {
  private tasks: Map<string, Task> = new Map();

  // création de la task
  createTask(input: unknown): Task {
    const validation = validateCreateTask(input);
    if (!validation.success) {
      throw new Error(validation.error);
    }

    const now = new Date().toISOString();
    const task: Task = {
      id: this.generateId(),
      title: validation.data!.title,
      description: validation.data!.description,
      labels: validation.data!.labels || [],
      dueAt: validation.data!.dueAt,
      status: "todo",
      createdAt: now,
      updatedAt: now
    };

    this.tasks.set(task.id, task);
    return task;
  }

  // get la tache based on id

  getTask(id: string): Task {
    const task = this.tasks.get(id);
    if (!task) {
      throw new NotFoundError("NOT_FOUND", `Task with id ${id} not found`);
    }
    return task;
  }

  // Patch la task 

  updateTask(id: string, input: unknown): Task {
    const task = this.getTask(id);

    const validation = validateUpdateTask(input);
    if (!validation.success) {
      throw new Error(validation.error);
    }

    const now = new Date().toISOString();
    const updatedAt = now !== task.updatedAt ? now : new Date(Date.now() + 1).toISOString();
    const updated: Task = {
      ...task,
      title: validation.data!.title !== undefined ? validation.data!.title : task.title,
      description: validation.data!.description !== undefined ? validation.data!.description : task.description,
      labels: validation.data!.labels !== undefined ? validation.data!.labels : task.labels,
      dueAt: validation.data!.dueAt !== undefined ? validation.data!.dueAt : task.dueAt,
      status: validation.data!.status !== undefined ? validation.data!.status : task.status,
      updatedAt
    };

    this.tasks.set(id, updated);
    return updated;
  }

  deleteTask(id: string): void {
    this.getTask(id);
    this.tasks.delete(id);
  }

  listTasks(query: ListTasksQuery): ListTasksResponse {
    let results = Array.from(this.tasks.values());

    // FILTRAGE (status - label - dueAt)

    if (query.status) {
      results = results.filter(t => t.status === query.status);
    }

    if (query.label) {
      results = results.filter(t => t.labels.includes(query.label!));
    }

    if (query.dueAt) {
      results = results.filter(t => t.dueAt === query.dueAt);
    }

    // Triage avec les deux paramètres données et leur fallback par défault

    const sortBy = query.sortBy || "createdAt";
    const sortOrder = query.sortOrder || "desc";
    results.sort((a, b) => {
      const aVal = new Date(a[sortBy as keyof Task] as string).getTime();
      const bVal = new Date(b[sortBy as keyof Task] as string).getTime();
      if (aVal !== bVal) return sortOrder === "asc" ? aVal - bVal : bVal - aVal;
      return sortOrder === "asc"
        ? (a.id < b.id ? -1 : 1)
        : (b.id < a.id ? -1 : 1);
    });

    // pagination par curseur

    let startIndex = 0;
    if (query.cursor) {
      const cursorId = Buffer.from(query.cursor, "base64").toString("utf-8");
      startIndex = results.findIndex(t => t.id === cursorId) + 1;
    }

    const limit = Math.min(query.limit || 20, 100);
    const items = results.slice(startIndex, startIndex + limit);
    const nextCursor = startIndex + limit < results.length
      ? Buffer.from(items[items.length - 1].id).toString("base64")
      : undefined;

    return { items, nextCursor };
  }

  
  private generateId(): string { // Fonction pour générer un id
    return `task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}