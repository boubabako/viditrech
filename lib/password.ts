import { randomBytes, scryptSync, timingSafeEqual, createHash } from 'crypto';

const SCRYPT_N = 16384;
const SCRYPT_R = 8;
const SCRYPT_P = 1;
const KEY_LENGTH = 64;

export function randomToken(bytes = 32): string {
  return randomBytes(bytes).toString('base64url');
}

export function sha256(value: string): string {
  return createHash('sha256').update(value).digest('hex');
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('base64url');
  const hash = scryptSync(password, salt, KEY_LENGTH, {
    N: SCRYPT_N,
    r: SCRYPT_R,
    p: SCRYPT_P
  }).toString('base64url');

  return `scrypt$${SCRYPT_N}$${SCRYPT_R}$${SCRYPT_P}$${salt}$${hash}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  try {
    const [algorithm, n, r, p, salt, expected] = storedHash.split('$');
    if (algorithm !== 'scrypt' || !n || !r || !p || !salt || !expected) return false;

    const expectedBuffer = Buffer.from(expected, 'base64url');
    const actualBuffer = scryptSync(password, salt, expectedBuffer.length, {
      N: Number(n),
      r: Number(r),
      p: Number(p)
    });

    return actualBuffer.length === expectedBuffer.length && timingSafeEqual(actualBuffer, expectedBuffer);
  } catch {
    return false;
  }
}
