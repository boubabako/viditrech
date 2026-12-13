import { Prisma } from '@prisma/client';
import { NextRequest, NextResponse } from 'next/server';
import { appendAudit, publicUserSnapshot } from '@/lib/audit';
import { ApiError, errorResponse, requireApiAuth } from '@/lib/auth';
import { db } from '@/lib/db';
import { hashPassword } from '@/lib/password';
import { updateUserSchema } from '@/lib/validation';

const userSelect = {
  id: true,
  nom: true,
  email: true,
  role: true,
  actif: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true
} satisfies Prisma.UserSelect;

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    const auth = await requireApiAuth('ADMINISTRATION');
    const { id } = await context.params;
    const body = updateUserSchema.safeParse(await request.json().catch(() => null));
    if (!body.success) {
      return NextResponse.json(
        { erreur: body.error.issues[0]?.message ?? 'Données invalides' },
        { status: 400 }
      );
    }

    const existing = await db.user.findUnique({ where: { id } });
    if (!existing || existing.deletedAt) throw new ApiError(404, 'Compte introuvable');

    if (id === auth.user.id && (body.data.actif === false || (body.data.role && body.data.role !== 'ADMINISTRATEUR'))) {
      throw new ApiError(400, 'Vous ne pouvez pas retirer vos propres droits administrateur');
    }

    const { password, ...updates } = body.data;
    const user = await db.user.update({
      where: { id },
      data: {
        ...updates,
        ...(password ? { passwordHash: hashPassword(password) } : {})
      },
      select: userSelect
    });

    if (updates.actif === false || password) {
      await db.session.updateMany({
        where: { userId: id, revokedAt: null },
        data: { revokedAt: new Date() }
      });
    }

    await appendAudit({
      actorId: auth.user.id,
      action: 'COMPTE_MODIFIE',
      entityType: 'User',
      entityId: id,
      before: publicUserSnapshot(existing),
      after: publicUserSnapshot(user)
    });

    return NextResponse.json({ compte: user });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      return NextResponse.json({ erreur: 'Cette adresse email est déjà utilisée' }, { status: 409 });
    }
    return errorResponse(error);
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  try {
    const auth = await requireApiAuth('ADMINISTRATION');
    const { id } = await context.params;
    if (id === auth.user.id) {
      throw new ApiError(400, 'Vous ne pouvez pas supprimer votre propre compte');
    }

    const existing = await db.user.findUnique({ where: { id } });
    if (!existing || existing.deletedAt) throw new ApiError(404, 'Compte introuvable');

    const deleted = await db.user.update({
      where: { id },
      data: { actif: false, deletedAt: new Date() },
      select: userSelect
    });
    await db.session.updateMany({
      where: { userId: id, revokedAt: null },
      data: { revokedAt: new Date() }
    });

    await appendAudit({
      actorId: auth.user.id,
      action: 'COMPTE_SUPPRIME',
      entityType: 'User',
      entityId: id,
      before: publicUserSnapshot(existing),
      after: publicUserSnapshot(deleted)
    });

    return NextResponse.json({ compte: deleted });
  } catch (error) {
    return errorResponse(error);
  }
}
