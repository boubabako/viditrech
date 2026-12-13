import { NextRequest, NextResponse } from 'next/server';
import { appendAudit } from '@/lib/audit';
import { ApiError, errorResponse, requireApiAuth } from '@/lib/auth';
import { db } from '@/lib/db';
import { EVENEMENTS, normaliserConfig } from '@/lib/themes';
import { themeConfigSchema } from '@/lib/validation';

const CLE = 'theme.config';

export async function GET() {
  try {
    await requireApiAuth('ADMINISTRATION');
    const row = await db.contenuSite.findUnique({ where: { cle: CLE } });
    return NextResponse.json({ config: normaliserConfig(row?.valeur) });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PUT(request: NextRequest) {
  try {
    const auth = await requireApiAuth('ADMINISTRATION');
    const body = themeConfigSchema.safeParse(await request.json().catch(() => null));
    if (!body.success) {
      return NextResponse.json({ erreur: body.error.issues[0]?.message ?? 'Paramètres invalides' }, { status: 400 });
    }
    const inconnu = Object.keys(body.data.evenements).find((id) => !EVENEMENTS.some((def) => def.id === id));
    if (inconnu) throw new ApiError(400, `Événement inconnu : ${inconnu}`);

    const existant = await db.contenuSite.findUnique({ where: { cle: CLE } });
    const config = normaliserConfig(body.data);

    await db.$transaction(async (tx) => {
      await tx.contenuSite.upsert({
        where: { cle: CLE },
        update: { valeur: config, updatedById: auth.user.id },
        create: { cle: CLE, valeur: config, updatedById: auth.user.id }
      });
      await appendAudit(
        {
          actorId: auth.user.id,
          action: 'THEMES_MODIFIES',
          entityType: 'Thèmes et événements',
          entityId: CLE,
          before: normaliserConfig(existant?.valeur),
          after: config
        },
        tx
      );
    });

    return NextResponse.json({ config });
  } catch (error) {
    return errorResponse(error);
  }
}
