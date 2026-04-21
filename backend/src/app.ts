import express from "express";
import cors from "cors";
import { env } from "./config/env";
import { errorHandler } from "./middleware/errorHandler";
import expenseRoutes from "./routes/expense.routes";

/**
 * Express application setup.
 *
 * Middleware order matters:
 * 1. CORS — must come first to handle preflight requests
 * 2. JSON body parser — parses request bodies
 * 3. Routes — application logic
 * 4. Error handler — catches anything that slipped through
 */
const app = express();

// CORS — restrict to frontend origin in production
app.use(
  cors({
    origin: env.CORS_ORIGIN,
    methods: ["GET", "POST"],
    allowedHeaders: ["Content-Type", "Idempotency-Key"],
  })
);

// Parse JSON bodies (limit to 1MB to prevent abuse)
app.use(express.json({ limit: "1mb" }));

// Health check endpoint (useful for load balancers / monitoring)
app.get("/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Mount routes
app.use("/expenses", expenseRoutes);

// Global error handler — must be registered AFTER routes
app.use(errorHandler);

export default app;
