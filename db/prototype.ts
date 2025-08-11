// backend/db/prototype.ts
import { eq } from "drizzle-orm";
import { dbClient, dbConn } from "@db/client.js";
import { todoTable } from "@db/schema.js";

async function insertData() {
  await dbClient.insert(todoTable).values({ todoText: "Finish reading" });
  await dbConn.end();
}

async function queryData() {
  const results = await dbClient.query.todoTable.findMany();
  console.log(results);
  await dbConn.end();
}

async function updateData() {
  const results = await dbClient.query.todoTable.findMany();
  if (results.length === 0) { await dbConn.end(); return; }

  const id = results[0].id;
  await dbClient.update(todoTable).set({ todoText: "AAA" }).where(eq(todoTable.id, id));
  await dbConn.end();
}

async function deleteData() {
  const results = await dbClient.query.todoTable.findMany();
  if (results.length === 0) { await dbConn.end(); return; }

  const id = results[0].id;
  await dbClient.delete(todoTable).where(eq(todoTable.id, id));
  await dbConn.end();
}

// เลือกอันที่จะลอง (เปิดคอมเมนต์อันเดียว)
// await insertData();
await queryData();
// await updateData();
// await deleteData();
