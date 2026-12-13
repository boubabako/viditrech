import { redirect } from 'next/navigation';
import { AccessDenied } from '@/components/AccessDenied';
import { OrderManager } from '@/components/OrderManager';
import { getAuth } from '@/lib/auth';
import { db } from '@/lib/db';
import { hasPermission } from '@/lib/permissions';

export const dynamic = 'force-dynamic';

export default async function CommandesPage() {
  const auth = await getAuth();
  if (!auth) redirect('/equipe/connexion');

  if (!hasPermission(auth.user.role, 'CAISSE_ET_COMMANDES')) {
    return (
      <main className="mx-auto min-h-screen w-full max-w-6xl px-5 py-6">
        <AccessDenied />
      </main>
    );
  }

  const commandes = await db.commande.findMany({
    include: { lignes: true, vente: { select: { numero: true } } },
    orderBy: { createdAt: 'desc' },
    take: 100
  });

  return (
    <main className="mx-auto min-h-screen w-full max-w-6xl px-5 py-6">
      <div className="mb-8">
        <p className="text-sm font-bold uppercase tracking-[0.25em] text-[#B0125B]">Caisse</p>
        <h1 className="mt-3 font-[family-name:var(--font-bodoni)] text-5xl text-[#1C1030]">Commandes</h1>
      </div>
      <OrderManager commandes={commandes} />
    </main>
  );
}
