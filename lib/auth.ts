import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { db } from './db';
import { randomToken, sha256 } from './password';
import { hasPermission, Permission } from './permissions';

export const SESSION_COOKIE = 'boutique_session';
const SESSION_DURATION_MS = 1000 * 60 * 60 * 12;

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
  }
}

export async function createSession(userId: string, ip?: string | null, userAgent?: string | null) {
  const token = randomToken(32);
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);
  const session = await db.session.create({
    data: {
      tokenHash: sha256(token),
      userId,
      ip: ip ?? null,
      userAgent: userAgent ?? null,
      expiresAt
    }
  });

  return { token, session };
}

export function setSessionCookie(response: NextResponse, token: string, expiresAt: Date) {
  response.cookies.set({
    name: SESSION_COOKIE,
    value: token,
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    expires: expiresAt
  });
}

export function clearSessionCookie(response: NextResponse) {
  response.cookies.set({
    name: SESSION_COOKIE,
    value: '',
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 0
  });
}

export async function getAuth() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const session = await db.session.findUnique({
    where: { tokenHash: sha256(token) },
    include: { user: true }
  });

  if (!session || session.revokedAt || session.expiresAt <= new Date()) return null;
  if (!session.user.actif || session.user.deletedAt) return null;

  db.session
    .update({ where: { id: session.id }, data: { lastUsedAt: new Date() } })
    .catch(() => undefined);

  return { session, user: session.user };
}

export async function requireApiAuth(permission?: Permission) {
  const auth = await getAuth();
  if (!auth) throw new ApiError(401, 'Authentification requise');
  if (permission && !hasPermission(auth.user.role, permission)) throw new ApiError(403, 'Accès refusé');
  return auth;
}

export function errorResponse(error: unknown) {
  if (error instanceof ApiError) {
    return NextResponse.json({ erreur: error.message }, { status: error.status });
  }

  console.error(error);
  return NextResponse.json({ erreur: 'Erreur interne du serveur' }, { status: 500 });
}
