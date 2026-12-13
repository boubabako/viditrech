'use client';

import { useEffect, useState } from 'react';

// Champ quantité qui laisse le client taper librement (mobile) :
// la valeur n'est validée qu'au moment où l'on quitte le champ,
// au lieu de se réinitialiser à chaque frappe.
export function QuantiteInput({ valeur, max, onChange, ariaLabel }: { valeur: number; max: number; onChange: (quantite: number) => void; ariaLabel: string }) {
  const [texte, setTexte] = useState(String(valeur));
  const [focus, setFocus] = useState(false);

  useEffect(() => {
    if (!focus) setTexte(String(valeur));
  }, [valeur, focus]);

  function valider() {
    const nombre = Number.parseInt(texte, 10);
    if (Number.isNaN(nombre) || nombre < 1) {
      onChange(1);
    } else {
      onChange(Math.min(nombre, max));
    }
    setFocus(false);
  }

  return (
    <input
      className="champ"
      type="number"
      inputMode="numeric"
      min={1}
      max={max}
      value={texte}
      onFocus={() => setFocus(true)}
      onChange={(event) => {
        const brut = event.target.value;
        setTexte(brut);
        // Mise à jour immédiate si la valeur tapée est déjà valide.
        const nombre = Number.parseInt(brut, 10);
        if (!Number.isNaN(nombre) && nombre >= 1 && nombre <= max) onChange(nombre);
      }}
      onBlur={valider}
      onKeyDown={(event) => {
        if (event.key === 'Enter') (event.target as HTMLInputElement).blur();
      }}
      aria-label={ariaLabel}
    />
  );
}
