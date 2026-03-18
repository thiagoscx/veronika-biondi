/**
 * SQLite — persistência de planos de stories.
 * Arquivo em DB_PATH (default /data/plans.db no Docker).
 * Na primeira execução, os planos são semeados a partir dos dados estáticos.
 */
import path from "path";
import fs from "fs";
import type { StoryPlan } from "@/types/storyPlan";

const DB_PATH = process.env.DB_PATH ?? path.join(process.cwd(), "data", "plans.db");

let _db: import("better-sqlite3").Database | null = null;

function getDb() {
  if (_db) return _db;

  // Garantir que o diretório existe
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

  const Database = require("better-sqlite3") as typeof import("better-sqlite3");
  _db = new Database(DB_PATH);

  _db.exec(`
    CREATE TABLE IF NOT EXISTS story_plans (
      id TEXT PRIMARY KEY,
      client_id TEXT NOT NULL,
      data TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_client ON story_plans(client_id);
  `);

  return _db;
}

export function dbGetPlansByClient(clientId: string): StoryPlan[] {
  const db = getDb();
  const rows = db.prepare("SELECT data FROM story_plans WHERE client_id = ? ORDER BY json_extract(data, '$.date'), json_extract(data, '$.time')").all(clientId) as { data: string }[];
  return rows.map((r) => JSON.parse(r.data) as StoryPlan);
}

export function dbGetPlanById(id: string, clientId: string): StoryPlan | null {
  const db = getDb();
  const row = db.prepare("SELECT data FROM story_plans WHERE id = ? AND client_id = ?").get(id, clientId) as { data: string } | undefined;
  if (!row) return null;
  return JSON.parse(row.data) as StoryPlan;
}

export function dbSeedPlans(plans: StoryPlan[]): void {
  const db = getDb();
  const insert = db.prepare(`
    INSERT OR IGNORE INTO story_plans (id, client_id, data)
    VALUES (?, ?, ?)
  `);
  const seedMany = db.transaction((ps: StoryPlan[]) => {
    for (const p of ps) insert.run(p.id, p.clientId, JSON.stringify(p));
  });
  seedMany(plans);
}

export function dbUpsertPlan(plan: StoryPlan): void {
  const db = getDb();
  db.prepare(`
    INSERT INTO story_plans (id, client_id, data, updated_at)
    VALUES (?, ?, ?, datetime('now'))
    ON CONFLICT(id) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at
  `).run(plan.id, plan.clientId, JSON.stringify(plan));
}

export function dbInsertPlans(plans: StoryPlan[]): void {
  const db = getDb();
  const insert = db.prepare(`
    INSERT OR REPLACE INTO story_plans (id, client_id, data, updated_at)
    VALUES (?, ?, ?, datetime('now'))
  `);
  const insertMany = db.transaction((ps: StoryPlan[]) => {
    for (const p of ps) insert.run(p.id, p.clientId, JSON.stringify(p));
  });
  insertMany(plans);
}

export function dbCountByClient(clientId: string): number {
  const db = getDb();
  const row = db.prepare("SELECT COUNT(*) as n FROM story_plans WHERE client_id = ?").get(clientId) as { n: number };
  return row.n;
}
