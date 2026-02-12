// Tous les types de données sont définies dans ce fichier pour plus de claireté



export type TaskStatus = "todo" | "doing" | "done";

export interface Task {
  id: string;
  title: string;
  description?: string;
  labels: string[];
  dueAt?: string;
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTaskInput {
  title: string;
  description?: string;
  labels?: string[];
  dueAt?: string;
}

export interface UpdateTaskInput {
  title?: string;
  description?: string;
  labels?: string[];
  dueAt?: string;
  status?: TaskStatus;
}

export interface ListTasksQuery {
  status?: TaskStatus;
  label?: string;
  dueAt?: string;
  sortBy?: "createdAt" | "dueAt";
  sortOrder?: "asc" | "desc";
  limit?: number;
  cursor?: string;
}

export interface ListTasksResponse {
  items: Task[];
  nextCursor?: string;
}

export interface ValidationResult<T> {
  success: boolean;
  data?: T;
  error?: string;
}