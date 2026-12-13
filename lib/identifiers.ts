import { randomBytes } from 'crypto';

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function code(taille = 6) {
  return [...randomBytes(taille)].map((octet) => ALPHABET[octet % ALPHABET.length]).join('');
}

export function numeroCommande() {
  return `CMD-${code()}`;
}

export function numeroVente() {
  return `VTE-${code()}`;
}
