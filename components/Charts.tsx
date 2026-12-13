type PointVente = { libelle: string; valeur: number };

export type SegmentVente = { libelle: string; valeur: number };

const COULEURS = ['#B0125B', '#1C1030', '#FFD23F', '#0F766E', '#6D28D9', '#B45309', '#0284C7', '#DC2626'];

function formatFcfa(value: number) {
  return `${value.toLocaleString('fr-FR')} FCFA`;
}

export function CourbeVentes({ points }: { points: PointVente[] }) {
  const w = 800;
  const h = 240;
  const pad = { gauche: 70, droite: 24, haut: 24, bas: 44 };
  const largeur = w - pad.gauche - pad.droite;
  const hauteur = h - pad.haut - pad.bas;
  const max = Math.max(1, ...points.map((point) => point.valeur));
  const stepY = hauteur / 4;

  const coords = points.map((point, index) => ({
    x: pad.gauche + (points.length === 1 ? largeur / 2 : (index * largeur) / (points.length - 1)),
    y: pad.haut + hauteur - (hauteur * point.valeur) / max,
    ...point
  }));

  const courbe = coords
    .map((coord, index) => {
      if (!index) return `M ${coord.x} ${coord.y}`;
      const precedent = coords[index - 1];
      const midX = (precedent.x + coord.x) / 2;
      return `C ${midX} ${precedent.y}, ${midX} ${coord.y}, ${coord.x} ${coord.y}`;
    })
    .join(' ');

  const zone = coords.length
    ? `${courbe} L ${coords[coords.length - 1].x} ${pad.haut + hauteur} L ${coords[0].x} ${pad.haut + hauteur} Z`
    : '';

  return (
    <div className="overflow-x-auto pb-1" style={{ WebkitOverflowScrolling: 'touch' }}>
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full min-w-[560px]" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Courbe des ventes">
        <defs>
          <linearGradient id="zoneVentes" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#B0125B" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#B0125B" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {[0, 1, 2, 3, 4].map((index) => {
          const y = pad.haut + index * stepY;
          const valeur = Math.round(max - (max * index) / 4);
          return (
            <g key={index}>
              <line x1={pad.gauche} x2={w - pad.droite} y1={y} y2={y} stroke="#1C1030" strokeOpacity="0.08" />
              <text x={pad.gauche - 10} y={y + 5} textAnchor="end" fontSize="11" fill="#1C1030" opacity="0.5">
                {valeur >= 1000 ? `${Math.round(valeur / 1000)}k` : valeur}
              </text>
            </g>
          );
        })}

        {zone ? <path d={zone} fill="url(#zoneVentes)" /> : null}
        {courbe ? <path d={courbe} fill="none" stroke="#B0125B" strokeWidth="3.5" strokeLinecap="round" /> : null}

        {coords.map((coord) => (
          <g key={coord.libelle}>
            <circle cx={coord.x} cy={coord.y} r="5" fill="#B0125B" stroke="#FFD23F" strokeWidth="2" />
            <text x={coord.x} y={coord.y - 12} textAnchor="middle" fontSize="10" fontWeight="700" fill="#1C1030">
              {coord.valeur >= 1000 ? `${(coord.valeur / 1000).toFixed(0)}k` : coord.valeur}
            </text>
            <text x={coord.x} y={h - pad.bas + 18} textAnchor="middle" fontSize="10" fill="#1C1030" opacity="0.55">
              {coord.libelle}
            </text>
          </g>
        ))}
      </svg>
      <p className="mt-1 text-center text-[11px] font-semibold text-[#1C1030]/40 sm:hidden">← glissez pour voir toute la courbe →</p>
    </div>
  );
}

export function AnneauVentes({ segments }: { segments: SegmentVente[] }) {
  const total = segments.reduce((sum, segment) => sum + segment.valeur, 0);
  const r = 58;
  const circonference = 2 * Math.PI * r;
  let progression = 0;

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row sm:gap-10">
      <svg viewBox="0 0 160 160" className="h-44 w-44 -rotate-90" role="img" aria-label="Répartition circulaire">
        <circle cx="80" cy="80" r={r} fill="none" stroke="#1C1030" strokeOpacity="0.08" strokeWidth="22" />
        {total > 0
          ? segments.map((segment, index) => {
              const fraction = segment.valeur / total;
              const debut = progression;
              progression += fraction;
              return (
                <circle
                  key={segment.libelle}
                  cx="80"
                  cy="80"
                  r={r}
                  fill="none"
                  stroke={COULEURS[index % COULEURS.length]}
                  strokeWidth="22"
                  strokeDasharray={`${fraction * circonference} ${circonference}`}
                  strokeDashoffset={-debut * circonference}
                  strokeLinecap="butt"
                />
              );
            })
          : null}
        <circle cx="80" cy="80" r="34" fill="#FFF9FB" />
      </svg>
      <div className="w-full space-y-2">
        {segments.map((segment, index) => {
          const pourcentage = total ? Math.round((segment.valeur / total) * 100) : 0;
          return (
            <div key={segment.libelle} className="flex items-center gap-3 text-sm">
              <span className="h-3.5 w-3.5 shrink-0 rounded-full" style={{ background: COULEURS[index % COULEURS.length] }} />
              <span className="min-w-0 flex-1 truncate font-semibold text-[#1C1030]">{segment.libelle}</span>
              <span className="font-bold text-[#1C1030]/60">{pourcentage}%</span>
              <span className="w-24 text-right font-bold text-[#B0125B]">{formatFcfa(segment.valeur)}</span>
            </div>
          );
        })}
        {!segments.length ? <p className="text-sm text-[#1C1030]/55">Aucune donnée sur la période.</p> : null}
      </div>
    </div>
  );
}

export function BarresVentes({ segments }: { segments: SegmentVente[] }) {
  const max = Math.max(1, ...segments.map((segment) => segment.valeur));
  const liste = segments.slice(0, 8);

  return (
    <div className="flex h-56 items-end gap-4 overflow-x-auto pb-2">
      {liste.map((segment, index) => {
        const hauteur = Math.max(6, (segment.valeur / max) * 100);
        return (
          <div key={segment.libelle} className="group flex h-full min-w-[70px] flex-1 flex-col items-center justify-end gap-2">
            <span className="text-xs font-bold text-[#1C1030]/60 transition group-hover:text-[#B0125B]">
              {segment.valeur >= 1000 ? `${Math.round(segment.valeur / 1000)}k` : segment.valeur}
            </span>
            <div
              className="w-full max-w-14 rounded-t-2xl shadow-lg transition-all duration-300 group-hover:scale-y-105"
              style={{
                height: `${hauteur}%`,
                background: `linear-gradient(180deg, ${COULEURS[index % COULEURS.length]}, #1C1030)`
              }}
              title={`${segment.libelle} · ${formatFcfa(segment.valeur)}`}
            />
            <span className="w-full truncate text-center text-[11px] font-semibold text-[#1C1030]/60" title={segment.libelle}>
              {segment.libelle}
            </span>
          </div>
        );
      })}
      {!liste.length ? <p className="w-full text-center text-sm text-[#1C1030]/55">Aucune donnée sur la période.</p> : null}
    </div>
  );
}
