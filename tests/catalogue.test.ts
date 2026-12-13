import { describe, expect, it } from 'vitest';
import { slugify } from '@/lib/slug';
import { articleSchema, reapprovisionnementSchema } from '@/lib/validation';

describe('catalogue', () => {
  it('crée des slugs français lisibles', () => {
    expect(slugify('Robe été Élégance')).toBe('robe-ete-elegance');
    expect(slugify('Tee-shirt à motifs')).toBe('tee-shirt-a-motifs');
  });

  it('valide un article avec couleur et tailles', () => {
    const result = articleSchema.safeParse({
      nom: 'Robe Wax',
      description: 'Robe de soirée',
      prixVente: 25000,
      rayonId: 'rayon-1',
      couleurs: [
        {
          nomCouleur: 'Fuchsia',
          codeCouleur: '#B0125B',
          imageUrl: 'https://example.com/robe.jpg',
          ordre: 0,
          variantes: [{ taille: 'M', quantiteStock: 4 }]
        }
      ]
    });

    expect(result.success).toBe(true);
  });

  it('refuse un article sans couleur', () => {
    const result = articleSchema.safeParse({
      nom: 'Robe',
      prixVente: 10000,
      rayonId: 'rayon-1',
      couleurs: []
    });
    expect(result.success).toBe(false);
  });
});
