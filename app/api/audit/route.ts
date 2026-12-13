import { NextResponse } from 'next/server';
import { errorResponse, requireApiAuth } from '@/lib/auth';
import { db } from '@/lib/db';

export async function GET() {
  try {
    await requireApiAuth('TABLEAU_BORD_ET_AUDIT');
    const logs = await db.auditLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 100,
      include: {
        actor: {
          select: { id: true, nom: true, email: true, role: true }
        }
      }
    });
    return NextResponse.json({ audit: logs });
  } catch (error) {
    return errorResponse(error);
  }
}
