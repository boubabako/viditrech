'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { LogoMark } from './Logo';

export function LoaderGlobal() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(true);
  const [disparition, setDisparition] = useState(false);

  useEffect(() => {
    setVisible(true);
    setDisparition(false);
    const minuterie = window.setTimeout(() => setDisparition(true), 650);
    const fin = window.setTimeout(() => setVisible(false), 1000);
    return () => {
      window.clearTimeout(minuterie);
      window.clearTimeout(fin);
    };
  }, [pathname]);

  // Affiche le loader immédiatement dès qu'on clique sur un lien interne,
  // sans attendre que la nouvelle page soit prête.
  useEffect(() => {
    function auClic(event: MouseEvent) {
      const cible = (event.target as HTMLElement).closest('a');
      if (!cible) return;
      const href = cible.getAttribute('href') ?? '';
      if (!href.startsWith('/') || href === pathname || href.startsWith('/#') || cible.target === '_blank' || cible.hasAttribute('download')) return;
      setVisible(true);
      setDisparition(false);
    }
    document.addEventListener('click', auClic, true);
    return () => document.removeEventListener('click', auClic, true);
  }, [pathname]);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[90] flex flex-col items-center justify-center gap-6 bg-[#F6F2F8] transition-opacity duration-300 ${
        disparition ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div className="relative flex items-center justify-center">
        <span className="loader-anneau absolute h-32 w-32 rounded-full border-4 border-[#FFD23F]/60" />
        <span className="loader-anneau absolute h-32 w-32 rounded-full border-4 border-[#B0125B]/40" style={{ animationDelay: '0.35s' }} />
        <span className="loader-logo">
          <LogoMark size={76} />
        </span>
      </div>
      <p className="loader-texte font-[family-name:var(--font-bodoni)] text-2xl font-bold italic tracking-wide text-[#1C1030]">
        VIDITRECH
      </p>
      <div className="h-1.5 w-40 overflow-hidden rounded-full bg-[#1C1030]/10">
        <div className="loader-barre h-full rounded-full bg-gradient-to-r from-[#B0125B] to-[#FFD23F]" />
      </div>
    </div>
  );
}
