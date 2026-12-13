import { NextRequest, NextResponse } from 'next/server';
import { ApiError, errorResponse } from '@/lib/auth';
import { db } from '@/lib/db';
import { numeroCommande } from '@/lib/identifiers';
import { randomToken } from '@/lib/password';
import { prixRemise } from '@/lib/promo';
import { commandeSchema } from '@/lib/validation';

type LockedVariante = {
  id: string;
  quantiteStock: number;
  quantiteReservee: number;
};

export async function POST(request: NextRequest) {
  try {
    const body = commandeSchema.safeParse(await request.json().catch(() => null));
    if (!body.success) {
      return NextResponse.json({ erreur: body.error.issues[0]?.message ?? 'Commande invalide' }, { status: 400 });
    }

    const quantites = new Map<string, number>();
    for (const item of body.data.articles) {
      quantites.set(item.varianteId, (quantites.get(item.varianteId) ?? 0) + item.quantite);
    }

    const commande = await db.$transaction(async (tx) => {
      const lignes: Array<{
        varianteId: string;
        quantite: number;
        prixUnitaire: number;
        nomArticle: string;
        couleur: string;
        taille: string;
      }> = [];
      let total = 0;

      for (const [varianteId, quantite] of quantites) {
        const locked = await tx.$queryRaw<LockedVariante[]>`
          SELECT "id", "quantiteStock", "quantiteReservee"
          FROM "Variante"
          WHERE "id" = ${varianteId} AND "deletedAt" IS NULL
          FOR UPDATE
        `;
        if (!locked.length) throw new ApiError(404, 'Un article du panier est introuvable');

        const variante = await tx.variante.findUniqueOrThrow({
          where: { id: varianteId },
          include: {
            articleCouleur: {
              include: { article: { include: { rayon: true } } }
            }
          }
        });

        const article = variante.articleCouleur.article;
        if (variante.articleCouleur.deletedAt || article.deletedAt || article.rayon.deletedAt || !article.rayon.actif) {
          throw new ApiError(409, `${article.nom} nâ€™est plus disponible`);
        }

        const disponible = locked[0].quantiteStock - locked[0].quantiteReservee;
        if (disponible < quantite) {
          throw new ApiError(409, `Stock insuffisant pour ${article.nom} taille ${variante.taille}`);
        }

        await tx.variante.update({
          where: { id: varianteId },
          data: { quantiteReservee: { increment: quantite } }
        });

        const prix = prixRemise(article.prixVente, article.remisePct);
        total += prix * quantite;
        lignes.push({
          varianteId,
          quantite,
          prixUnitaire: prix,
          nomArticle: article.nom,
          couleur: variante.articleCouleur.nomCouleur,
          taille: variante.taille
        });
      }

      const created = await tx.commande.create({
        data: {
          numero: numeroCommande(),
          qrToken: randomToken(12),
          clientNom: body.data.clientNom,
          clientTelephone: body.data.clientTelephone,
          mode: body.data.mode,
          adresse: body.data.mode === 'LIVRAISON' ? body.data.adresse : null,
          totalFcfa: total,
          lignes: { create: lignes }
        },
        include: { lignes: true }
      });

      return created;
    });

    return NextResponse.json(
      {
        commande: { numero: commande.numero, totalFcfa: commande.totalFcfa },
        ticketUrl: `/commande/confirmation/${encodeURIComponent(commande.numero)}?cle=${encodeURIComponent(commande.qrToken)}`
      },
      { status: 201 }
    );
  } catch (error) {
    return errorResponse(error);
  }
}
