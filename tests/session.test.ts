import { NextResponse } from 'next/server';
import { describe, expect, it } from 'vitest';
import { ApiError, clearSessionCookie, errorResponse, SESSION_COOKIE, setSessionCookie } from '@/lib/auth';
import { randomToken } from '@/lib/password';

describe('cookies de session', () => {
  it('utilise un cookie httpOnly et SameSite=Lax', () => {
    const response = NextResponse.json({ ok: true });
    setSessionCookie(response, randomToken(), new Date(Date.now() + 60_000));

    const cookie = response.headers.get('set-cookie') ?? '';
    expect(cookie).toContain(`${SESSION_COOKIE}=`);
    expect(cookie).toContain('HttpOnly');
    expect(cookie.toLowerCase()).toContain('samesite=lax');
  });

  it('révoque le cookie à la déconnexion', () => {
    const response = NextResponse.json({ ok: true });
    clearSessionCookie(response);

    const cookie = response.headers.get('set-cookie') ?? '';
    expect(cookie).toContain(`${SESSION_COOKIE}=`);
    expect(cookie.toLowerCase()).toContain('max-age=0');
  });

  it('retourne le bon statut pour un refus serveur', () => {
    const response = errorResponse(new ApiError(403, 'Accès refusé'));
    expect(response.status).toBe(403);
  });
});
