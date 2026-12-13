import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArticleCard } from '@/components/ArticleCard';
import { PublicNav } from '@/components/PublicNav';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ slug: string }> };

export default async function RayonPage({ params }: Props) {
  const { slug } = await params;
  const rayon = await db.rayon.findUnique({ where: { slug } }).catch(() => null);
  if (!rayon || rayon.deletedAt || !rayon.actif) notFound();

  const articles = await db.article.findMany({
    where: { rayonId: rayon.id, deletedAt: null },
    include: {
      rayon: true,
      couleurs: {
        where: { deletedAt: null },
        orderBy: { ordre: 'asc' },
        include: { variantes: { where: { deletedAt: null }, orderBy: { taille: 'asc' } } }
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  return (
    <main className="min-h-screen">
      <PublicNav />
      <section className="mx-auto w-full max-w-7xl px-5 py-10">
        <Link href="/#catalogue" className="text-sm font-bold text-[#B0125B]">← Tous les rayons</Link>
        <h1 className="mt-4 font-[family-name:var(--font-bodoni)] text-6xl text-[#1C1030]">{rayon.nom}</h1>
        <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
          {articles.map((article, index) => <ArticleCard key={article.id} article={article} className={index === articles.length - 1 && articles.length % 2 === 1 ? 'max-lg:col-span-2' : ''} />)}
        </div>
      </section>
    </main>
  );
}
