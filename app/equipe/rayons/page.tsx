import { redirect } from 'next/navigation';
import { AccessDenied } from '@/components/AccessDenied';
import { RayonManager } from '@/components/RayonManager';
import { getAuth } from '@/lib/auth';
import { db } from '@/lib/db';
import { hasPermission } from '@/lib/permissions';

export const dynamic = 'force-dynamic';

export default async function RayonsPage() {
  const auth = await getAuth();
  if (!auth) redirect('/equipe/connexion');

  if (!hasPermission(auth.user.role, 'ADMINISTRATION')) {
    return (
      <main className="mx-auto min-h-screen w-full max-w-6xl px-5 py-6">
        <AccessDenied />
      </main>
    );
  }

  const rayons = await db.rayon.findMany({
    where: { deletedAt: null },
    orderBy: [{ ordre: 'asc' }, { nom: 'asc' }]
  });

  return (
    <main className="mx-auto min-h-screen w-full max-w-6xl px-5 py-6">
      <div className="mb-8">
        <p className="text-sm font-bold uppercase tracking-[0.25em] text-[#B0125B]">Administration</p>
        <h1 className="mt-3 font-[family-name:var(--font-bodoni)] text-5xl text-[#1C1030]">Rayons</h1>
      </div>
      <RayonManager rayons={rayons} />
    </main>
  );
}
