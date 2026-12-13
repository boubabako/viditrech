'use client';

import { Download } from 'lucide-react';
import { useState } from 'react';

export function TelechargerTicket({ svg, numero, libelle = 'Enregistrer le ticket en JPG' }: { svg: string; numero: string; libelle?: string }) {
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState('');

  async function telecharger() {
    setEnCours(true);
    setErreur('');
    try {
      const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
      const urlSvg = URL.createObjectURL(blob);
      try {
        const image = await new Promise<HTMLImageElement>((resolve, reject) => {
          const img = new Image();
          img.onload = () => resolve(img);
          img.onerror = () => reject(new Error('image'));
          // Dimensions explicites : indispensables pour Safari iOS.
          img.width = 800;
          img.src = urlSvg;
        });
        if ('decode' in image) {
          await image.decode().catch(() => undefined);
        }

        const largeur = image.naturalWidth || image.width || 800;
        const hauteur = image.naturalHeight || image.height || 800;
        if (!largeur || !hauteur) throw new Error('dimensions');

        const echelle = 2;
        const canvas = document.createElement('canvas');
        canvas.width = largeur * echelle;
        canvas.height = hauteur * echelle;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('canvas');
        ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
        // Fond blanc passé DERRIÈRE le dessin : garantit un ticket lisible même si
        // le navigateur ne rend pas le rectangle de fond du SVG (Safari iOS).
        ctx.globalCompositeOperation = 'destination-over';
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.globalCompositeOperation = 'source-over';

        const urlJpg = canvas.toDataURL('image/jpeg', 0.92);
        const lien = document.createElement('a');
        lien.href = urlJpg;
        lien.download = `ticket-${numero}.jpg`;
        lien.click();
      } finally {
        URL.revokeObjectURL(urlSvg);
      }
    } catch {
      setErreur('Téléchargement impossible dans ce navigateur. Vous pouvez aussi faire une capture d’écran du ticket.');
    } finally {
      setEnCours(false);
    }
  }

  return (
    <div>
      <button type="button" className="bouton mt-6 w-full" onClick={telecharger} disabled={enCours}>
        <Download size={16} /> {enCours ? 'Préparation…' : libelle}
      </button>
      {erreur ? <p className="mt-3 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{erreur}</p> : null}
    </div>
  );
}
