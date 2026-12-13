import { describe, expect, it } from 'vitest';
import { numeroCommande } from '@/lib/identifiers';
import { commandeSchema, telephoneIvoirienSchema } from '@/lib/validation';

const baseCommande = {
  clientNom: 'Awa Koné',
  clientTelephone: '+2250701020304',
  mode: 'RETRAIT',
  articles: [{ varianteId: 'variante-1', quantite: 2 }]
};

describe('commande publique', () => {
  it('normalise un téléphone ivoirien à +225 suivi de 10 chiffres', () => {
    expect(telephoneIvoirienSchema.parse('07 01 02 03 04')).toBe('+2250701020304');
    expect(telephoneIvoirienSchema.parse('+225 07 01 02 03 04')).toBe('+2250701020304');
  });

  it('refuse un téléphone incomplet', () => {
    expect(telephoneIvoirienSchema.safeParse('070102030').success).toBe(false);
  });

  it('n’exige pas d’adresse pour un retrait', () => {
    expect(commandeSchema.safeParse(baseCommande).success).toBe(true);
  });

  it('exige une adresse pour une livraison', () => {
    const result = commandeSchema.safeParse({ ...baseCommande, mode: 'LIVRAISON' });
    expect(result.success).toBe(false);

    const avecAdresse = commandeSchema.safeParse({
      ...baseCommande,
      mode: 'LIVRAISON',
      adresse: 'Cocody, Abidjan'
    });
    expect(avecAdresse.success).toBe(true);
  });

  it('génère des numéros uniques', () => {
    expect(numeroCommande()).not.toBe(numeroCommande());
    expect(numeroCommande()).toMatch(/^CMD-[A-Z2-9]{6}$/);
  });
});
