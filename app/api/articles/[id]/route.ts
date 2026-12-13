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

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    const auth = await requireApiAuth('ARTICLES_STOCK_ETIQUETTES');
    const { id } = await context.params;
    const body = articleSchema.safeParse(await request.json().catch(() => null));
    if (!body.success) {
      return NextResponse.json({ erreur: body.error.issues[0]?.message ?? 'Données invalides' }, { status: 400 });
    }

    const existing = await db.article.findUnique({
      where: { id },
      include: {
        couleurs: { include: { variantes: true } }
      }
    });
    if (!existing || existing.deletedAt) throw new ApiError(404, 'Article introuvable');

    const rayon = await db.rayon.findUnique({ where: { id: body.data.rayonId } });
    if (!rayon || rayon.deletedAt || !rayon.actif) throw new ApiError(400, 'Rayon invalide');

    const article = await db.$transaction(async (tx) => {
      await tx.article.update({
        where: { id },
        data: {
          nom: body.data.nom,
          slug: body.data.nom !== existing.nom ? await uniqueSlug('article', body.data.nom, id) : existing.slug,
          description: body.data.description,
          prixVente: body.data.prixVente,
          remisePct: body.data.remisePct,
          rayonId: body.data.rayonId
        }
      });

      const wantedColorNames = body.data.couleurs.map((couleur) => couleur.nomCouleur.toLowerCase());
      for (const couleur of existing.couleurs) {
        if (!wantedColorNames.includes(couleur.nomCouleur.toLowerCase())) {
          await tx.articleCouleur.update({ where: { id: couleur.id }, data: { deletedAt: new Date() } });
          await tx.variante.updateMany({ where: { articleCouleurId: couleur.id }, data: { deletedAt: new Date() } });
        }
      }

      for (const couleurInput of body.data.couleurs) {
        const existingColor = existing.couleurs.find(
          (couleur) => couleur.nomCouleur.toLowerCase() === couleurInput.nomCouleur.toLowerCase()
        );

        const couleur = existingColor
          ? await tx.articleCouleur.update({
              where: { id: existingColor.id },
              data: {
                nomCouleur: couleurInput.nomCouleur,
                codeCouleur: couleurInput.codeCouleur,
                imageUrl: couleurInput.imageUrl,
                ordre: couleurInput.ordre,
                deletedAt: null
              }
            })
          : await tx.articleCouleur.create({
              data: {
                articleId: id,
                nomCouleur: couleurInput.nomCouleur,
                codeCouleur: couleurInput.codeCouleur,
                imageUrl: couleurInput.imageUrl,
                ordre: couleurInput.ordre
              }
            });

        if (existingColor) {
          const wantedSizes = couleurInput.variantes.map((variante) => variante.taille.toLowerCase());
          for (const variante of existingColor.variantes) {
            if (!wantedSizes.includes(variante.taille.toLowerCase())) {
              await tx.variante.update({ where: { id: variante.id }, data: { deletedAt: new Date() } });
            }
          }
        }

        for (const varianteInput of couleurInput.variantes) {
          const existingVariant = existingColor?.variantes.find(
            (variante) => variante.taille.toLowerCase() === varianteInput.taille.toLowerCase()
          );

          if (existingVariant) {
            await tx.variante.update({
              where: { id: existingVariant.id },
              data: { taille: varianteInput.taille, deletedAt: null }
            });
          } else {
            await tx.variante.create({
              data: {
                articleCouleurId: couleur.id,
                taille: varianteInput.taille,
                quantiteStock: varianteInput.quantiteStock,
                qrToken: randomToken(24)
              }
            });
          }
        }
      }

      return tx.article.findUniqueOrThrow({ where: { id }, include: articleInclude });
    });

    await appendAudit({
      actorId: auth.user.id,
      action: 'ARTICLE_MODIFIE',
      entityType: 'Article',
      entityId: id,
      before: existing,
      after: article
    });

    return NextResponse.json({ article });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  try {
    const auth = await requireApiAuth('ARTICLES_STOCK_ETIQUETTES');
    const { id } = await context.params;
    const existing = await db.article.findUnique({ where: { id } });
    if (!existing || existing.deletedAt) throw new ApiError(404, 'Article introuvable');

    const article = await db.$transaction(async (tx) => {
      const deleted = await tx.article.update({
        where: { id },
        data: { deletedAt: new Date() }
      });
      await tx.articleCouleur.updateMany({ where: { articleId: id }, data: { deletedAt: new Date() } });
      await tx.variante.updateMany({
        where: { articleCouleur: { articleId: id } },
        data: { deletedAt: new Date() }
      });
      return deleted;
    });

    await appendAudit({
      actorId: auth.user.id,
      action: 'ARTICLE_SUPPRIME',
      entityType: 'Article',
      entityId: id,
      before: existing,
      after: article
    });

    return NextResponse.json({ article });
  } catch (error) {
    return errorResponse(error);
  }
}
