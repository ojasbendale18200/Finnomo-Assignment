import { Request, Response, NextFunction } from "express";
import { IdempotencyKey } from "../models/idempotency.model";

/**
 * Idempotency middleware for POST requests.
 *
 * How it works:
 * 1. Client sends a unique `Idempotency-Key` header with each new request.
 * 2. If we've seen this key before, we return the cached response immediately.
 * 3. If it's a new key, we let the request proceed, then cache the response.
 *
 * This prevents duplicate records from:
 * - Double-click submissions
 * - Network retries (browser, Axios, fetch retry logic)
 * - Page refresh after form submission
 *
 * The key is required for POST requests — if missing, we reject with 400.
 */
export function idempotencyMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const idempotencyKey = req.headers["idempotency-key"] as string | undefined;

  if (!idempotencyKey) {
    res.status(400).json({
      error: "Idempotency-Key header is required for POST requests",
    });
    return;
  }

  // Check if we've already processed this key
  IdempotencyKey.findOne({ key: idempotencyKey })
    .then((existing) => {
      if (existing) {
        // Return the cached response — no duplicate record created
        res.status(existing.statusCode).json(existing.response);
        return;
      }

      // Key is new — intercept res.json() to capture the response
      const originalJson = res.json.bind(res);

      res.json = function (body: Record<string, unknown>) {
        // Store the response for future duplicate requests
        IdempotencyKey.create({
          key: idempotencyKey,
          response: body,
          statusCode: res.statusCode,
        }).catch((err) => {
          // Non-critical: log but don't fail the request
          // If storage fails, worst case is a duplicate on retry — acceptable trade-off
          console.error("Failed to store idempotency key:", err);
        });

        return originalJson(body);
      };

      next();
    })
    .catch((err) => {
      next();
    });
}
