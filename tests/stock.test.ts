import { readFileSync } from 'fs';
import path from 'path';
import { describe, expect, it } from 'vitest';
import { reapprovisionnementSchema } from '@/lib/validation';

describe('réapprovisionnement', () => {
  it('refuse une quantité nulle ou négative', () => {
    expect(reapprovisionnementSchema.safeParse({ varianteId: 'v1', quantite: 0 }).success).toBe(false);
    expect(reapprovisionnementSchema.safeParse({ varianteId: 'v1', quantite: -3 }).success).toBe(false);
  });

  it('accepte une quantité positive', () => {
    expect(reapprovisionnementSchema.safeParse({ varianteId: 'v1', quantite: 12 }).success).toBe(true);
  });

  it('conserve un QR permanent unique par variante dans le schéma', () => {
    const schema = readFileSync(path.join(process.cwd(), 'prisma/schema.prisma'), 'utf8');
    expect(schema).toContain('qrToken           String         @unique');
  });
});
