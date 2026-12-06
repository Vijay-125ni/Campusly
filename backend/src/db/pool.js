import mysql from "mysql2";

const mysqlPool = mysql.createPool({
  host: process.env.TIDB_HOST || process.env.DB_HOST,
  port: Number(process.env.TIDB_PORT || process.env.DB_PORT || (process.env.TIDB_HOST ? 4000 : 3306)),
  user: process.env.TIDB_USER || process.env.DB_USER,
  password: process.env.TIDB_PASSWORD || process.env.DB_PASSWORD,
  database: process.env.TIDB_DATABASE || process.env.DB_NAME,
  ssl: process.env.TIDB_ENABLE_SSL === "true" ? { minVersion: "TLSv1.2" } : undefined,
  waitForConnections: true,
  connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || (process.env.VERCEL ? 3 : 10)),
  queueLimit: 0,
  charset: "utf8mb4",
});

if (process.env.VERCEL) {
  const { attachDatabasePool } = await import("@vercel/functions");
  attachDatabasePool(mysqlPool);
}

const pool = mysqlPool.promise();

export default pool;
