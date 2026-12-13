'use client';

import { BadgePercent, ShoppingBag } from 'lucide-react';
import Image from 'next/image';
import { useMemo, useState } from 'react';
import { prixRemise } from '@/lib/promo';
import { useCart } from './CartProvider';

type Variante = { id: string; taille: string; quantiteStock: number; quantiteReservee: number };
type Couleur = { id: string; nomCouleur: string; codeCouleur?: string | null; imageUrl?: string | null; variantes: Variante[] };
type Article = {
  id: string;
  nom: string;
  slug: string;
  description?: string | null;
  prixVente: number;
  remisePct?: number;
  rayon: { nom: string };
  couleurs: Couleur[];
};

export function ArticlePurchasePanel({ article }: { article: Article }) {
  const { addItem } = useCart();
  const [couleurId, setCouleurId] = useState(article.couleurs[0]?.id ?? '');
  const [varianteId, setVarianteId] = useState('');
  const [quantite, setQuantite] = useState(1);
  const [message, setMessage] = useState('');

  const couleur = article.couleurs.find((item) => item.id === couleurId) ?? article.couleurs[0];
  const variante = couleur?.variantes.find((item) => item.id === varianteId);
  const disponible = variante ? variante.quantiteStock - variante.quantiteReservee : 0;
  const couleurRupture = couleur ? !couleur.variantes.some((entry) => entry.quantiteStock - entry.quantiteReservee > 0) : false;
  const articleDisponible = useMemo(
    () => article.couleurs.some((item) => item.variantes.some((entry) => entry.quantiteStock - entry.quantiteReservee > 0)),
    [article]
  );
  const remise = article.remisePct ?? 0;
  const prixFinal = prixRemise(article.prixVente, remise);

  function choisirCouleur(id: string) {
    setCouleurId(id);
    setVarianteId('');
    setQuantite(1);
  }

  function ajouter() {
    if (!couleur || !variante || disponible <= 0) return;
    addItem({
      varianteId: variante.id,
      articleSlug: article.slug,
      articleNom: article.nom,
      couleur: couleur.nomCouleur,
      taille: variante.taille,
      prix: prixFinal,
      imageUrl: couleur.imageUrl,
      quantite,
      disponible
    });
    setMessage('Article ajouté au panier');
  }

  return (
    <section className="grid gap-8 lg:grid-cols-2">
      <div className="carte relative aspect-[4/5] overflow-hidden bg-[#F6F2F8]">
        {couleur?.imageUrl ? (
          <Image src={couleur.imageUrl} alt={`${article.nom} ${couleur.nomCouleur}`} fill className="object-cover" unoptimized />
        ) : (
          <div className="flex h-full items-center justify-center font-[family-name:var(--font-bodoni)] text-8xl text-[#B0125B]">
            {article.nom.slice(0, 1)}
          </div>
        )}
      </div>

      <div className="carte p-8">
        <p className="text-sm font-bold uppercase tracking-[0.25em] text-[#B0125B]">{article.rayon.nom}</p>
        <h1 className="mt-3 font-[family-name:var(--font-bodoni)] text-3xl text-[#1C1030] sm:text-5xl">{article.nom}</h1>
        {remise > 0 ? (
          <div className="mt-4 flex flex-wrap items-baseline gap-4">
            <p className="text-2xl font-bold text-[#B0125B] sm:text-3xl">{prixFinal.toLocaleString('fr-FR')} FCFA</p>
            <p className="text-lg font-semibold text-[#1C1030]/45 line-through">
              {article.prixVente.toLocaleString('fr-FR')} FCFA
            </p>
            <span className="badge flex items-center gap-1 bg-[#FFD23F] font-black text-[#1C1030]">
              <BadgePercent size={13} /> -{remise}%
            </span>
          </div>
        ) : (
          <p className="mt-4 text-2xl font-bold">{article.prixVente.toLocaleString('fr-FR')} FCFA</p>
        )}
        <span className={`badge mt-4 ${articleDisponible ? 'badge-vert' : 'badge-rouge'}`}>
          {articleDisponible ? 'Disponible' : 'Rupture de stock'}
        </span>
        {article.description ? <p className="mt-6 text-[#1C1030]/70">{article.description}</p> : null}

        <div className="mt-8">
          <p className="mb-3 font-bold">
            Couleur · {couleur?.nomCouleur}
            {couleurRupture ? <span className="ml-2 rounded-full bg-red-100 px-2.5 py-1 text-xs font-black text-red-700">Rupture de stock</span> : null}
          </p>
          <div className="flex flex-wrap gap-3">
            {article.couleurs.map((item) => {
              const stockCouleur = item.variantes.reduce((sum, entry) => sum + Math.max(0, entry.quantiteStock - entry.quantiteReservee), 0);
              return (
                <button
                  key={item.id}
                  type="button"
                  title={stockCouleur <= 0 ? `${item.nomCouleur} — rupture de stock` : item.nomCouleur}
                  className={`relative h-11 w-11 rounded-full border-2 transition ${stockCouleur <= 0 ? 'opacity-40' : ''}`}
                  style={{ background: item.codeCouleur ?? '#ddd', borderColor: item.id === couleur?.id ? '#1C1030' : 'transparent' }}
                  onClick={() => choisirCouleur(item.id)}
                  aria-label={item.nomCouleur}
                >
                  {stockCouleur <= 0 ? (
                    <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center text-lg font-black text-red-600">✕</span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-8">
          <p className="mb-3 font-bold">Taille</p>
          <div className="flex flex-wrap gap-3">
            {couleur?.variantes.map((item) => {
              const stock = item.quantiteStock - item.quantiteReservee;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`bouton px-4 py-2 ${item.id === varianteId ? '' : 'bouton-clair'} ${stock <= 0 ? '!border-red-200 !bg-red-50 !text-red-600 line-through opacity-80' : ''}`}
                  disabled={stock <= 0}
                  onClick={() => setVarianteId(item.id)}
                >
                  {item.taille}{stock <= 0 ? ' · Rupture de stock' : ''}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-4">
          <label className="font-bold">
            Quantité
            <input
              className="champ ml-3 w-24"
              type="number"
              min={1}
              max={Math.max(1, disponible)}
              value={quantite}
              onChange={(event) => setQuantite(Number(event.target.value))}
            />
          </label>
          <button type="button" className="bouton" disabled={!variante || disponible <= 0} onClick={ajouter}>
            <ShoppingBag size={17} /> Ajouter au panier
          </button>
        </div>
        {message ? <p className="mt-4 rounded-xl bg-green-50 px-4 py-3 font-semibold text-green-700">{message}</p> : null}
      </div>
    </section>
  );
}
