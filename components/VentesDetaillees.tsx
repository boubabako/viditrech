'use client';

import { ChevronDown, Receipt, User } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { PaginationControls, usePagination } from './Pagination';

type LigneVente = {
  id: string;
  nomArticle: string;
  couleur: string;
  taille: string;
  quantite: number;
  prixUnitaire: number;
};

type Vente = {
  id: string;
  numero: string;
  createdAt: string;
  totalFcfa: number;
  caissiere: string;
  commandeNumero: string | null;
  lignes: LigneVente[];
};

function fcfa(valeur: number) {
  return `${valeur.toLocaleString('fr-FR')} FCFA`;
}

export function VentesDetaillees({ ventes }: { ventes: Vente[] }) {
  const [ouvert, setOuvert] = useState('');
  const maximum = Math.max(1, ...ventes.map((vente) => vente.totalFcfa));
  const pagination = usePagination(ventes);

  return (
    <section className="carte animate-fade-up overflow-hidden">
      <header className="flex items-center justify-between border-b border-[#1C1030]/10 bg-gradient-to-r from-[#B0125B] to-[#7A0C40] px-6 py-5 text-white">
        <h2 className="flex items-center gap-3 font-[family-name:var(--font-bodoni)] text-2xl">
          <span className="rounded-2xl bg-[#FFD23F] p-2 text-[#1C1030]"><Receipt size={18} /></span>
          Factures de la période
        </h2>
        <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold">{ventes.length} vente(s)</span>
      </header>

      {ventes.length ? (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#1C1030] text-left text-xs uppercase tracking-wider text-white/80">
                <th className="px-4 py-3">Facture</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Caissière</th>
                <th className="px-4 py-3">Origine</th>
                <th className="px-4 py-3 text-right">Montant</th>
                <th className="px-4 py-3" aria-label="Détails" />
              </tr>
            </thead>
            <tbody>
              {pagination.visibles.map((vente, index) => {
                const intensite = vente.totalFcfa / maximum;
                const estOuvert = ouvert === vente.id;
                return [
                  <tr
                    key={vente.id}
                    onClick={() => setOuvert(estOuvert ? '' : vente.id)}
                    className="cursor-pointer border-b border-[#1C1030]/10 transition hover:brightness-95"
                    style={{ background: `rgba(176, 18, 91, ${(0.04 + intensite * 0.22).toFixed(3)})` }}
                  >
                    <td className="px-4 py-3 font-mono font-bold text-[#1C1030]"><span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#1C1030] text-[10px] text-[#FFD23F]">{pagination.debut + index + 1}</span>{vente.numero}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{new Date(vente.createdAt).toLocaleString('fr-FR', { timeZone: 'Africa/Abidjan' })}</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1.5"><User size={13} className="text-[#B0125B]" />{vente.caissiere}</span>
                    </td>
                    <td className="px-4 py-3">
                      {vente.commandeNumero ? (
                        <span className="badge badge-orange">{vente.commandeNumero}</span>
                      ) : (
                        <span className="badge badge-vert">Vente directe</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right font-[family-name:var(--font-bodoni)] text-base font-bold text-[#B0125B]">{fcfa(vente.totalFcfa)}</td>
                    <td className="px-4 py-3 text-right">
                      <ChevronDown size={16} className={`ml-auto text-[#B0125B] transition-transform duration-300 ${estOuvert ? 'rotate-180' : ''}`} />
                    </td>
                  </tr>,
                  estOuvert ? (
                    <tr key={`${vente.id}-detail`} className="border-b border-[#1C1030]/10 bg-white">
                      <td colSpan={6} className="px-6 py-4">
                        <div className="grid gap-2 md:grid-cols-2">
                          {vente.lignes.map((ligne) => (
                            <p key={ligne.id} className="rounded-2xl bg-[#1C1030]/5 px-4 py-2.5 text-sm">
                              <strong>{ligne.nomArticle}</strong> · {ligne.couleur} · {ligne.taille} × {ligne.quantite}
                              <span className="float-right font-bold text-[#B0125B]">{fcfa(ligne.prixUnitaire * ligne.quantite)}</span>
                            </p>
                          ))}
                        </div>
                        <Link href={`/equipe/caisse/recu/${vente.id}`} className="bouton bouton-secondaire mt-4 inline-flex" onClick={(e) => e.stopPropagation()}>
                          <Receipt size={15} /> Voir le reçu complet
                        </Link>
                      </td>
                    </tr>
                  ) : null
                ];
              })}
            </tbody>
          </table>
          <PaginationControls
            page={pagination.page}
            totalPages={pagination.totalPages}
            parPage={pagination.parPage}
            setParPage={pagination.setParPage}
            setPage={pagination.setPage}
            total={pagination.total}
          />
        </div>
      ) : (
        <p className="px-6 py-8 text-center text-[#1C1030]/55">Aucune facture sur cette période.</p>
      )}
    </section>
  );
}
