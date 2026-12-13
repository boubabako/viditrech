import { readFileSync } from 'fs';
import path from 'path';
import { describe, expect, it } from 'vitest';
import { publicUserSnapshot } from '@/lib/audit';

describe('audit', () => {
  it('contient une contrainte SQL en ajout seul', () => {
    const migration = readFileSync(
      path.join(process.cwd(), 'prisma/migrations/20261212000000_init/migration.sql'),
      'utf8'
    );

    expect(migration).toContain('BEFORE UPDATE OR DELETE ON "AuditLog"');
    expect(migration).toContain('BEFORE TRUNCATE ON "AuditLog"');
  });

  it('ne retourne aucun haché dans un instantané utilisateur', () => {
    const snapshot = publicUserSnapshot({
      id: 'u1',
      nom: 'Admin',
      email: 'admin@example.com',
      role: 'ADMINISTRATEUR',
      actif: true
    });

    expect(snapshot).not.toHaveProperty('passwordHash');
    expect(JSON.stringify(snapshot)).not.toContain('passwordHash');
  });
});
