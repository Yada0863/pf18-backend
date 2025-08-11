// backend/db/client.ts
import { drizzle } from "drizzle-orm/postgres-js";
import * as schema from "@db/schema.js";
import postgres from "postgres";
import { connectionString } from "@db/utils.js";

// postgres-js connection (pool)
export const dbConn = postgres(connectionString);

// Drizzle client + schema binding (จะได้ใช้ dbClient.query.todoTable ได้)
export const dbClient = drizzle(dbConn, { schema, logger: true });

// เผื่อโค้ดบางจุด import เป็นชื่อ db
export const db = dbClient;
