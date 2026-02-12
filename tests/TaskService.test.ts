import { describe, it, expect, beforeEach } from "vitest";
import { TaskService } from "../src/domain/services/TaskService";
import { NotFoundError } from "../src/utils/errors";

describe("TaskService", () => {
  let service: TaskService;

  beforeEach(() => {
    service = new TaskService();
  });

  describe("createTask", () => {
    it("should create a task with valid input", () => {
      const task = service.createTask({ title: "Test Task" });
      expect(task.id).toBeDefined();
      expect(task.title).toBe("Test Task");
      expect(task.status).toBe("todo");
      expect(task.createdAt).toBeDefined();
      expect(task.updatedAt).toBeDefined();
    });

    it("should throw error if title is empty", () => {
      expect(() => service.createTask({ title: "" })).toThrow();
    });

    it("should throw error if title is missing", () => {
      expect(() => service.createTask({})).toThrow();
    });

    it("should set labels to empty array if not provided", () => {
      const task = service.createTask({ title: "Test" });
      expect(task.labels).toEqual([]);
    });

    it("should accept optional fields", () => {
      const task = service.createTask({
        title: "Test",
        description: "A test task",
        labels: ["urgent"],
        dueAt: "2025-12-31T23:59:59Z"
      });
      expect(task.description).toBe("A test task");
      expect(task.labels).toEqual(["urgent"]);
      expect(task.dueAt).toBe("2025-12-31T23:59:59Z");
    });
  });

  describe("getTask", () => {
    it("should retrieve a task by id", () => {
      const created = service.createTask({ title: "Test" });
      const retrieved = service.getTask(created.id);
      expect(retrieved.id).toBe(created.id);
    });

    it("should throw NotFoundError if task doesn't exist", () => {
      expect(() => service.getTask("nonexistent")).toThrow(NotFoundError);
    });
  });

  describe("updateTask", () => {
    it("should update task title", () => {
      const created = service.createTask({ title: "Original" });
      const updated = service.updateTask(created.id, { title: "Updated" });
      expect(updated.title).toBe("Updated");
      expect(updated.id).toBe(created.id);
    });

    it("should update task status", () => {
      const created = service.createTask({ title: "Test" });
      const updated = service.updateTask(created.id, { status: "done" });
      expect(updated.status).toBe("done");
    });

    it("should update updatedAt timestamp", () => {
      const created = service.createTask({ title: "Test" });
      const updated = service.updateTask(created.id, { title: "Updated" });
      expect(updated.updatedAt).not.toBe(created.updatedAt);
    });

    it("should throw NotFoundError if task doesn't exist", () => {
      expect(() => service.updateTask("nonexistent", { title: "Test" })).toThrow(NotFoundError);
    });
  });

  describe("deleteTask", () => {
    it("should delete a task", () => {
      const created = service.createTask({ title: "Test" });
      service.deleteTask(created.id);
      expect(() => service.getTask(created.id)).toThrow(NotFoundError);
    });

    it("should throw NotFoundError if task doesn't exist", () => {
      expect(() => service.deleteTask("nonexistent")).toThrow(NotFoundError);
    });
  });

  describe("listTasks", () => {
    it("should return empty list initially", () => {
      const result = service.listTasks({});
      expect(result.items).toEqual([]);
      expect(result.nextCursor).toBeUndefined();
    });

    it("should list all tasks", () => {
      service.createTask({ title: "Task 1" });
      service.createTask({ title: "Task 2" });
      const result = service.listTasks({});
      expect(result.items).toHaveLength(2);
    });

    it("should filter by status", () => {
      service.createTask({ title: "Task 1", status: "todo" } as any);
      const created = service.createTask({ title: "Task 2" });
      service.updateTask(created.id, { status: "done" });
      const result = service.listTasks({ status: "done" });
      expect(result.items).toHaveLength(1);
      expect(result.items[0].status).toBe("done");
    });

    it("should filter by label", () => {
      service.createTask({ title: "Task 1", labels: ["urgent"] });
      service.createTask({ title: "Task 2", labels: ["low"] });
      const result = service.listTasks({ label: "urgent" });
      expect(result.items).toHaveLength(1);
      expect(result.items[0].labels).toContain("urgent");
    });

    it("should filter by due date", () => {
      service.createTask({ title: "Task 1", dueAt: "2025-12-31T23:59:59Z" });
      service.createTask({ title: "Task 2", dueAt: "2026-01-01T00:00:00Z" });
      const result = service.listTasks({ dueAt: "2025-12-31T23:59:59Z" });
      expect(result.items).toHaveLength(1);
      expect(result.items[0].dueAt).toBe("2025-12-31T23:59:59Z");
    });


    it("should sort by createdAt descending by default", async () => {
      const task1 = service.createTask({ title: "Task 1" });
      await new Promise(resolve => setTimeout(resolve, 10));  // petit sleep pour pas creer un order
      const task2 = service.createTask({ title: "Task 2" });
      const result = service.listTasks({});
      expect(result.items[0].id).toBe(task2.id);
      expect(result.items[1].id).toBe(task1.id);
    });

    it("should sort by createdAt ascending", async () => {
      const task1 = service.createTask({ title: "Task 1" });
      await new Promise(resolve => setTimeout(resolve, 10));  
      const task2 = service.createTask({ title: "Task 2" });
      const result = service.listTasks({ sortOrder: "asc" });
      expect(result.items[0].id).toBe(task1.id);
      expect(result.items[1].id).toBe(task2.id);
    });

    it("should paginate with limit", () => {
      service.createTask({ title: "Task 1" });
      service.createTask({ title: "Task 2" });
      service.createTask({ title: "Task 3" });
      const result = service.listTasks({ limit: 2 });
      expect(result.items).toHaveLength(2);
      expect(result.nextCursor).toBeDefined();
    });

    it("should enforce max limit of 100", () => {
      const result = service.listTasks({ limit: 500 });
      expect(result.items.length).toBeLessThanOrEqual(100);
    });
  });

  describe("CRUD cycle", () => {
    it("should complete full CRUD", () => {
      const created = service.createTask({ title: "CRUD Test" });
      expect(created.id).toBeDefined();

      const retrieved = service.getTask(created.id);
      expect(retrieved.title).toBe("CRUD Test");

      const updated = service.updateTask(created.id, { status: "doing" });
      expect(updated.status).toBe("doing");

      service.deleteTask(created.id);
      expect(() => service.getTask(created.id)).toThrow();
    });
  });
});