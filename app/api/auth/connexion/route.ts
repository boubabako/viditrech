import { NextRequest, NextResponse } from 'next/server';
import { appendAudit } from '@/lib/audit';
import { createSession, errorResponse, setSessionCookie } from '@/lib/auth';
import { db } from '@/lib/db';
import { verifyPassword } from '@/lib/password';
import { ROLE_LABELS } from '@/lib/permissions';
import { loginSchema } from '@/lib/validation';

const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILURES = 5;

function clientIp(request: NextRequest) {
  return request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || null;
}

export async function POST(request: NextRequest) {
  try {
    const body = loginSchema.safeParse(await request.json().catch(() => null));
    if (!body.success) {
      return NextResponse.json({ erreur: 'Email ou mot de passe invalide' }, { status: 400 });
    }

    const { email, password } = body.data;
    const ip = clientIp(request);
    const since = new Date(Date.now() - WINDOW_MS);
    const failureWhere = ip ? { OR: [{ email }, { ip }] } : { email };

    const failures = await db.loginAttempt.count({
      where: {
        ...failureWhere,
        success: false,
        createdAt: { gte: since }
      }
    });

    if (failures >= MAX_FAILURES) {
      return NextResponse.json(
        { erreur: 'Trop de tentatives. Réessayez dans 15 minutes.' },
        { status: 429 }
      );
    }

    const user = await db.user.findUnique({ where: { email } });
    const valid = Boolean(
      user && !user.deletedAt && user.actif && verifyPassword(password, user.passwordHash)
    );

    await db.loginAttempt.create({
      data: { email, ip, success: valid }
    });

    if (!valid || !user) {
      return NextResponse.json({ erreur: 'Email ou mot de passe incorrect' }, { status: 401 });
    }

    const { token, session } = await createSession(
      user.id,
      ip,
      request.headers.get('user-agent')
    );

    await appendAudit({
      actorId: user.id,
      action: 'CONNEXION_REUSSIE',
      entityType: 'User',
      entityId: user.id
    });

    const response = NextResponse.json({
      utilisateur: {
        id: user.id,
        nom: user.nom,
        email: user.email,
        role: user.role,
        roleLabel: ROLE_LABELS[user.role]
      }
    });
    setSessionCookie(response, token, session.expiresAt);
    return response;
  } catch (error) {
    return errorResponse(error);
  }
}
