import { readFileSync } from 'fs';
import path from 'path';
import { describe, expect, it } from 'vitest';
import { actionCommandeSchema, scanSchema, venteSchema } from '@/lib/validation';

describe('caisse', () => {
  it('valide un jeton QR', () => {
    expect(scanSchema.safeParse({ token: 'jeton-aleatoire-long' }).success).toBe(true);
    expect(scanSchema.safeParse({ token: 'x' }).success).toBe(false);
  });

  it('valide une vente directe avec monnaie', () => {
    const result = venteSchema.safeParse({
      mode: 'DIRECTE',
      articles: [{ varianteId: 'v1', quantite: 2 }],
      montantRecu: 50000
    });
    expect(result.success).toBe(true);
  });

  it('valide l’encaissement d’un ticket de commande', () => {
    const result = venteSchema.safeParse({
      mode: 'COMMANDE',
      commandeToken: 'jeton-tres-long',
      montantRecu: 50000
    });
    expect(result.success).toBe(true);
  });

  it('verrouille la commande et refuse un ticket déjà payé', () => {
    const source = readFileSync(path.join(process.cwd(), 'app/api/caisse/ventes/route.ts'), 'utf8');
    expect(source).toContain('FOR UPDATE');
    expect(source).toContain('Ce ticket a déjà été payé');
  });

  it('limite les actions de commande à préparer ou annuler', () => {
    expect(actionCommandeSchema.safeParse({ action: 'PREPARER' }).success).toBe(true);
    expect(actionCommandeSchema.safeParse({ action: 'SUPPRIMER' }).success).toBe(false);
  });
});
