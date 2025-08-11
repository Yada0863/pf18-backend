import 'dotenv/config';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema.js'; // ให้ drizzle เห็น schema (optional แต่ดี)

const {
  POSTGRES_HOST = 'localhost',
  POSTGRES_PORT = '5432',
  POSTGRES_DB = 'mydb',
  POSTGRES_APP_USER = 'appuser',
  POSTGRES_APP_PASSWORD = '5678',
} = process.env as Record<string, string>;

const url = `postgres://${POSTGRES_APP_USER}:${POSTGRES_APP_PASSWORD}@${POSTGRES_HOST}:${POSTGRES_PORT}/${POSTGRES_DB}`;

export const client = postgres(url, { max: 10 });
export const db = drizzle(client, { schema }); // <- export ชื่อ db ให้ index.ts ใช้

export async function closeDb() {
  await client.end({ timeout: 5 });
}
