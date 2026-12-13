import { NextRequest, NextResponse } from 'next/server';
import { appendAudit } from '@/lib/audit';
import { ApiError, errorResponse, requireApiAuth } from '@/lib/auth';
import { db } from '@/lib/db';
import { reapprovisionnementSchema } from '@/lib/validation';

export async function POST(request: NextRequest) {
  try {
    const auth = await requireApiAuth('ARTICLES_STOCK_ETIQUETTES');
    const body = reapprovisionnementSchema.safeParse(await request.json().catch(() => null));
    if (!body.success) {
      return NextResponse.json({ erreur: 'Quantité invalide' }, { status: 400 });
    }

    const result = await db.$transaction(async (tx) => {
      const before = await tx.variante.findUnique({
        where: { id: body.data.varianteId },
        include: {
          articleCouleur: {
            include: { article: { include: { rayon: true } } }
          }
        }
      });
      if (!before || before.deletedAt || before.articleCouleur.deletedAt || before.articleCouleur.article.deletedAt) {
        throw new ApiError(404, 'Variante introuvable');
      }

      const after = await tx.variante.update({
        where: { id: before.id },
        data: { quantiteStock: { increment: body.data.quantite } }
      });

      await appendAudit(
        {
          actorId: auth.user.id,
          action: 'STOCK_REAPPROVISIONNE',
          entityType: 'Variante',
          entityId: before.id,
          before,
          after
        },
        tx
      );

      return { before, after };
    });

    return NextResponse.json({
      variante: result.after,
      qrConserve: result.before.qrToken === result.after.qrToken
    });
  } catch (error) {
    return errorResponse(error);
  }
}
