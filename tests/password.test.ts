import { describe, expect, it } from 'vitest';
import { hashPassword, randomToken, sha256, verifyPassword } from '@/lib/password';

describe('mots de passe et jetons', () => {
  it('hache puis vérifie un mot de passe', () => {
    const hash = hashPassword('mot-de-passe-tres-long');

    expect(hash.startsWith('scrypt$')).toBe(true);
    expect(verifyPassword('mot-de-passe-tres-long', hash)).toBe(true);
    expect(verifyPassword('autre-mot-de-passe', hash)).toBe(false);
  });

  it('produit des hachés et jetons non prévisibles', () => {
    expect(hashPassword('meme-mot-de-passe')).not.toBe(hashPassword('meme-mot-de-passe'));
    expect(randomToken()).not.toBe(randomToken());
  });

  it('ne stocke pas le jeton de session en clair', () => {
    const token = randomToken();
    const hash = sha256(token);

    expect(hash).not.toBe(token);
    expect(hash).toMatch(/^[a-f0-9]{64}$/);
  });
});
