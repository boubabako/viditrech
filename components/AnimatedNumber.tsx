'use client';

import { useEffect, useRef, useState } from 'react';

export function AnimatedNumber({ value, duration = 1400 }: { value: number; duration?: number }) {
  const [affichage, setAffichage] = useState(0);
  const el = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const noeud = el.current;
    if (!noeud) return;
    let raf = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const debut = performance.now();
      const step = (t: number) => {
        const progression = Math.min(1, (t - debut) / duration);
        setAffichage(Math.round(value * (1 - Math.pow(1 - progression, 3))));
        if (progression < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    });
    observer.observe(noeud);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [value, duration]);

  return (
    <span ref={el} className="tabular-nums">
      {affichage.toLocaleString('fr-FR')}
    </span>
  );
}
