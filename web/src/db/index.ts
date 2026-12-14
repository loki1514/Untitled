import "server-only";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

// node-postgres works against both local Postgres and Neon (use Neon's pooled connection string).
const g = globalThis as unknown as { __gamePool?: Pool };
const pool =
  g.__gamePool ??
  new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 5,
    ssl: process.env.DATABASE_URL?.includes("sslmode=require") ? { rejectUnauthorized: false } : undefined,
  });
if (process.env.NODE_ENV !== "production") g.__gamePool = pool;

export const db = drizzle(pool, { schema });
export { schema };
