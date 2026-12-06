import "dotenv/config";
import pool from "./db/pool.js";
import { createApp } from "./app.js";

const app = createApp(pool);
export default app;

if (!process.env.VERCEL) {
  const port = Number(process.env.API_PORT || process.env.PORT || 3001);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("API_PORT must be a valid TCP port between 1 and 65535.");
  }

  try {
    await pool.execute("SELECT 1");
    console.log("MySQL database connection verified.");
  } catch (error) {
    console.error("Could not connect to MySQL. Check that MySQL is running and backend/.env is configured.", error.message);
    await pool.end();
    process.exitCode = 1;
  }

  if (process.exitCode !== 1) {
    const server = app.listen(port, () => {
      console.log(`Student Management API listening at http://localhost:${port}`);
    });

    async function shutdown(signal) {
      console.log(`${signal} received. Shutting down API.`);
      server.close(async (error) => {
        if (error) {
          console.error("Could not close the HTTP server cleanly.", error);
          process.exitCode = 1;
        }
        await pool.end();
      });
    }

    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));
  }
}
