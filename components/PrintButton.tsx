'use client';

export function PrintButton() {
  return (
    <button type="button" className="bouton no-print" onClick={() => window.print()}>
      Imprimer le reçu
    </button>
  );
}
