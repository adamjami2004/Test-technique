// Controller qui execute la logique métier (TaskService) et handle le http 

import { Request, Response } from "express";
import { TaskService } from "../../domain/services/TaskService";
import { ListTasksQuery } from "../../domain/types";
import { NotFoundError } from "../../utils/errors";

export class TaskController {
  constructor(private taskService: TaskService) {}

  create = (req: Request, res: Response): void => {
    try {
      const task = this.taskService.createTask(req.body);
      res.status(201).json(task);
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({
          error: {
            code: "VALIDATION_ERROR",
            message: error.message
          }
        });
      }
    }
  };

  get = (req: Request, res: Response): void => {
    try {
      const id = req.params.id as string;
      const task = this.taskService.getTask(id);
      res.status(200).json(task);
    } catch (error) {
      if (error instanceof NotFoundError) {
        res.status(404).json({
          error: {
            code: error.code,
            message: error.message
          }
        });
      }
    }
  };

  update = (req: Request, res: Response): void => {
    try {
      const id = req.params.id as string;
      const task = this.taskService.updateTask(id, req.body);
      res.status(200).json(task);
    } catch (error) {
      if (error instanceof NotFoundError) {
        res.status(404).json({
          error: {
            code: error.code,
            message: error.message
          }
        });
      } else if (error instanceof Error) {
        res.status(400).json({
          error: {
            code: "VALIDATION_ERROR",
            message: error.message
          }
        });
      }
    }
  };

  delete = (req: Request, res: Response): void => {
    try {
      const id = req.params.id as string;
      this.taskService.deleteTask(id);
      res.status(204).send();
    } catch (error) {
      if (error instanceof NotFoundError) {
        res.status(404).json({
          error: {
            code: error.code,
            message: error.message
          }
        });
      }
    }
  };

  list = (req: Request, res: Response): void => {
    try {
      const query: ListTasksQuery = {
        status: req.query.status as "todo" | "doing" | "done" | undefined,
        label: req.query.label as string | undefined,
        dueAt: req.query.dueAt as string | undefined,
        sortBy: (req.query.sortBy as "createdAt" | "dueAt") || "createdAt",
        sortOrder: (req.query.sortOrder as "asc" | "desc") || "desc",
        limit: req.query.limit ? parseInt(req.query.limit as string) : 20,
        cursor: req.query.cursor as string | undefined
      };

      const result = this.taskService.listTasks(query);
      res.status(200).json(result);
    } catch (error) {
      res.status(500).json({
        error: {
          code: "INTERNAL_ERROR",
          message: "Internal server error"
        }
      });
    }
  };
}