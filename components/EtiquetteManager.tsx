'use client';

import { useMemo, useState } from 'react';
import { chunkEtiquettes } from '@/lib/labels';
import { LogoMark } from './Logo';

type Etiquette = {
  varianteId: string;
  article: string;
  rayon: string;
  couleur: string;
  taille: string;
  prix: number;
  qrToken: string;
  qrDataUrl: string;
};

export function EtiquetteManager({ etiquettes }: { etiquettes: Etiquette[] }) {
  // Chaque variante sélectionnée a un nombre d'exemplaires à dupliquer sur la feuille.
  const [copies, setCopies] = useState<Map<string, number>>(new Map());

  const selectionnees = useMemo(() => {
    // Chaque étiquette apparaît autant de fois que demandé dans la planche.
    const liste: Array<Etiquette & { exemplaire: number }> = [];
    for (const etiquette of etiquettes) {
      const nombre = copies.get(etiquette.varianteId) ?? 0;
      for (let i = 0; i < nombre; i += 1) {
        liste.push({ ...etiquette, exemplaire: i });
      }
    }
    return liste;
  }, [etiquettes, copies]);
  const pages = useMemo(() => chunkEtiquettes(selectionnees, 9), [selectionnees]);

  function definirCopies(id: string, nombre: number) {
    const next = new Map(copies);
    if (nombre <= 0) next.delete(id);
    else next.set(id, Math.min(45, nombre));
    setCopies(next);
  }

  function toggle(id: string) {
    definirCopies(id, copies.has(id) ? 0 : 1);
  }


  return (
    <div className="grid gap-8 lg:grid-cols-[380px_1fr]">
      <section className="carte h-fit p-6 no-print">
        <div className="mb-5 flex items-center justify-between gap-3">
          <h2 className="font-[family-name:var(--font-bodoni)] text-3xl text-[#1C1030]">Variantes</h2>
          <button
            type="button"
            className="bouton bouton-clair"
            onClick={() => setCopies(copies.size === etiquettes.length ? new Map() : new Map(etiquettes.map((item) => [item.varianteId, 1])))}
          >
            {copies.size === etiquettes.length ? 'Tout désélectionner' : 'Tout sélectionner'}
          </button>
        </div>

        <div className="max-h-[70vh] space-y-3 overflow-auto pr-2">
          {etiquettes.map((etiquette) => {
            const nombre = copies.get(etiquette.varianteId) ?? 0;
            const active = nombre > 0;
            return (
              <div key={etiquette.varianteId} className={`flex items-center gap-3 rounded-2xl border p-3 transition ${active ? 'border-[#B0125B] bg-[#B0125B]/5' : 'border-[#1C1030]/10 hover:bg-[#B0125B]/5'}`}>
                <input type="checkbox" className="mt-1 shrink-0 cursor-pointer" checked={active} onChange={() => toggle(etiquette.varianteId)} aria-label={`Sélectionner ${etiquette.article}`} />
                <label className="min-w-0 flex-1 cursor-pointer" onClick={() => toggle(etiquette.varianteId)}>
                  <strong>{etiquette.article}</strong><br />
                  {etiquette.couleur} · Taille {etiquette.taille}<br />
                  <small>{etiquette.prix.toLocaleString('fr-FR')} FCFA</small>
                </label>
                {active ? (
                  <label className="flex shrink-0 items-center gap-1.5 text-xs font-bold text-[#B0125B]">
                    ×
                    <input
                      type="number"
                      min={1}
                      max={45}
                      value={nombre}
                      onChange={(event) => definirCopies(etiquette.varianteId, Number(event.target.value) || 1)}
                      onClick={(event) => event.stopPropagation()}
                      className="champ !w-16 !px-2 !py-1 text-center text-sm"
                      aria-label={`Nombre d'exemplaires de ${etiquette.article}`}
                    />
                  </label>
                ) : null}
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex items-center justify-between gap-4">
          <p className="font-bold">{selectionnees.length} étiquette(s) · {pages.length} page(s)</p>
          <button type="button" className="bouton" onClick={() => window.print()} disabled={!selectionnees.length}>
            Imprimer
          </button>
        </div>
      </section>

      <section className="no-print-mobile-scroll space-y-6 overflow-x-auto pb-4">
        {pages.length ? pages.map((page, pageIndex) => (
          <div key={pageIndex} className="a4-page carte">
            {page.map((etiquette) => (
              <div key={`${etiquette.varianteId}-${etiquette.exemplaire}`} className="etiquette">
                <div className="etiquette-haut">
                  <span className="etiquette-logo"><LogoMark size={26} /></span>
                  <p className="etiquette-marque">VIDITRECH</p>
                  <p className="etiquette-collection">✦ NOUVELLE COLLECTION ✦</p>
                </div>
                <div className="etiquette-corps">
                  <p className="etiquette-titre">{etiquette.article}</p>
                  <div className="etiquette-details">
                    <span><i />{etiquette.couleur}</span>
                    <span>Taille {etiquette.taille}</span>
                  </div>
                  <p className="etiquette-prix">{etiquette.prix.toLocaleString('fr-FR')} FCFA</p>
                  <img src={etiquette.qrDataUrl} alt={`QR ${etiquette.article}`} />
                  <p className="etiquette-token">ART-{etiquette.qrToken.slice(0, 5).toUpperCase()}</p>
                </div>
                <div className="etiquette-bas">Portez-le, brillez ✦</div>
              </div>
            ))}
          </div>
        )) : (
          <div className="carte p-8 text-center text-[#1C1030]/65 no-print">
            Sélectionnez des variantes pour générer des planches de 9 étiquettes.
          </div>
        )}
      </section>
    </div>
  );
}
