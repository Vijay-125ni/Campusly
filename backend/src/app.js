import express from "express";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import pool from "./db/pool.js";
import { createStudentsRouter } from "./routes/students.js";

export function createApp(pool) {
  const app = express();
  const frontendDirectory = fileURLToPath(new URL("../../frontend/dist", import.meta.url));
  const frontendIndex = fileURLToPath(new URL("../../frontend/dist/index.html", import.meta.url));
  const allowedOrigins = new Set(
    (process.env.FRONTEND_ORIGINS || "").split(",").map((origin) => origin.trim()).filter(Boolean),
  );

  app.disable("x-powered-by");
  app.use(express.json({ limit: "1mb" }));
  app.use((req, res, next) => {
    const origin = req.get("origin");
    if (origin && allowedOrigins.has(origin)) {
      res.setHeader("Access-Control-Allow-Origin", origin);
      res.setHeader("Vary", "Origin");
      res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
      res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    }
    if (req.method === "OPTIONS") {
      return res.sendStatus(!origin || allowedOrigins.has(origin) ? 204 : 403);
    }
    return next();
  });
  if (existsSync(frontendIndex)) app.use(express.static(frontendDirectory));

  app.get("/api/health", async (_req, res) => {
    await pool.execute("SELECT 1");
    return res.json({ status: "ok", database: "connected" });
  });

  app.use("/api/students", createStudentsRouter(pool));

  app.use((req, res) => {
    if (req.method === "GET" && !req.path.startsWith("/api") && existsSync(frontendIndex)) {
      return res.sendFile(frontendIndex);
    }
    return res.status(404).json({ error: `Route not found: ${req.method} ${req.path}` });
  });

  app.use((error, _req, res, _next) => {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ error: "A student with that student ID or email address already exists." });
    }
    if (error.type === "entity.parse.failed") {
      return res.status(400).json({ error: "Request body must contain valid JSON." });
    }

    console.error("API request failed:", error);
    return res.status(500).json({ error: "An unexpected server error occurred." });
  });

  return app;
}

const app = createApp(pool);
export default app;
