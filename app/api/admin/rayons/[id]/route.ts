import { NextRequest, NextResponse } from 'next/server';
import { appendAudit } from '@/lib/audit';
import { ApiError, errorResponse, requireApiAuth } from '@/lib/auth';
import { db } from '@/lib/db';
import { uniqueSlug } from '@/lib/slug';
import { rayonSchema } from '@/lib/validation';

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    const auth = await requireApiAuth('ADMINISTRATION');
    const { id } = await context.params;
    const body = rayonSchema.partial().safeParse(await request.json().catch(() => null));
    if (!body.success) {
      return NextResponse.json({ erreur: body.error.issues[0]?.message ?? 'Données invalides' }, { status: 400 });
    }

    const existing = await db.rayon.findUnique({ where: { id } });
    if (!existing || existing.deletedAt) throw new ApiError(404, 'Rayon introuvable');

    const rayon = await db.rayon.update({
      where: { id },
      data: {
        ...body.data,
        ...(body.data.nom && body.data.nom !== existing.nom
          ? { slug: await uniqueSlug('rayon', body.data.nom, id) }
          : {})
      }
    });

    await appendAudit({
      actorId: auth.user.id,
      action: 'RAYON_MODIFIE',
      entityType: 'Rayon',
      entityId: id,
      before: existing,
      after: rayon
    });

    return NextResponse.json({ rayon });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  try {
    const auth = await requireApiAuth('ADMINISTRATION');
    const { id } = await context.params;
    const existing = await db.rayon.findUnique({ where: { id } });
    if (!existing || existing.deletedAt) throw new ApiError(404, 'Rayon introuvable');

    const rayon = await db.rayon.update({
      where: { id },
      data: { actif: false, deletedAt: new Date() }
    });

    await appendAudit({
      actorId: auth.user.id,
      action: 'RAYON_SUPPRIME',
      entityType: 'Rayon',
      entityId: id,
      before: existing,
      after: rayon
    });

    return NextResponse.json({ rayon });
  } catch (error) {
    return errorResponse(error);
  }
}
