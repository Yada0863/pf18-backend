// src/index.ts
import "dotenv/config";
import express, { type ErrorRequestHandler } from "express";
import morgan from "morgan";
import helmet from "helmet";
import cors from "cors";
import Debug from "debug";
import { db } from "@db/client.js";
import { todoTable } from "@db/schema.js";
import { eq } from "drizzle-orm";

const debug = Debug("pf-backend");
const app = express();

app.use(morgan("dev"));
app.use(helmet());
// ใช้ proxy ของ Vite => ปิด CORS ฝั่งนี้ไว้ได้
app.use(cors({ origin: false }));
app.use(express.json());

// GET all
app.get("/todo", async (_req, res, next) => {
  try {
    const rows = await db.select().from(todoTable);
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// POST create (ฟิลด์ครบ)
app.post("/todo", async (req, res, next) => {
  try {
    const {
      todoText,
      category = "งาน",
      priority = "medium",
      deadline = null,
      color = null,
      isDone = false,
    } = req.body ?? {};
    if (!todoText || typeof todoText !== "string") throw new Error("Empty todoText");

    const [row] = await db.insert(todoTable)
      .values({ todoText, category, priority, deadline, color, isDone })
      .returning();

    res.json({ msg: "Insert successfully", data: row });
  } catch (err) {
    next(err);
  }
});

// PUT create (แบบอาจารย์)
app.put("/todo", async (req, res, next) => {
  try {
    const todoText = (req.body?.todoText ?? "").trim();
    if (!todoText) throw new Error("Empty todoText");
    const [row] = await db.insert(todoTable).values({ todoText }).returning();
    res.json({ msg: "Insert successfully", data: row });
  } catch (err) {
    next(err);
  }
});

// PATCH update (แก้ข้อความ/สลับ isDone)
app.patch("/todo", async (req, res, next) => {
  try {
    const id = Number(req.body?.id ?? 0);
    const hasText = typeof req.body?.todoText === "string";
    const hasDone = typeof req.body?.isDone === "boolean";
    if (!id || (!hasText && !hasDone)) throw new Error("Require id and todoText or isDone");

    const exist = await db.select().from(todoTable).where(eq(todoTable.id, id));
    if (exist.length === 0) throw new Error("Invalid id");

    const setObj: Partial<typeof todoTable.$inferInsert> = {};
    if (hasText) setObj.todoText = req.body.todoText;
    if (hasDone) setObj.isDone = req.body.isDone;

    const [row] = await db.update(todoTable).set(setObj).where(eq(todoTable.id, id)).returning();
    res.json({ msg: "Update successfully", data: row });
  } catch (err) {
    next(err);
  }
});

// DELETE by id
app.delete("/todo", async (req, res, next) => {
  try {
    const id = Number(req.body?.id ?? 0);
    if (!id) throw new Error("Empty id");

    const exist = await db.select().from(todoTable).where(eq(todoTable.id, id));
    if (exist.length === 0) throw new Error("Invalid id");

    await db.delete(todoTable).where(eq(todoTable.id, id));
    res.json({ msg: "Delete successfully", data: { id } });
  } catch (err) {
    next(err);
  }
});

// ลบทั้งหมด (ใช้กับ Cypress)
app.post("/todo/all", async (_req, res, next) => {
  try {
    await db.delete(todoTable);
    res.json({ msg: "Delete all rows successfully", data: {} });
  } catch (err) {
    next(err);
  }
});

// error handler
const jsonErrorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  debug(err?.message || err);
  res.status(500).send({
    message: err?.message || "Internal Server Error",
    type: err?.name || "Error",
    stack: err?.stack,
  });
};
app.use(jsonErrorHandler);

const PORT = Number(process.env.PORT ?? 3000);
app.listen(PORT, () => {
  debug(`Listening on port ${PORT}: http://localhost:${PORT}`);
});
