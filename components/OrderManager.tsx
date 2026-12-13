'use client';

import { Banknote, CheckCircle2, ChevronDown, PackageOpen, Truck, Undo2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { formatTelephoneCI } from '@/lib/phone';
import { PaginationControls, usePagination } from './Pagination';
import { useConfirmation } from './Confirmation';

type Commande = {
  id: string;
  numero: string;
  clientNom: string;
  clientTelephone: string;
  mode: string;
  adresse: string | null;
  statut: string;
  totalFcfa: number;
  createdAt: string | Date;
  lignes: Array<{ id: string; nomArticle: string; couleur: string; taille: string; quantite: number; prixUnitaire: number }>;
  vente?: { numero: string } | null;
};

type Action = 'PREPARER' | 'ANNULER' | 'ENCAISSER_LIVRAISON' | 'RETOURNER';

async function parse(response: Response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.erreur ?? 'Action impossible');
  return data;
}

function badge(commande: Commande) {
  if (commande.statut === 'ENCAISSEE') return { classe: 'badge-vert', texte: 'PAYÉE' };
  if (commande.statut === 'ANNULEE') return { classe: 'badge-rouge', texte: 'ANNULÉE' };
  if (commande.statut === 'RETOURNEE') return { classe: 'badge-rouge', texte: 'RETOURNÉE' };
  if (commande.mode === 'LIVRAISON') return { classe: 'badge-orange', texte: 'IMPAYÉE · ATTENTE LIVREUR' };
  return { classe: 'badge-vert', texte: commande.statut.replaceAll('_', ' ') };
}

export function OrderManager({ commandes }: { commandes: Commande[] }) {
  const router = useRouter();
  const [erreur, setErreur] = useState('');
  const [recuUrl, setRecuUrl] = useState('');
  const [enCours, setEnCours] = useState('');
  const [ouvert, setOuvert] = useState('');
  const pagination = usePagination(commandes);
  const { confirmer, modal } = useConfirmation();

  async function action(commande: Commande, act: Action) {
    const confirmations: Partial<Record<Action, string>> = {
      ANNULER: `Annuler ${commande.numero} et remettre le stock ?`,
      ENCAISSER_LIVRAISON: `Le livreur a rapporté ${commande.totalFcfa.toLocaleString('fr-FR')} FCFA pour ${commande.numero} ? Confirmer l'encaissement.`,
      RETOURNER: `Le client n'a pas pris la livraison ? ${commande.numero} sera marquée retournée et le stock remis.`
    };
    const question = confirmations[act];
    if (question && !(await confirmer('Confirmation', question))) return;
    setErreur('');
    setRecuUrl('');
    setEnCours(commande.id);
    try {
      const data = await parse(
        await fetch(`/api/commandes/${commande.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: act })
        })
      );
      if (act === 'ENCAISSER_LIVRAISON' && data.commande?.recuUrl) setRecuUrl(data.commande.recuUrl);
      router.refresh();
    } catch (error) {
      setErreur(error instanceof Error ? error.message : 'Action impossible');
    } finally {
      setEnCours('');
    }
  }

  return (
    <div className="space-y-5">
      {modal}
      {erreur ? <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 font-semibold text-red-700">{erreur}</p> : null}
      {recuUrl ? (
        <p className="rounded-xl bg-green-50 px-4 py-3 font-semibold text-green-700">
          Versement encaissé.{' '}
          <a href={recuUrl} className="underline">Voir le reçu</a>
        </p>
      ) : null}
      {pagination.visibles.map((commande, index) => {
        const info = badge(commande);
        const enAttente = !['ENCAISSEE', 'ANNULEE', 'RETOURNEE'].includes(commande.statut);
        const livraisonEnAttente = enAttente && commande.mode === 'LIVRAISON';
        return (
          <article key={commande.id} className="carte p-6">
            <button
              type="button"
              className="flex w-full items-center justify-between gap-3 text-left"
              onClick={() => setOuvert(ouvert === commande.id ? '' : commande.id)}
              aria-expanded={ouvert === commande.id}
            >
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#635975]">
                {ouvert === commande.id ? 'Masquer les détails' : 'Voir les détails de la commande'}
              </span>
              <ChevronDown size={18} className={`shrink-0 text-[#B0125B] transition-transform duration-300 ${ouvert === commande.id ? 'rotate-180' : ''}`} />
            </button>
            <div className="mt-2 flex flex-wrap items-start justify-between gap-4">
              <div>
                <span className={`badge ${info.classe}`}>{info.texte}</span>
                <h2 className="mt-3 font-[family-name:var(--font-bodoni)] text-3xl text-[#1C1030]"><span className="mr-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#1C1030] align-middle text-xs text-[#FFD23F]">{pagination.debut + index + 1}</span>{commande.numero}</h2>
                <p className="text-[#1C1030]/65">{commande.clientNom} · {formatTelephoneCI(commande.clientTelephone)} · {commande.mode}</p>
                {commande.mode === 'LIVRAISON' && commande.adresse ? (
                  <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-[#B0125B]">
                    <Truck size={15} /> {commande.adresse}
                  </p>
                ) : null}
                <p className="mt-1 font-bold">{commande.totalFcfa.toLocaleString('fr-FR')} FCFA</p>
                {commande.vente ? <p className="text-sm text-green-700">Vente {commande.vente.numero}</p> : null}
              </div>
              <div className="flex flex-wrap gap-2">
                {livraisonEnAttente ? (
                  <>
                    <button
                      className="bouton"
                      disabled={enCours === commande.id}
                      onClick={() => action(commande, 'ENCAISSER_LIVRAISON')}
                    >
                      <Banknote size={16} /> Versement reçu
                    </button>
                    <button
                      className="bouton bouton-clair"
                      disabled={enCours === commande.id}
                      onClick={() => action(commande, 'RETOURNER')}
                    >
                      <Undo2 size={16} /> Commande retournée
                    </button>
                  </>
                ) : null}
                {enAttente && commande.mode === 'RETRAIT' ? (
                  <>
                    <button className="bouton bouton-secondaire" disabled={enCours === commande.id} onClick={() => action(commande, 'PREPARER')}>
                      <PackageOpen size={16} /> Préparer
                    </button>
                    <button className="bouton bouton-clair" disabled={enCours === commande.id} onClick={() => action(commande, 'ANNULER')}>
                      Annuler
                    </button>
                  </>
                ) : null}
                {enAttente && commande.mode === 'LIVRAISON' ? (
                  <button className="bouton bouton-secondaire" disabled={enCours === commande.id} onClick={() => action(commande, 'PREPARER')}>
                    <CheckCircle2 size={16} /> Préparer
                  </button>
                ) : null}
              </div>
            </div>
            {ouvert === commande.id ? (
              <div className="mt-5 space-y-4">
                <div className="grid gap-2 rounded-2xl bg-[#F6F2F8] p-4 text-sm sm:grid-cols-2">
                  <p><span className="font-bold text-[#635975]">Passée le :</span> {new Date(commande.createdAt).toLocaleString('fr-FR', { timeZone: 'Africa/Abidjan' })}</p>
                  <p><span className="font-bold text-[#635975]">Mode :</span> {commande.mode === 'LIVRAISON' ? 'Livraison à domicile' : 'Retrait en boutique'}</p>
                  {commande.adresse ? <p className="sm:col-span-2"><span className="font-bold text-[#635975]">Adresse :</span> {commande.adresse}</p> : null}
                </div>
                <div className="grid gap-2 md:grid-cols-2">
                  {commande.lignes.map((ligne) => (
                    <p key={ligne.id} className="rounded-2xl bg-[#1C1030]/5 px-4 py-3 text-sm">
                      {ligne.nomArticle} · {ligne.couleur} · {ligne.taille} × {ligne.quantite} — {ligne.prixUnitaire.toLocaleString('fr-FR')} FCFA
                    </p>
                  ))}
                </div>
              </div>
            ) : null}
          </article>
        );
      })}
      <PaginationControls
        page={pagination.page}
        totalPages={pagination.totalPages}
        parPage={pagination.parPage}
        setParPage={pagination.setParPage}
        setPage={pagination.setPage}
        total={pagination.total}
      />
    </div>
  );
}
