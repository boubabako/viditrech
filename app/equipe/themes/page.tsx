import { redirect } from 'next/navigation';
import { AccessDenied } from '@/components/AccessDenied';
import { ThemeManager } from '@/components/ThemeManager';
import { getAuth } from '@/lib/auth';
import { db } from '@/lib/db';
import { hasPermission } from '@/lib/permissions';
import { normaliserConfig } from '@/lib/themes';

export const dynamic = 'force-dynamic';

export default async function ThemesPage() {
  const auth = await getAuth();
  if (!auth) redirect('/equipe/connexion');

  if (!hasPermission(auth.user.role, 'ADMINISTRATION')) {
    return (
      <main className="mx-auto min-h-screen w-full max-w-6xl px-5 py-6">
        <AccessDenied />
      </main>
    );
  }

  const row = await db.contenuSite.findUnique({ where: { cle: 'theme.config' } });

  return (
    <main className="mx-auto min-h-screen w-full max-w-6xl px-5 py-6">
      <div className="mb-8">
        <p className="text-sm font-bold uppercase tracking-[0.25em] text-[#B0125B]">Administration</p>
        <h1 className="mt-3 font-[family-name:var(--font-bodoni)] text-5xl text-[#1C1030]">Thèmes et événements</h1>
        <p className="mt-3 max-w-2xl text-[#635975]">
          Pendant la période d’un événement, le site public prend ses couleurs, affiche son message et son effet animé.
          En dehors, le thème normal VIDITRECH s’applique. La caisse, l’administration et le ticket ne changent jamais.
        </p>
      </div>
      <ThemeManager configInitiale={normaliserConfig(row?.valeur)} />
    </main>
  );
}
