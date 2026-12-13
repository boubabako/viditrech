import { EquipeSidebar } from '@/components/EquipeSidebar';
import { getAuth } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function EquipeLayout({ children }: { children: React.ReactNode }) {
  const auth = await getAuth();

  if (!auth) {
    return <>{children}</>;
  }

  return (
    <div className="zone-admin min-h-screen">
      <EquipeSidebar role={auth.user.role} nom={auth.user.nom} />
      <div className="pb-28 lg:pb-0 lg:pl-[280px]">{children}</div>
    </div>
  );
}
