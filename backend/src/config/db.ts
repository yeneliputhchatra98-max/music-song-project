import fs from "fs";
import mysql, { type SslOptions } from "mysql2/promise";
import { env } from "./env";

const isProduction = env.NODE_ENV === "production";

function resolveSslCa(rawCa?: string): string | undefined {
  if (!rawCa) return undefined;

  const trimmed = rawCa.trim();
  if (!trimmed) return undefined;

  if (trimmed.includes("-----BEGIN")) {
    return trimmed.replace(/\\n/g, "\n");
  }

  if (fs.existsSync(trimmed)) {
    return fs.readFileSync(trimmed, "utf8");
  }

  return trimmed.replace(/\\n/g, "\n");
}

function buildSslOptions(): SslOptions | undefined {
  if (!isProduction) return undefined;

  const ca = resolveSslCa(env.DB_SSL_CA);
  return {
    minVersion: "TLSv1.2",
    rejectUnauthorized: true,
    ...(ca ? { ca } : {}),
  };
}

const ssl = buildSslOptions();

export const pool = mysql.createPool({
  host: env.DB_HOST,
  port: env.DB_PORT,
  user: env.DB_USER,
  password: env.DB_PASSWORD,
  database: env.DB_NAME,

  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  connectTimeout: 15000,
  charset: "utf8mb4",

  ...(ssl ? { ssl } : {}),
});

export async function testDatabaseConnection(): Promise<void> {
  const connection = await pool.getConnection();

  try {
    await connection.ping();
    console.log("MySQL Connected Successfully");
  } finally {
    connection.release();
  }
}

export async function closeDatabasePool(): Promise<void> {
  await pool.end();
}
