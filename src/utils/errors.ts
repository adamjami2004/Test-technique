export class ValidationError extends Error {
  constructor(
    public code: string = "VALIDATION_ERROR",
    public message: string = "Validation failed",
    public details?: Record<string, unknown>
  ) {
    super(message);
    this.name = "ValidationError";
  }
}

export class NotFoundError extends Error {
  constructor(
    public code: string = "NOT_FOUND",
    public message: string = "Resource not found",
    public details?: Record<string, unknown>
  ) {
    super(message);
    this.name = "NotFoundError";
  }
}

export class InternalError extends Error {
  constructor(
    public code: string = "INTERNAL_ERROR",
    public message: string = "Internal server error",
    public details?: Record<string, unknown>
  ) {
    super(message);
    this.name = "InternalError";
  }
}