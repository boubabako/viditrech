import { describe, expect, it } from 'vitest';
import { hasPermission, PERMISSIONS } from '@/lib/permissions';

describe('matrice des droits', () => {
  it('autorise la caissière sur caisse, commandes, articles et stock', () => {
    expect(hasPermission('CAISSIERE', 'CAISSE_ET_COMMANDES')).toBe(true);
    expect(hasPermission('CAISSIERE', 'ARTICLES_STOCK_ETIQUETTES')).toBe(true);
  });

  it('refuse la gestion des comptes à une caissière, même par URL directe', () => {
    expect(hasPermission('CAISSIERE', 'ADMINISTRATION')).toBe(false);
    expect(PERMISSIONS.ADMINISTRATION).not.toContain('CAISSIERE');
  });

  it('donne au patron le tableau de bord sans administration', () => {
    expect(hasPermission('PATRON', 'TABLEAU_BORD_ET_AUDIT')).toBe(true);
    expect(hasPermission('PATRON', 'ADMINISTRATION')).toBe(false);
  });

  it('donne tous les droits métier à l’administrateur', () => {
    for (const permission of Object.keys(PERMISSIONS) as Array<keyof typeof PERMISSIONS>) {
      expect(hasPermission('ADMINISTRATEUR', permission)).toBe(true);
    }
  });
});
