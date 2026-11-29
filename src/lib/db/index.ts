import fs from "node:fs";
import path from "node:path";
import { randomBytes } from "node:crypto";
import Database from "better-sqlite3";
import { hashPassword } from "@/lib/password";

const SCHEMA = `
CREATE TABLE IF NOT EXISTS profile (
  id INTEGER PRIMARY KEY,
  name TEXT,
  avatar TEXT,
  bio TEXT,
  title TEXT,
  location TEXT,
  email TEXT,
  github TEXT,
  gitee TEXT,
  website TEXT,
  twitter TEXT,
  weibo TEXT,
  juejin TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL DEFAULT '',
  code TEXT NOT NULL DEFAULT '',
  type INTEGER NOT NULL DEFAULT 1,
  sort INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS articles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL DEFAULT '',
  summary TEXT NOT NULL DEFAULT '',
  content TEXT NOT NULL DEFAULT '',
  cover TEXT NOT NULL DEFAULT '',
  category_id INTEGER,
  author TEXT NOT NULL DEFAULT '',
  read_time INTEGER,
  views INTEGER NOT NULL DEFAULT 0,
  is_recommend INTEGER NOT NULL DEFAULT 0,
  is_top INTEGER NOT NULL DEFAULT 0,
  status INTEGER NOT NULL DEFAULT 1,
  create_time TEXT NOT NULL DEFAULT (datetime('now')),
  update_time TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_articles_create_time ON articles (create_time);

CREATE TABLE IF NOT EXISTS works (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  cover TEXT NOT NULL DEFAULT '',
  images TEXT NOT NULL DEFAULT '',
  category_id INTEGER,
  link TEXT NOT NULL DEFAULT '',
  github TEXT NOT NULL DEFAULT '',
  is_recommend INTEGER NOT NULL DEFAULT 0,
  sort INTEGER NOT NULL DEFAULT 0,
  create_time TEXT NOT NULL DEFAULT (datetime('now')),
  update_time TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS admins (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  admin_id INTEGER NOT NULL REFERENCES admins (id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
`;

export const DB_PATH = process.env.DATABASE_PATH
  ? path.resolve(process.env.DATABASE_PATH)
  : path.join(process.cwd(), "data", "oaken.db");

function seedAdmin(database: Database.Database) {
  const row = database
    .prepare("SELECT COUNT(*) AS count FROM admins")
    .get() as { count: number };
  if (row.count > 0) return;

  const username = process.env.ADMIN_USERNAME?.trim() || "admin";
  const generated = !process.env.ADMIN_PASSWORD;
  const password =
    process.env.ADMIN_PASSWORD || randomBytes(9).toString("base64url");

  database
    .prepare("INSERT INTO admins (username, password_hash) VALUES (?, ?)")
    .run(username, hashPassword(password));

  const file = path.join(path.dirname(DB_PATH), ".admin-password");
  fs.writeFileSync(
    file,
    `username: ${username}\npassword: ${password}\n`,
    { mode: 0o600 },
  );
  console.log(
    `[oaken] 已创建管理员「${username}」，初始密码已写入 ${file}。登录后可在后台修改密码。`,
  );
}

function open(): Database.Database {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

  const database = new Database(DB_PATH);
  database.pragma("journal_mode = WAL");
  database.pragma("foreign_keys = ON");
  database.exec(SCHEMA);
  database.exec("INSERT OR IGNORE INTO profile (id) VALUES (1)");
  seedAdmin(database);

  return database;
}

const globalForDb = globalThis as unknown as {
  oakenDb?: Database.Database;
};

export const db = globalForDb.oakenDb ?? (globalForDb.oakenDb = open());
