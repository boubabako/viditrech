import { Prisma, PrismaClient } from '@prisma/client';
import { db } from './db';

const SENSITIVE_KEYS = new Set(['passwordhash', 'tokenhash', 'secret', 'password', 'motdepasse', 'qrtoken', 'clienttelephone']);

function sanitizeAuditValue(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sanitizeAuditValue);
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([key, entry]) => [
        key,
        SENSITIVE_KEYS.has(key.toLowerCase()) ? '[MASQUÉ]' : sanitizeAuditValue(entry)
      ])
    );
  }
  return value;
}

export async function appendAudit(
  input: {
    actorId?: string | null;
    action: string;
    entityType: string;
    entityId?: string | null;
    before?: unknown;
    after?: unknown;
  },
  tx: Prisma.TransactionClient | PrismaClient = db
) {
  return tx.auditLog.create({
    data: {
      actorId: input.actorId ?? null,
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId ?? null,
      beforeJson: input.before === undefined ? undefined : (sanitizeAuditValue(input.before) as Prisma.InputJsonValue),
      afterJson: input.after === undefined ? undefined : (sanitizeAuditValue(input.after) as Prisma.InputJsonValue)
    }
  });
}

export function publicUserSnapshot(user: {
  id: string;
  nom: string;
  email: string;
  role: string;
  actif: boolean;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date | null;
}) {
  return {
    id: user.id,
    nom: user.nom,
    email: user.email,
    role: user.role,
    actif: user.actif,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    deletedAt: user.deletedAt
  };
}
