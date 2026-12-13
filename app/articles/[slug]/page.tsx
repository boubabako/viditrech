import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArticlePurchasePanel } from '@/components/ArticlePurchasePanel';
import { PublicNav } from '@/components/PublicNav';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ slug: string }> };

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = await db.article.findUnique({
    where: { slug },
    include: {
      rayon: true,
      couleurs: {
        where: { deletedAt: null },
        orderBy: { ordre: 'asc' },
        include: { variantes: { where: { deletedAt: null }, orderBy: { taille: 'asc' } } }
      }
    }
  }).catch(() => null);

  if (!article || article.deletedAt || article.rayon.deletedAt || !article.rayon.actif) notFound();

  return (
    <main className="min-h-screen">
      <PublicNav />
      <section className="mx-auto w-full max-w-7xl px-5 pb-16">
        <Link href={`/rayons/${article.rayon.slug}`} className="mb-8 inline-block text-sm font-bold text-[#B0125B]">
          ← {article.rayon.nom}
        </Link>
        <ArticlePurchasePanel article={article} />
      </section>
    </main>
  );
}
