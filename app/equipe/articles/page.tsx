import { redirect } from 'next/navigation';
import { AccessDenied } from '@/components/AccessDenied';
import { ArticleManager } from '@/components/ArticleManager';
import { getAuth } from '@/lib/auth';
import { db } from '@/lib/db';
import { hasPermission } from '@/lib/permissions';

export const dynamic = 'force-dynamic';

export default async function ArticlesPage() {
  const auth = await getAuth();
  if (!auth) redirect('/equipe/connexion');

  if (!hasPermission(auth.user.role, 'ARTICLES_STOCK_ETIQUETTES')) {
    return (
      <main className="mx-auto min-h-screen w-full max-w-7xl px-5 py-6">
        <AccessDenied />
      </main>
    );
  }

  const [rayons, articles] = await Promise.all([
    db.rayon.findMany({ where: { deletedAt: null, actif: true }, orderBy: [{ ordre: 'asc' }, { nom: 'asc' }] }),
    db.article.findMany({
      where: { deletedAt: null },
      include: {
        rayon: true,
        couleurs: {
          where: { deletedAt: null },
          orderBy: { ordre: 'asc' },
          include: { variantes: { where: { deletedAt: null }, orderBy: { taille: 'asc' } } }
        }
      },
      orderBy: { createdAt: 'desc' }
    })
  ]);

  return (
    <main className="mx-auto min-h-screen w-full max-w-7xl px-5 py-6">
      <div className="mb-8">
        <p className="text-sm font-bold uppercase tracking-[0.25em] text-[#B0125B]">Catalogue</p>
        <h1 className="mt-3 font-[family-name:var(--font-bodoni)] text-5xl text-[#1C1030]">
          Articles et stock
        </h1>
      </div>
      <ArticleManager rayons={rayons} articles={articles} />
    </main>
  );
}
