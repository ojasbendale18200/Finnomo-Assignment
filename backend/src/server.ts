import app from "./app";
import { connectDB, setupGracefulShutdown } from "./config/db";
import { env } from "./config/env";

/**
 * Server entry point.
 *
 * 1. Connect to MongoDB
 * 2. Start Express server
 * 3. Set up graceful shutdown handlers
 */
async function start(): Promise<void> {
  await connectDB();
  setupGracefulShutdown();

  app.listen(env.PORT, () => {
    console.log(`🚀 Expense Tracker API running on port ${env.PORT}`);
    console.log(`   CORS origin: ${env.CORS_ORIGIN}`);
    console.log(`   Environment: ${process.env.NODE_ENV || "development"}`);
  });
}

start().catch((error) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});
