'use client';

import { PREFIXE_VOEU } from '@/lib/themes';
import { useThemeEvenement } from './ThemeLayer';

export function VoeuEvenement() {
  const theme = useThemeEvenement();

  return (
    <p className="animate-pop mt-6 text-sm font-extrabold uppercase tracking-[0.3em] text-[#635975]" style={{ animationDelay: '0.1s' }}>
      {theme ? (
        <>
          {PREFIXE_VOEU} <span className="text-[#B0125B]">{theme.message}</span>
        </>
      ) : (
        'VIDITRECH'
      )}
    </p>
  );
}
