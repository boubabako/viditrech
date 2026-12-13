'use client';

import { usePathname } from 'next/navigation';
import { createContext, useContext, useEffect, useState } from 'react';
import { CLE_APERCU, type ThemeActif } from '@/lib/themes';
import { EffetsCanvas } from './EffetsCanvas';

const EXCLUSIONS = ['/commande/confirmation'];
const ThemeContext = createContext<ThemeActif | null>(null);

export function useThemeEvenement() {
  return useContext(ThemeContext);
}

export function ThemeLayer({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [theme, setTheme] = useState<ThemeActif | null>(null);
  const [apercu, setApercu] = useState(false);
  const [reduit, setReduit] = useState(false);
  const exclu = EXCLUSIONS.some((prefixe) => pathname.startsWith(prefixe));

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const majReduit = () => setReduit(media.matches);
    majReduit();
    media.addEventListener('change', majReduit);

    const brut = new URLSearchParams(window.location.search).get('apercu') === '1' ? localStorage.getItem(CLE_APERCU) : null;
    if (brut) {
      try {
        setTheme(JSON.parse(brut) as ThemeActif);
        setApercu(true);
      } catch {
      }
      localStorage.removeItem(CLE_APERCU);
      window.history.replaceState(null, '', window.location.pathname);
    } else {
      fetch('/api/theme', { cache: 'no-store' })
        .then((reponse) => reponse.json())
        .then((data) => setTheme(data.theme ?? null))
        .catch(() => undefined);
    }
    return () => media.removeEventListener('change', majReduit);
  }, []);

  useEffect(() => {
    const racine = document.documentElement;
    if (!theme || exclu) return;
    racine.setAttribute('data-evenement', theme.id);
    racine.style.setProperty('--theme-principale', theme.principale);
    racine.style.setProperty('--theme-accent', theme.accent);
    racine.style.setProperty('--theme-fond', theme.fond);
    return () => {
      racine.removeAttribute('data-evenement');
      racine.style.removeProperty('--theme-principale');
      racine.style.removeProperty('--theme-accent');
      racine.style.removeProperty('--theme-fond');
    };
  }, [theme, exclu]);

  const actif = theme && !exclu ? theme : null;

  return (
    <ThemeContext.Provider value={actif}>
      {apercu && actif ? <span className="theme-apercu">Aperçu non publié · {actif.nom}</span> : null}
      {actif?.effet && !reduit ? (
        <EffetsCanvas effet={actif.effet} principale={actif.principale} accent={actif.accent} quantite={actif.quantite} vitesse={actif.vitesse} opacite={actif.opacite ?? 90} />
      ) : null}
      {children}
    </ThemeContext.Provider>
  );
}
