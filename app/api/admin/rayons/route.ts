import { NextRequest, NextResponse } from 'next/server';
import { appendAudit } from '@/lib/audit';
import { errorResponse, requireApiAuth } from '@/lib/auth';
import { db } from '@/lib/db';
import { uniqueSlug } from '@/lib/slug';
import { rayonSchema } from '@/lib/validation';

export async function POST(request: NextRequest) {
  try {
    const auth = await requireApiAuth('ADMINISTRATION');
    const body = rayonSchema.safeParse(await request.json().catch(() => null));
    if (!body.success) {
      return NextResponse.json({ erreur: body.error.issues[0]?.message ?? 'Données invalides' }, { status: 400 });
    }

    const rayon = await db.rayon.create({
      data: {
        nom: body.data.nom,
        slug: await uniqueSlug('rayon', body.data.nom),
        ordre: body.data.ordre,
        actif: body.data.actif
      }
    });

    await appendAudit({
      actorId: auth.user.id,
      action: 'RAYON_CREE',
      entityType: 'Rayon',
      entityId: rayon.id,
      after: rayon
    });

    return NextResponse.json({ rayon }, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
