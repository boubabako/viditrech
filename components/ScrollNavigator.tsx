'use client';

import { ArrowDown, ArrowUp } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

export function ScrollNavigator() {
  const pathname = usePathname();
  const [position, setPosition] = useState<'haut' | 'bas'>('bas');
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    function mesurer() {
      const defilement = window.scrollY;
      const hauteurPage = document.documentElement.scrollHeight;
      const hauteurEcran = window.innerHeight;
      const basAtteint = defilement + hauteurEcran >= hauteurPage - 80;
      setVisible(hauteurPage > hauteurEcran * 1.6);
      setPosition(defilement > 300 && !basAtteint ? 'haut' : 'bas');
    }
    mesurer();
    window.addEventListener('scroll', mesurer, { passive: true });
    window.addEventListener('resize', mesurer);
    return () => {
      window.removeEventListener('scroll', mesurer);
      window.removeEventListener('resize', mesurer);
    };
  }, [pathname]);

  if (pathname.startsWith('/equipe') || !visible) return null;

  function aller() {
    if (position === 'haut') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' });
    }
  }

  return (
    <button
      type="button"
      onClick={aller}
      aria-label={position === 'haut' ? 'Aller en haut de la page' : 'Aller en bas de la page'}
      title={position === 'haut' ? 'Haut de page' : 'Bas de page'}
      className="fixed bottom-28 right-4 z-40 flex h-11 w-11 items-center justify-center rounded-full bg-[#B0125B] text-[#FFD23F] shadow-xl shadow-[#B0125B]/40 ring-2 ring-white/70 transition-all duration-300 hover:scale-110 hover:bg-[#1C1030] active:scale-95 md:bottom-6 md:right-6"
    >
      {position === 'haut' ? <ArrowUp size={19} /> : <ArrowDown size={19} />}
    </button>
  );
}
