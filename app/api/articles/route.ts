import { NextRequest, NextResponse } from 'next/server';
import { appendAudit } from '@/lib/audit';
import { ApiError, errorResponse, requireApiAuth } from '@/lib/auth';
import { db } from '@/lib/db';
import { randomToken } from '@/lib/password';
import { uniqueSlug } from '@/lib/slug';
import { articleSchema } from '@/lib/validation';

const articleInclude = {
  rayon: true,
  couleurs: {
    where: { deletedAt: null },
    orderBy: { ordre: 'asc' as const },
    include: {
      variantes: {
        where: { deletedAt: null },
        orderBy: { taille: 'asc' as const }
      }
    }
  }
};

export async function GET() {
  try {
    await requireApiAuth('ARTICLES_STOCK_ETIQUETTES');
    const articles = await db.article.findMany({
      where: { deletedAt: null },
      include: articleInclude,
      orderBy: { createdAt: 'desc' }
    });
    return NextResponse.json({ articles });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await requireApiAuth('ARTICLES_STOCK_ETIQUETTES');
    const body = articleSchema.safeParse(await request.json().catch(() => null));
    if (!body.success) {
      return NextResponse.json({ erreur: body.error.issues[0]?.message ?? 'Données invalides' }, { status: 400 });
    }

    const rayon = await db.rayon.findUnique({ where: { id: body.data.rayonId } });
    if (!rayon || rayon.deletedAt || !rayon.actif) throw new ApiError(400, 'Rayon invalide');

    const article = await db.article.create({
      data: {
        nom: body.data.nom,
        slug: await uniqueSlug('article', body.data.nom),
        description: body.data.description,
        prixVente: body.data.prixVente,
        remisePct: body.data.remisePct,
        rayonId: body.data.rayonId,
        couleurs: {
          create: body.data.couleurs.map((couleur) => ({
            nomCouleur: couleur.nomCouleur,
            codeCouleur: couleur.codeCouleur,
            imageUrl: couleur.imageUrl,
            ordre: couleur.ordre,
            variantes: {
              create: couleur.variantes.map((variante) => ({
                taille: variante.taille,
                quantiteStock: variante.quantiteStock,
                qrToken: randomToken(12)
              }))
            }
          }))
        }
      },
      include: articleInclude
    });

    await appendAudit({
      actorId: auth.user.id,
      action: 'ARTICLE_CREE',
      entityType: 'Article',
      entityId: article.id,
      after: article
    });

    return NextResponse.json({ article }, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
