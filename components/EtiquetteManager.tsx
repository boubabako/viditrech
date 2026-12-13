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
  const [selection, setSelection] = useState<Set<string>>(new Set());

  const selectionnees = useMemo(
    () => etiquettes.filter((etiquette) => selection.has(etiquette.varianteId)),
    [etiquettes, selection]
  );
  const pages = useMemo(() => chunkEtiquettes(selectionnees, 9), [selectionnees]);

  function toggle(id: string) {
    const next = new Set(selection);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelection(next);
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[380px_1fr]">
      <section className="carte h-fit p-6 no-print">
        <div className="mb-5 flex items-center justify-between gap-3">
          <h2 className="font-[family-name:var(--font-bodoni)] text-3xl text-[#1C1030]">Variantes</h2>
          <button
            type="button"
            className="bouton bouton-clair"
            onClick={() => setSelection(selection.size === etiquettes.length ? new Set() : new Set(etiquettes.map((item) => item.varianteId)))}
          >
            {selection.size === etiquettes.length ? 'Tout désélectionner' : 'Tout sélectionner'}
          </button>
        </div>

        <div className="max-h-[70vh] space-y-3 overflow-auto pr-2">
          {etiquettes.map((etiquette) => (
            <label key={etiquette.varianteId} className="flex cursor-pointer gap-3 rounded-2xl border border-[#1C1030]/10 p-3 hover:bg-[#B0125B]/5">
              <input type="checkbox" checked={selection.has(etiquette.varianteId)} onChange={() => toggle(etiquette.varianteId)} />
              <span>
                <strong>{etiquette.article}</strong><br />
                {etiquette.couleur} · Taille {etiquette.taille}<br />
                <small>{etiquette.prix.toLocaleString('fr-FR')} FCFA</small>
              </span>
            </label>
          ))}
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
              <div key={etiquette.varianteId} className="etiquette">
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
