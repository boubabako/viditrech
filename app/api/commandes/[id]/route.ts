import { NextRequest, NextResponse } from 'next/server';
import { appendAudit } from '@/lib/audit';
import { ApiError, errorResponse, requireApiAuth } from '@/lib/auth';
import { db } from '@/lib/db';
import { numeroVente } from '@/lib/identifiers';
import { actionCommandeSchema } from '@/lib/validation';

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    const auth = await requireApiAuth('CAISSE_ET_COMMANDES');
    const { id } = await context.params;
    const body = actionCommandeSchema.safeParse(await request.json().catch(() => null));
    if (!body.success) return NextResponse.json({ erreur: 'Action invalide' }, { status: 400 });

    const result = await db.$transaction(async (tx) => {
      const locked = await tx.$queryRaw<Array<{ id: string }>>`
        SELECT "id" FROM "Commande" WHERE "id" = ${id} FOR UPDATE
      `;
      if (!locked.length) throw new ApiError(404, 'Commande introuvable');

      const before = await tx.commande.findUniqueOrThrow({ where: { id }, include: { lignes: true, vente: true } });
      if (before.statut === 'ENCAISSEE' || before.vente) throw new ApiError(409, 'Une commande encaissée ne peut plus changer de statut');
      if (before.statut === 'ANNULEE') throw new ApiError(409, 'Commande déjà annulée');
      if (before.statut === 'RETOURNEE') throw new ApiError(409, 'Commande déjà retournée');

      const restituerReserve = async () => {
        for (const ligne of before.lignes) {
          await tx.$queryRaw`
            SELECT "id" FROM "Variante" WHERE "id" = ${ligne.varianteId} FOR UPDATE
          `;
          await tx.variante.update({
            where: { id: ligne.varianteId },
            data: { quantiteReservee: { decrement: ligne.quantite } }
          });
        }
      };

      if (body.data.action === 'ENCAISSER_LIVRAISON') {
        if (before.mode !== 'LIVRAISON') throw new ApiError(400, 'Cet encaissement est réservé aux commandes en livraison');

        const lignesVente = [];
        for (const ligne of before.lignes) {
          const locked = (await tx.$queryRaw<Array<{ id: string; quantiteStock: number; quantiteReservee: number }>>`
            SELECT "id", "quantiteStock", "quantiteReservee" FROM "Variante" WHERE "id" = ${ligne.varianteId} FOR UPDATE
          `)[0];
          if (!locked || locked.quantiteStock < ligne.quantite || locked.quantiteReservee < ligne.quantite) {
            throw new ApiError(409, `Stock incohérent pour ${ligne.nomArticle} taille ${ligne.taille}`);
          }
          await tx.variante.update({
            where: { id: ligne.varianteId },
            data: { quantiteStock: { decrement: ligne.quantite }, quantiteReservee: { decrement: ligne.quantite } }
          });
          lignesVente.push({
            varianteId: ligne.varianteId,
            quantite: ligne.quantite,
            prixUnitaire: ligne.prixUnitaire,
            nomArticle: ligne.nomArticle,
            couleur: ligne.couleur,
            taille: ligne.taille
          });
        }

        const vente = await tx.vente.create({
          data: {
            numero: numeroVente(),
            commandeId: before.id,
            caissiereId: auth.user.id,
            totalFcfa: before.totalFcfa,
            montantRecu: before.totalFcfa,
            monnaieRendue: 0,
            lignes: { create: lignesVente }
          },
          include: { lignes: true }
        });

        const after = await tx.commande.update({
          where: { id },
          data: { statut: 'ENCAISSEE', encaisseeAt: new Date() },
          include: { lignes: true }
        });

        await appendAudit(
          {
            actorId: auth.user.id,
            action: 'LIVRAISON_VERSEMENT_ENCAISSE',
            entityType: 'Vente',
            entityId: vente.id,
            before,
            after: { vente, commande: after }
          },
          tx
        );

        return { ...after, recuUrl: `/equipe/caisse/recu/${vente.id}` };
      }

      if (body.data.action === 'RETOURNER') {
        if (before.mode !== 'LIVRAISON') throw new ApiError(400, 'Le retour est réservé aux commandes en livraison');
        await restituerReserve();
      }

      if (body.data.action === 'ANNULER') {
        await restituerReserve();
      }

      const after = await tx.commande.update({
        where: { id },
        data:
          body.data.action === 'ANNULER'
            ? { statut: 'ANNULEE', annuleeAt: new Date() }
            : body.data.action === 'RETOURNER'
              ? { statut: 'RETOURNEE', annuleeAt: new Date() }
              : { statut: 'PREPAREE', prepareAt: new Date() },
        include: { lignes: true }
      });

      await appendAudit(
        {
          actorId: auth.user.id,
          action:
            body.data.action === 'ANNULER'
              ? 'COMMANDE_ANNULEE_STOCK_RENDU'
              : body.data.action === 'RETOURNER'
                ? 'COMMANDE_RETOURNEE_STOCK_RENDU'
                : 'COMMANDE_PREPAREE',
          entityType: 'Commande',
          entityId: id,
          before,
          after
        },
        tx
      );

      return after;
    });

    return NextResponse.json({ commande: result });
  } catch (error) {
    return errorResponse(error);
  }
}
