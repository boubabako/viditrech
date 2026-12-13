'use client';

import { FormEvent, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { formatTelephoneCI } from '@/lib/phone';

type ScannedVariante = {
  id: string;
  articleNom: string;
  couleur: string;
  taille: string;
  prix: number;
  disponible: number;
};

type ScannedOrder = {
  id: string;
  numero: string;
  clientNom: string;
  clientTelephone: string;
  mode: string;
  statut: string;
  totalFcfa: number;
  token: string;
  dejaPayee: boolean;
  lignes: Array<{ id: string; nomArticle: string; couleur: string; taille: string; quantite: number; prixUnitaire: number }>;
};

type CartLine = ScannedVariante & { quantite: number };

async function parse(response: Response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.erreur ?? 'Action impossible');
  return data;
}

export function CashRegister() {
  const scannerRef = useRef<{ stop: () => void; destroy: () => void } | null>(null);
  const detectionEnCours = useRef(false);
  const [scanning, setScanning] = useState(false);
  const [token, setToken] = useState('');
  const [items, setItems] = useState<CartLine[]>([]);
  const [commande, setCommande] = useState<ScannedOrder | null>(null);

  const [recuUrl, setRecuUrl] = useState('');
  const [message, setMessage] = useState('');
  const [erreur, setErreur] = useState('');
  const [lignesRetirees, setLignesRetirees] = useState<string[]>([]);
  const [confirmationOuverte, setConfirmationOuverte] = useState(false);
  const [scanDebug, setScanDebug] = useState('');

  // Le total additionne les lignes de commande conservées et les articles
  // scannés en supplément (les deux peuvent coexister avant encaissement).
  const totalCommande = commande
    ? commande.lignes.filter((ligne) => !lignesRetirees.includes(ligne.id)).reduce((sum, ligne) => sum + ligne.prixUnitaire * ligne.quantite, 0)
    : 0;
  const totalSupplements = items.reduce((sum, item) => sum + item.prix * item.quantite, 0);
  const total = totalCommande + totalSupplements;


  useEffect(() => {
    return () => {
      void stopCamera();
    };
  }, []);

  async function stopCamera() {
    try {
      scannerRef.current?.stop();
      scannerRef.current?.destroy();
    } catch {
    }
    scannerRef.current = null;
    const zone = document.getElementById('zone-scan-caisse');
    if (zone) zone.innerHTML = '';
    setScanning(false);
    setScanDebug('');
  }

  async function startCamera() {
    setErreur('');
    if (!window.isSecureContext) {
      setErreur('La caméra exige une connexion sécurisée : ouvrez la caisse avec http://localhost:3000 sur ce poste (ou en HTTPS en production), puis réessayez.');
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setErreur('Ce navigateur ne permet pas l’accès à la caméra. Utilisez la saisie manuelle.');
      return;
    }

    try {
      // qr-scanner : moteur de décodage wasm, nettement plus fiable que html5-qrcode
      // sur iPhone (où tous les navigateurs utilisent le moteur Safari).
      const { default: QrScanner } = await import('qr-scanner');
      const zone = document.getElementById('zone-scan-caisse');
      if (!zone) return;
      zone.innerHTML = '';
      const video = document.createElement('video');
      video.setAttribute('playsinline', 'true');
      video.muted = true;
      zone.appendChild(video);

      const instance = new QrScanner(
        video,
        (resultat) => {
          const texte = typeof resultat === 'string' ? resultat : resultat.data;
          if (!texte) return;
          // Traitement immédiat en parallèle de la fermeture caméra.
          if (detectionEnCours.current) return;
          detectionEnCours.current = true;
          void stopCamera().finally(() => {
            detectionEnCours.current = false;
          });
          void scanner(texte);
        },
        {
          preferredCamera: 'environment',
          highlightScanRegion: true,
          highlightCodeOutline: true,
          maxScansPerSecond: 10,
          returnDetailedScanResult: true
        }
      );
      scannerRef.current = instance;
      await instance.start();
      setScanning(true);
      // Diagnostic visible : la résolution réellement capturée permet de comprendre
      // les échecs de détection à distance (iPhone notamment).
      window.setTimeout(() => {
        if (video.videoWidth) {
          setScanDebug(`caméra ${video.videoWidth}×${video.videoHeight} — moteur actif, présentez un QR`);
        } else {
          setScanDebug('flux vidéo sans dimensions — signalez ce message');
        }
      }, 1500);
    } catch (error) {
      await stopCamera();
      const brut = error instanceof Error ? `${error.name} ${error.message}` : String(error);
      if (/NotAllowed|Permission/i.test(brut)) {
        setErreur('Accès à la caméra refusé. Cliquez sur l’icône caméra/cadenas dans la barre d’adresse, autorisez la caméra, puis réessayez.');
      } else if (/NotFound|DevicesNotFound|no camera/i.test(brut)) {
        setErreur('Aucune caméra détectée sur cet appareil. Utilisez la saisie manuelle.');
      } else if (/NotReadable|TrackStart|in use/i.test(brut)) {
        setErreur('La caméra est déjà utilisée par une autre application. Fermez-la puis réessayez.');
      } else {
        // On affiche le nom technique de l'erreur : indispensable pour diagnostuer à distance.
        const detail = error instanceof Error && error.name ? ` (${error.name})` : '';
        setErreur(`Caméra indisponible pour le moment${detail}. Utilisez la saisie manuelle.`);
      }
    }
  }

  async function scanner(value = token) {
    if (!value.trim()) return;
    setErreur('');
    setMessage('');
    setRecuUrl('');
    try {
      const data = await parse(
        await fetch('/api/caisse/scan', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token: value.trim() })
        })
      );

      if (data.type === 'COMMANDE') {
        if (data.commande.dejaPayee) throw new Error('Ce ticket a déjà été payé');
        setCommande(data.commande);
        // Les articles déjà scannés sont CONSERVÉS : ils viendront s'ajouter à la commande.
        setLignesRetirees([]);

        setMessage(`Commande ${data.commande.numero} chargée`);
      } else if (data.type === 'VARIANTE') {
        const variante = data.variante as ScannedVariante;
        // La commande éventuellement chargée est CONSERVÉE :
        // l'article scanné s'ajoute en supplément avant encaissement.
        setItems((current) => {
          const existing = current.find((item) => item.id === variante.id);
          if (!existing) return [...current, { ...variante, quantite: 1 }];
          return current.map((item) =>
            item.id === variante.id ? { ...item, quantite: Math.min(item.disponible, item.quantite + 1) } : item
          );
        });
        setMessage(`${variante.articleNom} ajouté${commande ? ' en supplément de la commande' : ''}`);
      }
      setToken('');
    } catch (error) {
      setErreur(error instanceof Error ? error.message : 'Scan impossible');
    }
  }

  function submitToken(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void scanner();
  }

  function updateQuantity(id: string, quantite: number) {
    setItems((current) => current.map((item) => item.id === id ? { ...item, quantite: Math.max(1, Math.min(item.disponible, quantite)) } : item));
  }

  function retirerArticle(id: string) {
    setItems((current) => current.filter((item) => item.id !== id));
  }

  function retirerLigneCommande(ligneId: string) {
    setLignesRetirees((current) => [...current, ligneId]);
  }

  function restaurerLigneCommande(ligneId: string) {
    setLignesRetirees((current) => current.filter((id) => id !== ligneId));
  }

  async function encaisser() {
    setConfirmationOuverte(false);
    setErreur('');
    setRecuUrl('');
    try {
      const articlesSupplement = items.map((item) => ({ varianteId: item.id, quantite: item.quantite }));
      const payload = commande
        ? { mode: 'COMMANDE', commandeToken: commande.token, montantRecu: total, lignesRetirees, articles: articlesSupplement }
        : { mode: 'DIRECTE', articles: articlesSupplement, montantRecu: total };

      const data = await parse(
        await fetch('/api/caisse/ventes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        })
      );
      setRecuUrl(data.recuUrl);
      setMessage(`Vente ${data.vente.numero} encaissée`);
      setItems([]);
      setCommande(null);
      setLignesRetirees([]);

    } catch (error) {
      setErreur(error instanceof Error ? error.message : 'Encaissement impossible');
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[420px_1fr]">
      <section className="carte h-fit p-6">
        <h2 className="font-[family-name:var(--font-bodoni)] text-3xl text-[#1C1030]">Scanner</h2>
        <form onSubmit={submitToken} className="mt-5 space-y-4">
          <input
            className="champ font-mono"
            placeholder="CMD-XXXXXX, code ART-XXXXX ou scan QR"
            value={token}
            onChange={(event) => setToken(event.target.value)}
          />
          <button className="bouton w-full" type="submit">Charger le code</button>
        </form>

        <div id="zone-scan-caisse" className="mt-5 overflow-hidden rounded-3xl bg-black [&_video]:aspect-video [&_video]:w-full [&_video]:object-cover" />
        <button type="button" className="bouton bouton-secondaire mt-4 w-full" onClick={scanning ? stopCamera : startCamera}>
          {scanning ? 'Arrêter la caméra' : 'Scanner avec la caméra'}
        </button>
        {scanDebug ? <p className="mt-2 text-center text-xs font-semibold text-[#1C1030]/50">{scanDebug}</p> : null}
      </section>

      <section className="carte p-6">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-[family-name:var(--font-bodoni)] text-3xl text-[#1C1030]">Facture</h2>
          <button type="button" className="bouton bouton-clair" onClick={() => { setItems([]); setCommande(null); }}>
            Nouveau ticket
          </button>
        </div>

        {commande ? (
          <div className="mt-6 rounded-3xl bg-[#1C1030] p-5 text-white">
            <p className="text-sm uppercase tracking-[0.2em] text-[#FFD23F]">Commande {commande.numero}</p>
            <p className="mt-2 font-bold">{commande.clientNom} · {formatTelephoneCI(commande.clientTelephone)}</p>
            <p className="text-white/70">{commande.mode} · {commande.statut}</p>
          </div>
        ) : null}

        <div className="mt-6 space-y-3">
          {/* Lignes de la commande scannée */}
          {commande?.lignes.map((ligne) => {
            const retiree = lignesRetirees.includes(ligne.id);
            return (
              <div key={ligne.id} className={`grid gap-3 rounded-2xl border p-4 transition md:grid-cols-[1fr_110px_auto] md:items-center ${retiree ? 'border-red-200 bg-red-50/60 opacity-60' : 'border-[#1C1030]/10'}`}>
                <div>
                  <p className={`font-bold ${retiree ? 'line-through' : ''}`}>{ligne.nomArticle}</p>
                  <p className="text-sm text-[#1C1030]/60">{ligne.couleur} · {ligne.taille} × {ligne.quantite}</p>
                </div>
                <p className="font-bold">{(ligne.prixUnitaire * ligne.quantite).toLocaleString('fr-FR')} FCFA</p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    className={retiree ? 'bouton bouton-clair !px-3 !py-2 text-xs' : 'bouton-danger-mini'}
                    onClick={() => (retiree ? restaurerLigneCommande(ligne.id) : retirerLigneCommande(ligne.id))}
                  >
                    {retiree ? '↩ Remettre' : '✕ Retirer'}
                  </button>
                </div>
              </div>
            );
          })}

          {/* Articles scannés en supplément (ou vente directe sans commande) */}
          {items.length ? (
            <>
              {commande ? (
                <p className="pt-2 text-xs font-black uppercase tracking-[0.15em] text-[#B0125B]">+ Articles ajoutés en supplément</p>
              ) : null}
              {items.map((ligne) => (
                <div key={ligne.id} className="grid gap-3 rounded-2xl border border-[#B0125B]/25 bg-[#B0125B]/[0.03] p-4 md:grid-cols-[1fr_110px_auto] md:items-center">
                  <div>
                    <p className="font-bold">{ligne.articleNom}</p>
                    <p className="text-sm text-[#1C1030]/60">{ligne.couleur} · {ligne.taille} × {ligne.quantite}</p>
                  </div>
                  <p className="font-bold">{(ligne.prix * ligne.quantite).toLocaleString('fr-FR')} FCFA</p>
                  <div className="flex items-center gap-2">
                    <input className="champ !w-20" type="number" min={1} max={ligne.disponible} value={ligne.quantite} onChange={(event) => updateQuantity(ligne.id, Number(event.target.value))} />
                    <button type="button" className="bouton-danger-mini" onClick={() => retirerArticle(ligne.id)} aria-label={`Retirer ${ligne.articleNom}`}>
                      ✕
                    </button>
                  </div>
                </div>
              ))}
            </>
          ) : null}
        </div>

        {!commande && !items.length ? <p className="mt-8 text-center text-[#1C1030]/60">Scannez un article ou un ticket de commande.</p> : null}

        <div className="mt-8 border-t border-[#1C1030]/10 pt-6">
          <div className="flex items-center justify-between gap-4 rounded-3xl bg-[#FFD23F]/30 p-5">
            <p className="text-sm font-bold">Total à encaisser</p>
            <p className="font-[family-name:var(--font-bodoni)] text-3xl font-black">{total.toLocaleString('fr-FR')} FCFA</p>
          </div>
          <button type="button" className="bouton mt-5 w-full" disabled={total <= 0} onClick={() => setConfirmationOuverte(true)}>
            Encaisser le montant exact
          </button>
        </div>

        {message ? <p className="mt-4 rounded-xl bg-green-50 px-4 py-3 font-semibold text-green-700">{message}</p> : null}
        {erreur ? <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 font-semibold text-red-700">{erreur}</p> : null}
        {recuUrl ? <Link href={recuUrl} className="bouton bouton-secondaire mt-4 w-full">Voir et imprimer le reçu</Link> : null}
      </section>

      {confirmationOuverte ? (
        <div role="alertdialog" aria-modal="true" aria-label="Confirmer l'encaissement" className="fixed inset-0 z-[95] flex items-center justify-center p-5">
          <button type="button" aria-label="Fermer" className="absolute inset-0 bg-[#1C1030]/60 backdrop-blur-sm" onClick={() => setConfirmationOuverte(false)} />
          <div className="popup-entree relative flex max-h-[88vh] w-full max-w-lg flex-col overflow-hidden rounded-[2rem] bg-white shadow-2xl">
            <div className="h-1.5 shrink-0 bg-gradient-to-r from-[#FFD23F] via-[#FF8A00] to-[#B0125B]" />
            <div className="overflow-y-auto p-7">
              <h2 className="font-[family-name:var(--font-bodoni)] text-3xl text-[#1C1030]">Confirmer l’encaissement</h2>
              <p className="mt-1 text-sm text-[#635975]">Vérifiez le détail avant de valider — aucune ligne ne pourra être modifiée après.</p>

              <div className="mt-5 space-y-2.5">
                {(commande?.lignes.filter((ligne) => !lignesRetirees.includes(ligne.id)) ?? []).map((ligne) => (
                  <div key={ligne.id} className="flex items-baseline justify-between gap-3 rounded-xl bg-[#F6F2F8] px-4 py-3">
                    <div className="min-w-0">
                      <p className="truncate font-bold text-[#1C1030]">{ligne.nomArticle}</p>
                      <p className="text-xs text-[#635975]">{ligne.couleur} · {ligne.taille} × {ligne.quantite}</p>
                    </div>
                    <p className="shrink-0 font-bold text-[#B0125B]">{(ligne.prixUnitaire * ligne.quantite).toLocaleString('fr-FR')} F</p>
                  </div>
                ))}
                {items.map((ligne) => (
                  <div key={ligne.id} className="flex items-baseline justify-between gap-3 rounded-xl bg-[#B0125B]/[0.06] px-4 py-3">
                    <div className="min-w-0">
                      <p className="truncate font-bold text-[#1C1030]">{ligne.articleNom}{commande ? ' (supplément)' : ''}</p>
                      <p className="text-xs text-[#635975]">{ligne.couleur} · {ligne.taille} × {ligne.quantite}</p>
                    </div>
                    <p className="shrink-0 font-bold text-[#B0125B]">{(ligne.prix * ligne.quantite).toLocaleString('fr-FR')} F</p>
                  </div>
                ))}
                {commande && lignesRetirees.length ? (
                  <p className="rounded-xl bg-red-50 px-4 py-2 text-xs font-semibold text-red-700">
                    {lignesRetirees.length} ligne(s) retirée(s) — remise(s) en rayon automatique, non encaissée(s).
                  </p>
                ) : null}
              </div>

              <div className="mt-5 flex items-center justify-between rounded-2xl bg-[#FFD23F]/40 px-5 py-4">
                <p className="font-bold text-[#1C1030]">Total à encaisser</p>
                <p className="font-[family-name:var(--font-bodoni)] text-3xl font-black text-[#1C1030]">{total.toLocaleString('fr-FR')} FCFA</p>
              </div>

              <div className="mt-6 flex gap-3">
                <button type="button" className="bouton bouton-clair flex-1" onClick={() => setConfirmationOuverte(false)} autoFocus>
                  ← Modifier
                </button>
                <button type="button" className="bouton flex-1" onClick={encaisser}>
                  Confirmer ✓
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
