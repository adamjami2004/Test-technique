import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import express from "express";
import { createRouter } from "../src/http/routes";
import { TaskService } from "../src/domain/services/TaskService";
import { errorHandler } from "../src/http/middleware/errorHandler";

describe("Task API", () => {
  let app: express.Express;

  beforeEach(() => {
    app = express();
    app.use(express.json());
    app.use(createRouter(new TaskService()));
    app.use(errorHandler);
  });

  describe("POST /tasks", () => {
    it("should create a task", async () => {
      const res = await request(app)
        .post("/tasks")
        .send({ title: "New Task" })
        .expect(201);

      expect(res.body.id).toBeDefined();
      expect(res.body.title).toBe("New Task");
      expect(res.body.status).toBe("todo");
    });

    it("should return 400 si le titre est manquant", async () => {
      const res = await request(app)
        .post("/tasks")
        .send({})
        .expect(400);

      expect(res.body.error.code).toBe("VALIDATION_ERROR");
    });

    it("should return 400 si le titre est vide", async () => {
      const res = await request(app)
        .post("/tasks")
        .send({ title: "" })
        .expect(400);

      expect(res.body.error.code).toBe("VALIDATION_ERROR");
    });
  });

  describe("GET /tasks/:id", () => {
    it("should get a task", async () => {
      const created = await request(app)
        .post("/tasks")
        .send({ title: "Test Task" });

      const res = await request(app)
        .get(`/tasks/${created.body.id}`)
        .expect(200);

      expect(res.body.id).toBe(created.body.id);
      expect(res.body.title).toBe("Test Task");
    });

    it("should return 404 if task doesnt exist", async () => {
      const res = await request(app)
        .get("/tasks/nonexistent")
        .expect(404);

      expect(res.body.error.code).toBe("NOT_FOUND");
    });
  });

  describe("PATCH /tasks/:id", () => {
    it("should update task", async () => {
      const created = await request(app)
        .post("/tasks")
        .send({ title: "Original" });

      const res = await request(app)
        .patch(`/tasks/${created.body.id}`)
        .send({ title: "Updated", status: "done" })
        .expect(200);

      expect(res.body.title).toBe("Updated");
      expect(res.body.status).toBe("done");
    });

    it("should return 404 if task doesn't exist", async () => {
      const res = await request(app)
        .patch("/tasks/nonexistent")
        .send({ title: "Updated" })
        .expect(404);

      expect(res.body.error.code).toBe("NOT_FOUND");
    });

    it("should return 400 if update is invalid", async () => {
      const created = await request(app)
        .post("/tasks")
        .send({ title: "Test" });

      const res = await request(app)
        .patch(`/tasks/${created.body.id}`)
        .send({ title: "" })
        .expect(400);

      expect(res.body.error.code).toBe("VALIDATION_ERROR");
    });
  });

  describe("DELETE /tasks/:id", () => {
    it("should delete a task", async () => {
      const created = await request(app)
        .post("/tasks")
        .send({ title: "To Delete" });

      await request(app)
        .delete(`/tasks/${created.body.id}`)
        .expect(204);

      await request(app)
        .get(`/tasks/${created.body.id}`)
        .expect(404);
    });

    it("should return 404 if task doesn't exist", async () => {
      const res = await request(app)
        .delete("/tasks/nonexistent")
        .expect(404);

      expect(res.body.error.code).toBe("NOT_FOUND");
    });
  });

  describe("GET /tasks", () => {
    it("should list tasks", async () => {
      await request(app).post("/tasks").send({ title: "Task 1" });
      await request(app).post("/tasks").send({ title: "Task 2" });

      const res = await request(app)
        .get("/tasks")
        .expect(200);

      expect(res.body.items).toHaveLength(2);
    });

    it("should filter by status", async () => {
      const created = await request(app)
        .post("/tasks")
        .send({ title: "Test" });

      await request(app)
        .patch(`/tasks/${created.body.id}`)
        .send({ status: "done" });

      const res = await request(app)
        .get("/tasks?status=done")
        .expect(200);

      expect(res.body.items).toHaveLength(1);
      expect(res.body.items[0].status).toBe("done");
    });

    it("should filter by label", async () => {
      await request(app)
        .post("/tasks")
        .send({ title: "Task 1", labels: ["urgent"] });

      await request(app)
        .post("/tasks")
        .send({ title: "Task 2", labels: ["low"] });

      const res = await request(app)
        .get("/tasks?label=urgent")
        .expect(200);

      expect(res.body.items).toHaveLength(1);
      expect(res.body.items[0].labels).toContain("urgent");
    });

    it("should filter by due date", async () => {
      await request(app)
        .post("/tasks")
        .send({ title: "Task 1", dueAt: "2025-12-31T23:59:59Z" });

      await request(app)
        .post("/tasks")
        .send({ title: "Task 2", dueAt: "2026-01-01T00:00:00Z" });

      const res = await request(app)
        .get("/tasks?dueAt=2025-12-31T23:59:59Z")
        .expect(200);

      expect(res.body.items).toHaveLength(1);
      expect(res.body.items[0].dueAt).toBe("2025-12-31T23:59:59Z");
    });

    it("should sort descending by default", async () => {
      const task1 = await request(app).post("/tasks").send({ title: "First" });
      const task2 = await request(app).post("/tasks").send({ title: "Second" });

      const res = await request(app)
        .get("/tasks")
        .expect(200);

      expect(res.body.items[0].id).toBe(task2.body.id);
      expect(res.body.items[1].id).toBe(task1.body.id);
    });

    it("should paginate with limit", async () => {
      await request(app).post("/tasks").send({ title: "Task 1" });
      await request(app).post("/tasks").send({ title: "Task 2" });
      await request(app).post("/tasks").send({ title: "Task 3" });

      const res = await request(app)
        .get("/tasks?limit=2")
        .expect(200);

      expect(res.body.items).toHaveLength(2);
      expect(res.body.nextCursor).toBeDefined();
    });
  });
});