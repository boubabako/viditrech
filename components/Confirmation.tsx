'use client';

import { AlertTriangle, X } from 'lucide-react';
import { useCallback, useRef, useState } from 'react';

type Demande = {
  titre: string;
  message: string;
  danger?: boolean;
  resolution: (oui: boolean) => void;
};

// Remplace window.confirm par une boîte de dialogue animée aux couleurs VIDITRECH.
export function useConfirmation() {
  const [demande, setDemande] = useState<Demande | null>(null);
  const [fermeture, setFermeture] = useState(false);
  const fileAttente = useRef<Demande | null>(null);

  const confirmer = useCallback((titre: string, message: string, danger = true) => {
    return new Promise<boolean>((resolution) => {
      setFermeture(false);
      setDemande({ titre, message, danger, resolution });
    });
  }, []);

  function repondre(oui: boolean) {
    if (!demande) return;
    fileAttente.current = demande;
    setFermeture(true);
    window.setTimeout(() => {
      fileAttente.current?.resolution(oui);
      fileAttente.current = null;
      setDemande(null);
      setFermeture(false);
    }, 180);
  }

  const modal = demande ? (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-label={demande.titre}
      className={`fixed inset-0 z-[95] flex items-center justify-center p-5 transition-opacity duration-200 ${fermeture ? 'opacity-0' : 'opacity-100'}`}
    >
      <button
        type="button"
        aria-label="Fermer"
        className="absolute inset-0 bg-[#1C1030]/60 backdrop-blur-sm"
        onClick={() => repondre(false)}
      />
      <div className={`relative w-full max-w-md overflow-hidden rounded-[2rem] bg-white shadow-2xl transition-all duration-200 ${fermeture ? 'scale-95 opacity-0' : 'popup-entree scale-100'}`}>
        <div className="h-1.5 bg-gradient-to-r from-[#FFD23F] via-[#FF8A00] to-[#B0125B]" />
        <div className="p-7">
          <div className="flex items-start gap-4">
            <span className={`flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl p-3 shadow-lg ${demande.danger ? 'bg-[#B0125B] text-white' : 'bg-[#FFD23F] text-[#1C1030]'}`}>
              <AlertTriangle size={22} />
            </span>
            <div className="min-w-0">
              <h2 className="font-[family-name:var(--font-bodoni)] text-2xl text-[#1C1030]">{demande.titre}</h2>
              <p className="mt-2 text-sm leading-6 text-[#635975]">{demande.message}</p>
            </div>
            <button type="button" aria-label="Fermer" className="rounded-full p-1.5 text-[#1C1030]/40 transition hover:bg-[#1C1030]/5 hover:text-[#1C1030]" onClick={() => repondre(false)}>
              <X size={18} />
            </button>
          </div>
          <div className="mt-7 flex gap-3">
            <button type="button" className="bouton bouton-clair flex-1" onClick={() => repondre(false)} autoFocus>
              Annuler
            </button>
            <button type="button" className="bouton flex-1" onClick={() => repondre(true)}>
              Confirmer
            </button>
          </div>
        </div>
      </div>
    </div>
  ) : null;

  return { confirmer, modal };
}

// Popup d'information simple (remplace alert)
export function InfoPopup({ titre, message, onFermer }: { titre: string; message: string; onFermer: () => void }) {
  return (
    <div role="dialog" aria-modal="true" aria-label={titre} className="fixed inset-0 z-[95] flex items-center justify-center p-5">
      <button type="button" aria-label="Fermer" className="absolute inset-0 bg-[#1C1030]/60 backdrop-blur-sm" onClick={onFermer} />
      <div className="popup-entree relative w-full max-w-md overflow-hidden rounded-[2rem] bg-white shadow-2xl">
        <div className="h-1.5 bg-gradient-to-r from-[#FFD23F] via-[#FF8A00] to-[#B0125B]" />
        <div className="p-7">
          <h2 className="font-[family-name:var(--font-bodoni)] text-2xl text-[#1C1030]">{titre}</h2>
          <p className="mt-2 text-sm leading-6 text-[#635975]">{message}</p>
          <button type="button" className="bouton mt-6 w-full" onClick={onFermer} autoFocus>Compris</button>
        </div>
      </div>
    </div>
  );
}
