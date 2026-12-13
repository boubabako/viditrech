import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ConfettiBurst } from '@/components/ConfettiBurst';
import { PublicNav } from '@/components/PublicNav';
import { TelechargerTicket } from '@/components/TelechargerTicket';
import { db } from '@/lib/db';
import { formatTelephoneCI } from '@/lib/phone';
import { qrDataUrl } from '@/lib/qr';

export const dynamic = 'force-dynamic';

type Props = {
  params: Promise<{ numero: string }>;
  searchParams: Promise<{ cle?: string }>;
};

function escapeXml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

// Logo VIDITRECH centré au-dessus de l'écriture (remplace l'ancien cercle)
const LOGO_SVG = '<g transform="translate(376,6) scale(0.75)"><rect width="64" height="64" rx="14" fill="#1C1030"/><path d="M12 16 L24 48 L30 34 L20 16 Z" fill="white"/><path d="M30 16 L46 46 L38 46 L30 30 L26 16 Z" fill="white"/><path d="M40 20 L52 14 L48 28 L40 28 Z" fill="#FFD23F"/></g>';

function ticketSvg(input: {
  numero: string;
  client: string;
  telephone: string;
  total: number;
  statut: string;
  lignes: Array<{ nomArticle: string; couleur: string; taille: string; quantite: number; prixUnitaire: number }>;
  qr: string;
}) {
  const height = 660 + input.lignes.length * 34;
  const lignes = input.lignes
    .map((ligne, index) => {
      const y = 590 + index * 34;
      const texte = `${ligne.nomArticle} · ${ligne.couleur} · ${ligne.taille} Ã— ${ligne.quantite}`;
      const prix = `${(ligne.prixUnitaire * ligne.quantite).toLocaleString('fr-FR')} FCFA`;
      return `<text x="54" y="${y}" font-size="22" fill="#1C1030">${escapeXml(texte)}</text><text x="746" y="${y}" font-size="22" text-anchor="end" fill="#1C1030">${escapeXml(prix)}</text>`;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="800" height="${height}" viewBox="0 0 800 ${height}">
    <rect width="800" height="${height}" fill="white"/>
    <rect width="800" height="150" fill="#B0125B"/>
    ${LOGO_SVG}
    <text x="400" y="100" font-family="Georgia, serif" font-size="40" font-style="italic" font-weight="700" text-anchor="middle" fill="white">VIDITRECH</text>
    <text x="400" y="133" font-size="18" font-weight="800" letter-spacing="6" text-anchor="middle" fill="#FFD23F">âœ¦ TICKET DE COMMANDE âœ¦</text>
    <text x="400" y="205" font-family="Georgia, serif" font-size="34" font-weight="700" text-anchor="middle" fill="#1C1030">${escapeXml(input.client)}</text>
    <text x="400" y="240" font-family="monospace" font-size="24" text-anchor="middle" fill="#1C1030">N° ${escapeXml(input.numero)} · ${escapeXml(input.telephone)}</text>
    <rect x="230" y="260" width="340" height="52" fill="#FFD23F"/>
    <text x="400" y="297" font-size="26" font-weight="900" text-anchor="middle" fill="#1C1030">${input.total.toLocaleString('fr-FR')} FCFA</text>
    <image xlink:href="${input.qr}" href="${input.qr}" x="310" y="330" width="180" height="180"/>
    <text x="400" y="548" font-size="16" font-weight="800" letter-spacing="3" text-anchor="middle" fill="#B0125B">— VOS ARTICLES —</text>
    <text x="400" y="${height - 74}" font-size="15" text-anchor="middle" fill="#1C1030" opacity="0.6">Statut : ${escapeXml(input.statut)}</text>
    <rect x="0" y="${height - 56}" width="800" height="56" fill="#1C1030"/>
    <text x="400" y="${height - 20}" font-size="17" text-anchor="middle" fill="white">Présentez ce ticket à la caisse âœ¦</text>
    ${lignes}
  </svg>`;
}

function recuLivraisonSvg(input: {
  numero: string;
  client: string;
  telephone: string;
  adresse: string;
  total: number;
  lignes: Array<{ nomArticle: string; couleur: string; taille: string; quantite: number; prixUnitaire: number }>;
}) {
  const height = 660 + input.lignes.length * 34;
  const lignes = input.lignes
    .map((ligne, index) => {
      const y = 590 + index * 34;
      const texte = `${ligne.nomArticle} · ${ligne.couleur} · ${ligne.taille} Ã— ${ligne.quantite}`;
      const prix = `${(ligne.prixUnitaire * ligne.quantite).toLocaleString('fr-FR')} FCFA`;
      return `<text x="54" y="${y}" font-size="22" fill="#1C1030">${escapeXml(texte)}</text><text x="746" y="${y}" font-size="22" text-anchor="end" fill="#1C1030">${escapeXml(prix)}</text>`;
    })
    .join('');
  const adresse = input.adresse.length > 58 ? `${input.adresse.slice(0, 55)}…` : input.adresse;

  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="800" height="${height}" viewBox="0 0 800 ${height}">
    <rect width="800" height="${height}" fill="white"/>
    <rect width="800" height="150" fill="#B0125B"/>
    ${LOGO_SVG}
    <text x="400" y="100" font-family="Georgia, serif" font-size="40" font-style="italic" font-weight="700" text-anchor="middle" fill="white">VIDITRECH</text>
    <text x="400" y="133" font-size="18" font-weight="800" letter-spacing="6" text-anchor="middle" fill="#FFD23F">âœ¦ REÃ‡U DE COMMANDE âœ¦</text>
    <text x="400" y="205" font-family="Georgia, serif" font-size="34" font-weight="700" text-anchor="middle" fill="#1C1030">${escapeXml(input.client)}</text>
    <text x="400" y="240" font-family="monospace" font-size="24" text-anchor="middle" fill="#1C1030">N° ${escapeXml(input.numero)} · ${escapeXml(input.telephone)}</text>
    <text x="400" y="272" font-size="17" text-anchor="middle" fill="#635975">Livraison : ${escapeXml(adresse)}</text>
    <rect x="110" y="292" width="580" height="110" fill="#FFD23F"/>
    <text x="400" y="337" font-size="26" font-weight="900" text-anchor="middle" fill="#1C1030">${input.total.toLocaleString('fr-FR')} FCFA</text>
    <text x="400" y="375" font-size="19" font-weight="800" text-anchor="middle" fill="#B0125B">Ã€ payer en espèces avec le livreur</text>
    <rect x="230" y="418" width="340" height="46" fill="#1C1030"/>
    <text x="400" y="448" font-size="18" font-weight="800" letter-spacing="2" text-anchor="middle" fill="#FFD23F">LIVRAISON EN COURS</text>
    <text x="400" y="528" font-size="16" font-weight="800" letter-spacing="3" text-anchor="middle" fill="#B0125B">— VOS ARTICLES —</text>
    <text x="400" y="${height - 74}" font-size="15" text-anchor="middle" fill="#1C1030" opacity="0.6">Préparez le montant exact si possible — le livreur arrive bientôt</text>
    <rect x="0" y="${height - 56}" width="800" height="56" fill="#1C1030"/>
    <text x="400" y="${height - 20}" font-size="17" text-anchor="middle" fill="white">Merci de votre confiance âœ¦ VIDITRECH</text>
    ${lignes}
  </svg>`;
}

export default async function ConfirmationPage({ params, searchParams }: Props) {
  const [{ numero }, { cle }] = await Promise.all([params, searchParams]);
  const commande = await db.commande.findUnique({
    where: { numero },
    include: { lignes: true }
  }).catch(() => null);

  if (!commande || !cle || cle !== commande.qrToken) notFound();

  const qrTicket = commande.mode !== 'LIVRAISON' ? await qrDataUrl(commande.qrToken, 300) : undefined;
  const livraison = commande.mode === 'LIVRAISON';
  let svg: string;
  if (livraison) {
    svg = recuLivraisonSvg({
      numero: commande.numero,
      client: commande.clientNom,
      telephone: formatTelephoneCI(commande.clientTelephone),
      adresse: commande.adresse ?? '',
      total: commande.totalFcfa,
      lignes: commande.lignes
    });
  } else {
    svg = ticketSvg({
      numero: commande.numero,
      client: commande.clientNom,
      telephone: formatTelephoneCI(commande.clientTelephone),
      total: commande.totalFcfa,
      statut: commande.statut,
      lignes: commande.lignes,
      qr: qrTicket ?? ''
    });
  }
  const image = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

  return (
    <main className="min-h-screen">
      <PublicNav />
      <ConfettiBurst />
      <section className="mx-auto grid w-full max-w-6xl gap-8 px-5 pb-16 lg:grid-cols-[1fr_360px]">
        <div className="carte overflow-hidden p-4">
          <img src={image} alt={`Reçu ${commande.numero}`} className="w-full" />
        </div>
        <aside className="carte h-fit p-6">
          <p className="text-sm font-bold uppercase tracking-[0.25em] text-[#B0125B]">Commande validée</p>
          <h1 className="mt-3 font-[family-name:var(--font-bodoni)] text-4xl text-[#1C1030]">{commande.numero}</h1>
          {livraison ? (
            <p className="mt-4 text-[#1C1030]/70">
              Notre livreur vous contactera et vous livrera à l’adresse indiquée. Vous paierez <strong>en espèces à la remise du colis</strong> — montant exact apprécié.
            </p>
          ) : (
            <p className="mt-4 text-[#1C1030]/70">
              Présentez ce QR code à la caisse en boutique pour payer et récupérer votre commande.
            </p>
          )}
          <TelechargerTicket
            numero={commande.numero}
            client={commande.clientNom}
            telephone={formatTelephoneCI(commande.clientTelephone)}
            total={commande.totalFcfa}
            lignes={commande.lignes}
            qrDataUrl={qrTicket}
            livraison={livraison ? { adresse: commande.adresse ?? '' } : undefined}
            libelle={livraison ? 'Enregistrer le reçu en JPG' : 'Enregistrer le ticket en JPG'}
          />
          <Link href="/" className="bouton bouton-clair mt-3 w-full">Retour au catalogue</Link>
        </aside>
      </section>
    </main>
  );
}
