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

    // Saisie manuelle du code court imprimé sous le QR de l'étiquette (ex : ART-YAFW7 ou YAFW7) :
    // ce sont les premiers caractères du token complet, la casse est ignorée.
    const codeCourt = token.replace(/^ART-/i, '').trim();
    if (codeCourt.length >= 4 && codeCourt.length <= 12) {
      const candidats = await db.variante.findMany({
        where: {
          qrToken: { startsWith: codeCourt, mode: 'insensitive' },
          deletedAt: null,
          articleCouleur: { deletedAt: null, article: { deletedAt: null } }
        },
        include: {
          articleCouleur: {
            include: { article: { include: { rayon: true } } }
          }
        },
        take: 5
      });

      if (candidats.length === 1) {
        const trouvee = candidats[0];
        return NextResponse.json({
          type: 'VARIANTE',
          variante: {
            id: trouvee.id,
            articleId: trouvee.articleCouleur.article.id,
            articleNom: trouvee.articleCouleur.article.nom,
            rayon: trouvee.articleCouleur.article.rayon.nom,
            couleur: trouvee.articleCouleur.nomCouleur,
            taille: trouvee.taille,
            prix: prixRemise(trouvee.articleCouleur.article.prixVente, trouvee.articleCouleur.article.remisePct),
            prixVente: trouvee.articleCouleur.article.prixVente,
            remisePct: trouvee.articleCouleur.article.remisePct,
            disponible: trouvee.quantiteStock - trouvee.quantiteReservee
          }
        });
      }
      if (candidats.length > 1) {
        return NextResponse.json({ erreur: 'Code trop court : plusieurs articles correspondent, saisissez plus de caractères' }, { status: 409 });
      }
    }

    return NextResponse.json({ erreur: 'Code inconnu — si c’est une étiquette imprimée avant la mise à jour des QR, réimprimez-la depuis l’espace Étiquettes' }, { status: 404 });
  } catch (error) {
    return errorResponse(error);
  }
}
