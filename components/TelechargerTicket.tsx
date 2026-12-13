'use client';

import { Download } from 'lucide-react';
import { useState } from 'react';

type Ligne = { nomArticle: string; couleur: string; taille: string; quantite: number; prixUnitaire: number };

type Props = {
  numero: string;
  client: string;
  telephone: string;
  total: number;
  lignes: Ligne[];
  qrDataUrl?: string;
  livraison?: { adresse: string };
  libelle?: string;
};

function chargerImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('image'));
    img.src = src;
  });
}

// Dessin direct en canvas : aucun SVG imbriqué, donc un rendu identique
// et fiable sur Chrome, Firefox, Safari iOS et Android.
function dessinerTicket(ctx: CanvasRenderingContext2D, donnees: Props, qrImage: HTMLImageElement | null) {
  const largeur = 800;
  const lignes = donnees.lignes;
  const livraison = donnees.livraison;
  const hauteur = (livraison ? 640 : 660) + lignes.length * 34;
  const e = 2; // échelle x2 pour la netteté

  ctx.canvas.width = largeur * e;
  ctx.canvas.height = hauteur * e;
  ctx.scale(e, e);

  // Fond blanc
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, largeur, hauteur);

  // Bandeau fuchsia
  ctx.fillStyle = '#B0125B';
  ctx.fillRect(0, 0, largeur, 150);

  // Logo VIDITRECH (carré prune + V + accent jaune)
  const lx = 400 - 24;
  ctx.save();
  ctx.translate(lx, 6);
  ctx.fillStyle = '#1C1030';
  ctx.beginPath();
  ctx.roundRect(0, 0, 48, 48, 11);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.moveTo(9, 12); ctx.lineTo(18, 36); ctx.lineTo(22.5, 25.5); ctx.lineTo(15, 12); ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(22.5, 12); ctx.lineTo(34.5, 34.5); ctx.lineTo(28.5, 34.5); ctx.lineTo(22.5, 22.5); ctx.lineTo(19.5, 12); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#FFD23F';
  ctx.beginPath();
  ctx.moveTo(30, 15); ctx.lineTo(39, 10.5); ctx.lineTo(36, 21); ctx.lineTo(30, 21); ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Textes du bandeau
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'italic 700 40px Georgia, serif';
  ctx.fillText('VIDITRECH', 400, 100);
  ctx.fillStyle = '#FFD23F';
  ctx.font = '800 18px Arial, sans-serif';
  ctx.fillText(livraison ? '✦ REÇU DE COMMANDE ✦' : '✦ TICKET DE COMMANDE ✦', 400, 133);

  // Client + numéro
  ctx.fillStyle = '#1C1030';
  ctx.font = '700 34px Georgia, serif';
  ctx.fillText(donnees.client.toUpperCase(), 400, 205);
  ctx.font = '24px monospace';
  ctx.fillText(`N° ${donnees.numero} · ${donnees.telephone}`, 400, 240);

  let y = 260;
  if (livraison) {
    ctx.fillStyle = '#635975';
    ctx.font = '17px Arial, sans-serif';
    const adresse = livraison.adresse.length > 58 ? `${livraison.adresse.slice(0, 55)}…` : livraison.adresse;
    ctx.fillText(`Livraison : ${adresse}`, 400, 272);
    // Bloc jaune paiement livreur
    ctx.fillStyle = '#FFD23F';
    ctx.fillRect(110, 292, 580, 110);
    ctx.fillStyle = '#1C1030';
    ctx.font = '900 26px Arial, sans-serif';
    ctx.fillText(`${donnees.total.toLocaleString('fr-FR')} FCFA`, 400, 337);
    ctx.fillStyle = '#B0125B';
    ctx.font = '800 19px Arial, sans-serif';
    ctx.fillText('À payer en espèces avec le livreur', 400, 375);
    // Bandeau livraison en cours
    ctx.fillStyle = '#1C1030';
    ctx.fillRect(230, 418, 340, 46);
    ctx.fillStyle = '#FFD23F';
    ctx.font = '800 18px Arial, sans-serif';
    ctx.fillText('LIVRAISON EN COURS', 400, 448);
    y = 528;
  } else {
    // Total jaune
    ctx.fillStyle = '#FFD23F';
    ctx.fillRect(230, 260, 340, 52);
    ctx.fillStyle = '#1C1030';
    ctx.font = '900 26px Arial, sans-serif';
    ctx.fillText(`${donnees.total.toLocaleString('fr-FR')} FCFA`, 400, 297);
    // QR code
    if (qrImage) {
      ctx.drawImage(qrImage, 310, 330, 180, 180);
    }
    y = 548;
  }

  // Articles
  ctx.fillStyle = '#B0125B';
  ctx.font = '800 16px Arial, sans-serif';
  ctx.fillText('— VOS ARTICLES —', 400, y);
  lignes.forEach((ligne, index) => {
    const yy = (livraison ? 590 : 590) + index * 34;
    ctx.fillStyle = '#1C1030';
    ctx.font = '22px Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${ligne.nomArticle} · ${ligne.couleur} · ${ligne.taille} × ${ligne.quantite}`, 54, yy);
    ctx.textAlign = 'right';
    ctx.fillText(`${(ligne.prixUnitaire * ligne.quantite).toLocaleString('fr-FR')} FCFA`, 746, yy);
    ctx.textAlign = 'center';
  });

  // Pied de page
  ctx.fillStyle = '#1C1030';
  ctx.globalAlpha = 0.6;
  ctx.font = '15px Arial, sans-serif';
  ctx.fillText(
    livraison ? 'Préparez le montant exact si possible — le livreur arrive bientôt' : 'Présentez ce ticket à la caisse pour payer et retirer vos articles',
    400,
    hauteur - 74
  );
  ctx.globalAlpha = 1;
  ctx.fillRect(0, hauteur - 56, largeur, 56);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '17px Arial, sans-serif';
  ctx.fillText(livraison ? 'Merci de votre confiance ✦ VIDITRECH' : 'Présentez ce ticket à la caisse ✦', 400, hauteur - 20);
}

export function TelechargerTicket(props: Props) {
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState('');

  async function telecharger() {
    setEnCours(true);
    setErreur('');
    try {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('canvas');
      const qrImage = props.qrDataUrl ? await chargerImage(props.qrDataUrl) : null;
      dessinerTicket(ctx, props, qrImage);

      const urlJpg = canvas.toDataURL('image/jpeg', 0.92);
      const lien = document.createElement('a');
      lien.href = urlJpg;
      lien.download = `ticket-${props.numero}.jpg`;
      lien.click();
    } catch {
      setErreur('Téléchargement impossible dans ce navigateur. Vous pouvez aussi faire une capture d’écran du ticket.');
    } finally {
      setEnCours(false);
    }
  }

  return (
    <div>
      <button type="button" className="bouton mt-6 w-full" onClick={telecharger} disabled={enCours}>
        <Download size={16} /> {enCours ? 'Préparation…' : props.libelle ?? 'Enregistrer le ticket en JPG'}
      </button>
      {erreur ? <p className="mt-3 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{erreur}</p> : null}
    </div>
  );
}
