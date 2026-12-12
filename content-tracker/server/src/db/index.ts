import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { sql } from "drizzle-orm";

import { env } from "../config/env.js";
import * as schema from "./schema.js";

const client = neon(env.DATABASE_URL);

export const db = drizzle(client, {
  schema,
});

export async function connectDB() {
  await db.execute(sql`SELECT 1`);

  console.log("Neon PostgreSQL connected successfully");
}