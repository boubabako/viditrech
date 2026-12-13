import { NextRequest, NextResponse } from 'next/server';
import { errorResponse, requireApiAuth } from '@/lib/auth';
import { db } from '@/lib/db';
import { prixRemise } from '@/lib/promo';
import { scanSchema } from '@/lib/validation';

export async function POST(request: NextRequest) {
  try {
    await requireApiAuth('CAISSE_ET_COMMANDES');
    const body = scanSchema.safeParse(await request.json().catch(() => null));
    if (!body.success) return NextResponse.json({ erreur: 'Code invalide' }, { status: 400 });

    const { token } = body.data;
    const commande = await db.commande.findFirst({
      where: { OR: [{ qrToken: token }, { numero: token.toUpperCase() }] },
      include: { lignes: true, vente: true }
    });

    if (commande) {
      return NextResponse.json({
        type: 'COMMANDE',
        commande: {
          id: commande.id,
          numero: commande.numero,
          clientNom: commande.clientNom,
          clientTelephone: commande.clientTelephone,
          mode: commande.mode,
          statut: commande.statut,
          totalFcfa: commande.totalFcfa,
          token: commande.qrToken,
          dejaPayee: commande.statut === 'ENCAISSEE' || Boolean(commande.vente),
          lignes: commande.lignes
        }
      });
    }

    const variante = await db.variante.findUnique({
      where: { qrToken: token },
      include: {
        articleCouleur: {
          include: { article: { include: { rayon: true } } }
        }
      }
    });

    if (variante && !variante.deletedAt && !variante.articleCouleur.deletedAt && !variante.articleCouleur.article.deletedAt) {
      return NextResponse.json({
        type: 'VARIANTE',
        variante: {
          id: variante.id,
          articleId: variante.articleCouleur.article.id,
          articleNom: variante.articleCouleur.article.nom,
          rayon: variante.articleCouleur.article.rayon.nom,
          couleur: variante.articleCouleur.nomCouleur,
          taille: variante.taille,
          prix: prixRemise(variante.articleCouleur.article.prixVente, variante.articleCouleur.article.remisePct),
          prixVente: variante.articleCouleur.article.prixVente,
          remisePct: variante.articleCouleur.article.remisePct,
          disponible: variante.quantiteStock - variante.quantiteReservee
        }
      });
    }

    return NextResponse.json({ erreur: 'Code inconnu — si c’est une étiquette imprimée avant la mise à jour des QR, réimprimez-la depuis l’espace Étiquettes' }, { status: 404 });
  } catch (error) {
    return errorResponse(error);
  }
}
