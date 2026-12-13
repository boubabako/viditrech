import { redirect } from 'next/navigation';
import { AccessDenied } from '@/components/AccessDenied';
import { CashRegister } from '@/components/CashRegister';
import { getAuth } from '@/lib/auth';
import { hasPermission } from '@/lib/permissions';

export const dynamic = 'force-dynamic';

export default async function CaissePage() {
  const auth = await getAuth();
  if (!auth) redirect('/equipe/connexion');

  if (!hasPermission(auth.user.role, 'CAISSE_ET_COMMANDES')) {
    return (
      <main className="mx-auto min-h-screen w-full max-w-7xl px-5 py-6">
        <AccessDenied />
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-screen w-full max-w-7xl px-5 py-6">
      <div className="mb-8">
        <p className="text-sm font-bold uppercase tracking-[0.25em] text-[#B0125B]">Encaissement</p>
        <h1 className="mt-3 font-[family-name:var(--font-bodoni)] text-5xl text-[#1C1030]">Caisse</h1>
      </div>
      <CashRegister />
    </main>
  );
}
