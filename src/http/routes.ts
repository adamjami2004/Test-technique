import { Router } from "express";
import { TaskController } from "./controllers/TaskController";
import { TaskService } from "../domain/services/TaskService";

export function createRouter(taskService: TaskService): Router {
  const router = Router();
  const taskController = new TaskController(taskService);
  router.post("/tasks", taskController.create);
  router.get("/tasks/:id", taskController.get);
  router.patch("/tasks/:id", taskController.update);
  router.delete("/tasks/:id", taskController.delete);
  router.get("/tasks", taskController.list);
  return router;
}

const defaultTaskService = new TaskService();
export default createRouter(defaultTaskService);