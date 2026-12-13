import { redirect } from 'next/navigation';
import { AccessDenied } from '@/components/AccessDenied';
import { AuditTable } from '@/components/AuditTable';
import { getAuth } from '@/lib/auth';
import { db } from '@/lib/db';
import { hasPermission } from '@/lib/permissions';

export const dynamic = 'force-dynamic';

export default async function AuditPage() {
  const auth = await getAuth();
  if (!auth) redirect('/equipe/connexion');

  if (!hasPermission(auth.user.role, 'TABLEAU_BORD_ET_AUDIT')) {
    return (
      <main className="mx-auto min-h-screen w-full max-w-6xl px-5 py-6">
        <AccessDenied />
      </main>
    );
  }

  const logs = await db.auditLog.findMany({
    orderBy: { createdAt: 'desc' },
    take: 100,
    include: { actor: { select: { nom: true, email: true, role: true } } }
  });

  return (
    <main className="mx-auto min-h-screen w-full max-w-6xl px-5 py-6">
      <div className="mb-8">
        <p className="text-sm font-bold uppercase tracking-[0.25em] text-[#B0125B]">Traçabilité</p>
        <h1 className="mt-3 font-[family-name:var(--font-bodoni)] text-5xl text-[#1C1030]">
          Journal d’audit
        </h1>
      </div>

      <AuditTable
        logs={logs.map((log) => ({
          id: log.id,
          createdAt: log.createdAt.toISOString(),
          action: log.action,
          entityType: log.entityType,
          auteur: log.actor ? `${log.actor.nom} (${log.actor.email})` : 'Système'
        }))}
      />
    </main>
  );
}
