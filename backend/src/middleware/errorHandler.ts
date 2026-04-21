import { Request, Response, NextFunction } from "express";

/**
 * Global error handler middleware.
 *
 * Catches unhandled errors, logs them, and returns a structured JSON response.
 * In production, you'd integrate this with an error monitoring service
 * like Sentry or Datadog.
 */
export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  console.error("Unhandled error:", err);

  if (err.name === "ValidationError") {
    res.status(400).json({
      error: "Validation failed",
      message: err.message,
    });
    return;
  }

  if (err.name === "MongoServerError" && (err as any).code === 11000) {
    res.status(409).json({
      error: "Duplicate resource",
      message: "A resource with the same key already exists",
    });
    return;
  }

  res.status(500).json({
    error: "Internal server error",
    message:
      process.env.NODE_ENV === "production"
        ? "Something went wrong"
        : err.message,
  });
}
