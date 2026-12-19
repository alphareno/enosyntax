import { desc } from "drizzle-orm";
import type { Db } from "./db/client.ts";
import { auditLogs } from "./db/schema.ts";
import { sanitizeMeta } from "./audit-sanitize.ts";

export type AuditActor = { id: string | null; email: string | null };

export async function writeAudit(
  db: Pick<Db, "insert">,
  entry: {
    actor: AuditActor;
    action: string;
    target?: string;
    meta?: unknown;
    ip?: string;
  },
): Promise<void> {
  await db.insert(auditLogs).values({
    userId: entry.actor.id,
    actorEmail: entry.actor.email,
    action: entry.action,
    target: entry.target ?? null,
    meta: sanitizeMeta(entry.meta),
    ip: entry.ip ?? null,
  });
}

export async function listAudit(db: Db, limit = 100) {
  return db.select().from(auditLogs).orderBy(desc(auditLogs.id)).limit(limit);
}
