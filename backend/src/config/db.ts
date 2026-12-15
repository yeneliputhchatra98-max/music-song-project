import mysql from "mysql2/promise";
import { env } from "./env";

const isProduction = env.NODE_ENV === "production";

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

  ...(isProduction && {
    ssl: {
      minVersion: "TLSv1.2",
      rejectUnauthorized: true,
    },
  }),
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
