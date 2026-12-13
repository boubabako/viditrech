import { NextRequest, NextResponse } from 'next/server';
import { appendAudit } from '@/lib/audit';
import { errorResponse, requireApiAuth } from '@/lib/auth';
import { db } from '@/lib/db';
import { contenuSiteSchema } from '@/lib/validation';

export async function PATCH(request: NextRequest) {
  try {
    const auth = await requireApiAuth('ADMINISTRATION');
    const body = contenuSiteSchema.safeParse(await request.json().catch(() => null));
    if (!body.success) return NextResponse.json({ erreur: 'Contenu invalide' }, { status: 400 });

    const result = await db.$transaction(async (tx) => {
      const before = await tx.contenuSite.findMany({
        where: { cle: { in: body.data.contenus.map((item) => item.cle) } }
      });

      const after = [];
      for (const item of body.data.contenus) {
        after.push(
          await tx.contenuSite.upsert({
            where: { cle: item.cle },
            update: { valeur: item.valeur, updatedById: auth.user.id },
            create: { cle: item.cle, valeur: item.valeur, updatedById: auth.user.id }
          })
        );
      }

      await appendAudit(
        {
          actorId: auth.user.id,
          action: 'CONTENU_SITE_MODIFIE',
          entityType: 'ContenuSite',
          before,
          after
        },
        tx
      );
      return after;
    });

    return NextResponse.json({ contenus: result });
  } catch (error) {
    return errorResponse(error);
  }
}
