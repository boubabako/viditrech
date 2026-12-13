import { redirect } from 'next/navigation';
import { AccessDenied } from '@/components/AccessDenied';
import { EtiquetteManager } from '@/components/EtiquetteManager';
import { getAuth } from '@/lib/auth';
import { db } from '@/lib/db';
import { hasPermission } from '@/lib/permissions';
import { qrDataUrl } from '@/lib/qr';

export const dynamic = 'force-dynamic';

export default async function EtiquettesPage() {
  const auth = await getAuth();
  if (!auth) redirect('/equipe/connexion');

  if (!hasPermission(auth.user.role, 'ARTICLES_STOCK_ETIQUETTES')) {
    return (
      <main className="mx-auto min-h-screen w-full max-w-7xl px-5 py-6">
        <AccessDenied />
      </main>
    );
  }

  const variantes = await db.variante.findMany({
    where: {
      deletedAt: null,
      articleCouleur: {
        deletedAt: null,
        article: { deletedAt: null }
      }
    },
    include: {
      articleCouleur: {
        include: {
          article: { include: { rayon: true } }
        }
      }
    },
    orderBy: { createdAt: 'desc' },
    take: 500
  });

  const etiquettes = await Promise.all(
    variantes.map(async (variante) => ({
      varianteId: variante.id,
      article: variante.articleCouleur.article.nom,
      rayon: variante.articleCouleur.article.rayon.nom,
      couleur: variante.articleCouleur.nomCouleur,
      taille: variante.taille,
      prix: variante.articleCouleur.article.prixVente,
      qrToken: variante.qrToken,
      qrDataUrl: await qrDataUrl(variante.qrToken, 180)
    }))
  );

  return (
    <main className="mx-auto min-h-screen w-full max-w-7xl px-5 py-6">
      <div className="mb-8 no-print">
        <p className="text-sm font-bold uppercase tracking-[0.25em] text-[#B0125B]">Impression</p>
        <h1 className="mt-3 font-[family-name:var(--font-bodoni)] text-5xl text-[#1C1030]">Étiquettes A4</h1>
      </div>
      <EtiquetteManager etiquettes={etiquettes} />
    </main>
  );
}
