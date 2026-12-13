import { NextResponse } from 'next/server';
import { appendAudit } from '@/lib/audit';
import { clearSessionCookie, errorResponse, getAuth } from '@/lib/auth';
import { db } from '@/lib/db';

export async function POST() {
  try {
    const auth = await getAuth();
    if (auth) {
      await db.session.update({
        where: { id: auth.session.id },
        data: { revokedAt: new Date() }
      });
      await appendAudit({
        actorId: auth.user.id,
        action: 'DECONNEXION',
        entityType: 'User',
        entityId: auth.user.id
      });
    }

    const response = NextResponse.json({ ok: true });
    clearSessionCookie(response);
    return response;
  } catch (error) {
    return errorResponse(error);
  }
}
