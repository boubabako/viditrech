'use client';

import { LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function LogoutButton({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const [chargement, setChargement] = useState(false);

  async function logout() {
    setChargement(true);
    await fetch('/api/auth/deconnexion', { method: 'POST' }).catch(() => undefined);
    router.replace('/equipe/connexion');
    router.refresh();
  }

  if (compact) {
    return (
      <button
        type="button"
        onClick={logout}
        disabled={chargement}
        aria-label="Déconnexion"
        className="rounded-full bg-white/10 p-2.5 text-white transition hover:bg-[#B0125B]"
      >
        <LogOut size={16} />
      </button>
    );
  }

  return (
    <button
      type="button"
      className="bouton w-full justify-center bg-white text-[#1C1030] hover:bg-[#FFD23F]"
      onClick={logout}
      disabled={chargement}
    >
      <LogOut size={16} />
      {chargement ? 'Déconnexion…' : 'Déconnexion'}
    </button>
  );
}
