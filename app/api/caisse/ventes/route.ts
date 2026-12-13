import { Prisma } from '@prisma/client';
import { NextRequest, NextResponse } from 'next/server';
import { appendAudit } from '@/lib/audit';
import { ApiError, errorResponse, requireApiAuth } from '@/lib/auth';
import { db } from '@/lib/db';
import { numeroVente } from '@/lib/identifiers';
import { prixRemise } from '@/lib/promo';
import { venteSchema } from '@/lib/validation';

type LockedStock = { id: string; quantiteStock: number; quantiteReservee: number };
type SaleLine = {
  varianteId: string;
  quantite: number;
  prixUnitaire: number;
  nomArticle: string;
  couleur: string;
  taille: string;
};

async function lockVariante(tx: Prisma.TransactionClient, varianteId: string) {
  const rows = await tx.$queryRaw<LockedStock[]>`
    SELECT "id", "quantiteStock", "quantiteReservee"
    FROM "Variante"
    WHERE "id" = ${varianteId} AND "deletedAt" IS NULL
    FOR UPDATE
  `;
  return rows[0];
}

export async function POST(request: NextRequest) {
  try {
    const auth = await requireApiAuth('CAISSE_ET_COMMANDES');
    const body = venteSchema.safeParse(await request.json().catch(() => null));
    if (!body.success) {
      return NextResponse.json({ erreur: 'Vente invalide' }, { status: 400 });
    }

    const result = await db.$transaction(async (tx) => {
      let commandeId: string | null = null;
      let total = 0;
      const lignes: SaleLine[] = [];

      // Articles scannés à la caisse : vente directe ou suppléments ajoutés à une commande.
      // Même logique dans les deux cas : vérification du disponible et sortie de stock.
      async function encaisserArticles(articles: Array<{ varianteId: string; quantite: number }>) {
        const quantites = new Map<string, number>();
        for (const item of articles) {
          quantites.set(item.varianteId, (quantites.get(item.varianteId) ?? 0) + item.quantite);
        }

        for (const [varianteId, quantite] of quantites) {
          const locked = await lockVariante(tx, varianteId);
          if (!locked) throw new ApiError(404, 'Variante introuvable');

          const variante = await tx.variante.findUniqueOrThrow({
            where: { id: varianteId },
            include: { articleCouleur: { include: { article: true } } }
          });
          const disponible = locked.quantiteStock - locked.quantiteReservee;
          if (disponible < quantite) {
            throw new ApiError(409, `Stock insuffisant pour ${variante.articleCouleur.article.nom} taille ${variante.taille}`);
          }

          await tx.variante.update({
            where: { id: varianteId },
            data: { quantiteStock: { decrement: quantite } }
          });

          const prix = prixRemise(variante.articleCouleur.article.prixVente, variante.articleCouleur.article.remisePct);
          total += prix * quantite;
          lignes.push({
            varianteId,
            quantite,
            prixUnitaire: prix,
            nomArticle: variante.articleCouleur.article.nom,
            couleur: variante.articleCouleur.nomCouleur,
            taille: variante.taille
          });
        }
      }

      if (body.data.mode === 'COMMANDE') {
        const commandes = await tx.$queryRaw<Array<{ id: string }>>`
          SELECT "id" FROM "Commande" WHERE "qrToken" = ${body.data.commandeToken} FOR UPDATE
        `;
        if (!commandes.length) throw new ApiError(404, 'Ticket de commande inconnu');

        const commande = await tx.commande.findUniqueOrThrow({
          where: { id: commandes[0].id },
          include: { lignes: true, vente: true }
        });

        if (commande.statut === 'ENCAISSEE' || commande.vente) {
          throw new ApiError(409, 'Ce ticket a déjà été payé');
        }
        if (commande.statut === 'ANNULEE') {
          throw new ApiError(409, 'Cette commande est annulée');
        }

        commandeId = commande.id;
        const retirees = new Set(body.data.lignesRetirees ?? []);
        const inconnues = [...retirees].filter((id) => !commande.lignes.some((l) => l.id === id));
        if (inconnues.length) throw new ApiError(400, 'Ligne à retirer inconnue dans cette commande');
        if (retirees.size >= commande.lignes.length) {
          throw new ApiError(400, 'Toutes les lignes sont retirées : utilisez l’annulation de commande à la place');
        }
        total = commande.lignes.filter((l) => !retirees.has(l.id)).reduce((sum, l) => sum + l.prixUnitaire * l.quantite, 0);

        // Les lignes retirées : la réservation est simplement relâchée, l'article retourne en rayon.
        for (const ligne of commande.lignes.filter((l) => retirees.has(l.id))) {
          await lockVariante(tx, ligne.varianteId);
          await tx.variante.update({
            where: { id: ligne.varianteId },
            data: { quantiteReservee: { decrement: ligne.quantite } }
          });
        }

        for (const ligne of commande.lignes.filter((l) => !retirees.has(l.id))) {
          const locked = await lockVariante(tx, ligne.varianteId);
          if (!locked) throw new ApiError(404, `Variante introuvable : ${ligne.nomArticle}`);
          if (locked.quantiteStock < ligne.quantite || locked.quantiteReservee < ligne.quantite) {
            throw new ApiError(409, `Stock incohérent pour ${ligne.nomArticle} taille ${ligne.taille}`);
          }

          await tx.variante.update({
            where: { id: ligne.varianteId },
            data: {
              quantiteStock: { decrement: ligne.quantite },
              quantiteReservee: { decrement: ligne.quantite }
            }
          });
          lignes.push({
            varianteId: ligne.varianteId,
            quantite: ligne.quantite,
            prixUnitaire: ligne.prixUnitaire,
            nomArticle: ligne.nomArticle,
            couleur: ligne.couleur,
            taille: ligne.taille
          });
        }

        // Articles scannés en supplément de la commande avant encaissement.
        if (body.data.articles?.length) {
          await encaisserArticles(body.data.articles);
        }

        await tx.commande.update({
          where: { id: commande.id },
          data: { statut: 'ENCAISSEE', encaisseeAt: new Date() }
        });
      } else {
        await encaisserArticles(body.data.articles);
      }

      if (body.data.montantRecu < total) throw new ApiError(400, 'Montant reçu insuffisant');

      const vente = await tx.vente.create({
        data: {
          numero: numeroVente(),
          commandeId,
          caissiereId: auth.user.id,
          totalFcfa: total,
          montantRecu: body.data.montantRecu,
          monnaieRendue: body.data.montantRecu - total,
          lignes: { create: lignes }
        },
        include: { lignes: true, commande: true }
      });

      await appendAudit(
        {
          actorId: auth.user.id,
          action: commandeId ? 'COMMANDE_ENCAISSEE' : 'VENTE_DIRECTE_ENCAISSEE',
          entityType: 'Vente',
          entityId: vente.id,
          after: vente
        },
        tx
      );

      return vente;
    });

    return NextResponse.json({ vente: result, recuUrl: `/equipe/caisse/recu/${result.id}` }, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
