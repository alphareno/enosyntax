import { eq, sql } from "drizzle-orm";
import type { Db } from "../db/client.ts";
import { adminUsers } from "../db/schema.ts";
import { hashPassword, validatePasswordStrength } from "./password.ts";

export const ROLES = ["owner", "editor"] as const;
export type Role = (typeof ROLES)[number];

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function createUser(
  db: Db,
  input: { email: string; password: string; role: Role },
) {
  const email = normalizeEmail(input.email);
  if (!isValidEmail(email)) throw new Error("Invalid email");
  const weak = validatePasswordStrength(input.password);
  if (weak) throw new Error(weak);
  if (!ROLES.includes(input.role)) throw new Error("Invalid role");
  const passwordHash = await hashPassword(input.password);
  const [row] = await db
    .insert(adminUsers)
    .values({ email, passwordHash, role: input.role })
    .returning({ id: adminUsers.id, email: adminUsers.email, role: adminUsers.role });
  return row;
}

export async function findUserByEmail(db: Db, email: string) {
  const [row] = await db
    .select()
    .from(adminUsers)
    .where(eq(adminUsers.email, normalizeEmail(email)))
    .limit(1);
  return row ?? null;
}

export async function countUsers(db: Db): Promise<number> {
  const [r] = await db.select({ n: sql<number>`count(*)::int` }).from(adminUsers);
  return r.n;
}
