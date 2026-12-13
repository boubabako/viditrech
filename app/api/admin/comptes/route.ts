import { Prisma } from '@prisma/client';
import { NextRequest, NextResponse } from 'next/server';
import { appendAudit, publicUserSnapshot } from '@/lib/audit';
import { errorResponse, requireApiAuth } from '@/lib/auth';
import { db } from '@/lib/db';
import { hashPassword } from '@/lib/password';
import { createUserSchema } from '@/lib/validation';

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

export async function GET() {
  try {
    await requireApiAuth('ADMINISTRATION');
    const users = await db.user.findMany({
      where: { deletedAt: null },
      select: userSelect,
      orderBy: { createdAt: 'desc' }
    });
    return NextResponse.json({ comptes: users });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await requireApiAuth('ADMINISTRATION');
    const body = createUserSchema.safeParse(await request.json().catch(() => null));
    if (!body.success) {
      return NextResponse.json(
        { erreur: body.error.issues[0]?.message ?? 'Données invalides' },
        { status: 400 }
      );
    }

    const { nom, email, role, password } = body.data;
    const user = await db.user.create({
      data: {
        nom,
        email,
        role,
        passwordHash: hashPassword(password)
      },
      select: userSelect
    });

    await appendAudit({
      actorId: auth.user.id,
      action: 'COMPTE_CREE',
      entityType: 'User',
      entityId: user.id,
      after: publicUserSnapshot(user)
    });

    return NextResponse.json({ compte: user }, { status: 201 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      return NextResponse.json({ erreur: 'Cette adresse email est déjà utilisée' }, { status: 409 });
    }
    return errorResponse(error);
  }
}
