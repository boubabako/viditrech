import { describe, expect, it } from 'vitest';
import { createUserSchema, loginSchema } from '@/lib/validation';

describe('validation serveur', () => {
  it('normalise l’email de connexion', () => {
    const result = loginSchema.parse({ email: '  ADMIN@BOUTIQUE.LOCAL ', password: 'x' });
    expect(result.email).toBe('admin@boutique.local');
  });

  it('exige un mot de passe d’au moins 12 caractères pour un compte', () => {
    const result = createUserSchema.safeParse({
      nom: 'Caissière',
      email: 'caisse@example.com',
      role: 'CAISSIERE',
      password: 'trop-court'
    });

    expect(result.success).toBe(false);
  });

  it('refuse un rôle inconnu', () => {
    const result = createUserSchema.safeParse({
      nom: 'Compte',
      email: 'compte@example.com',
      role: 'SUPER_ADMIN',
      password: 'mot-de-passe-assez-long'
    });

    expect(result.success).toBe(false);
  });
});
