import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";

export const SESSION_COOKIE = "oaken_session";
const SESSION_DAYS = 30;

export type AdminSession = {
  adminId: number;
  username: string;
  token: string;
};

type AdminRow = {
  id: number;
  username: string;
  password_hash: string;
};

type SessionRow = {
  token: string;
  admin_id: number;
  expires_at: string;
  username: string;
};

export function findAdmin(username: string): AdminRow | null {
  const row = db
    .prepare("SELECT id, username, password_hash FROM admins WHERE username = ?")
    .get(username) as AdminRow | undefined;
  return row ?? null;
}

export async function createSession(adminId: number): Promise<void> {
  db.prepare("DELETE FROM sessions WHERE expires_at < datetime('now')").run();

  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86_400_000);

  db.prepare(
    "INSERT INTO sessions (token, admin_id, expires_at) VALUES (?, ?, ?)",
  ).run(token, adminId, expiresAt.toISOString());

  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

export async function getSession(): Promise<AdminSession | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const row = db
    .prepare(
      `SELECT s.token, s.admin_id, s.expires_at, a.username
       FROM sessions s JOIN admins a ON a.id = s.admin_id
       WHERE s.token = ?`,
    )
    .get(token) as SessionRow | undefined;

  if (!row) return null;

  if (new Date(row.expires_at).getTime() < Date.now()) {
    db.prepare("DELETE FROM sessions WHERE token = ?").run(token);
    return null;
  }

  return { adminId: row.admin_id, username: row.username, token: row.token };
}

export async function requireAdmin(): Promise<AdminSession> {
  const session = await getSession();
  if (!session) redirect("/admin/login");
  return session;
}

export async function destroySession(): Promise<void> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;

  if (token) {
    db.prepare("DELETE FROM sessions WHERE token = ?").run(token);
  }

  store.delete(SESSION_COOKIE);
}

export function updatePassword(adminId: number, passwordHash: string): void {
  db.prepare("UPDATE admins SET password_hash = ? WHERE id = ?").run(
    passwordHash,
    adminId,
  );
  db.prepare("DELETE FROM sessions WHERE admin_id = ?").run(adminId);
}
