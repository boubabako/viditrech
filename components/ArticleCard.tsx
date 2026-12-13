'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { BadgePercent, ShoppingBag } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { prixRemise } from '@/lib/promo';
import { useCart } from './CartProvider';

type Variante = {
  id: string;
  taille: string;
  quantiteStock: number;
  quantiteReservee: number;
};

type Couleur = {
  id: string;
  nomCouleur: string;
  codeCouleur?: string | null;
  imageUrl?: string | null;
  variantes: Variante[];
};

type Article = {
  id: string;
  nom: string;
  slug: string;
  prixVente: number;
  remisePct?: number;
  rayon: { nom: string };
  couleurs: Couleur[];
};

export function ArticleCard({ article, className = '' }: { article: Article; className?: string }) {
  const { addItem } = useCart();
  const reducedMotion = useReducedMotion();
  const [couleurId, setCouleurId] = useState(article.couleurs[0]?.id ?? '');
  const [varianteId, setVarianteId] = useState('');
  const [ajoute, setAjoute] = useState(false);
  const couleur = article.couleurs.find((item) => item.id === couleurId) ?? article.couleurs[0];
  const tailleUnique = (couleur?.variantes.length ?? 0) <= 1;
  const variante = tailleUnique ? couleur?.variantes[0] : couleur?.variantes.find((item) => item.id === varianteId);
  const disponible = article.couleurs.some((item) =>
    item.variantes.some((entry) => entry.quantiteStock - entry.quantiteReservee > 0)
  );
  const remise = article.remisePct ?? 0;
  const prixFinal = prixRemise(article.prixVente, remise);

  function ajouter() {
    if (!couleur || !variante) return;
    const stock = variante.quantiteStock - variante.quantiteReservee;
    addItem({
      varianteId: variante.id,
      articleSlug: article.slug,
      articleNom: article.nom,
      couleur: couleur.nomCouleur,
      taille: variante.taille,
      prix: prixFinal,
      imageUrl: couleur.imageUrl,
      quantite: 1,
      disponible: stock
    });
    setAjoute(true);
    window.setTimeout(() => setAjoute(false), 1500);
  }

  return (
    <motion.article
      className={`carte carte-hover flex h-full flex-col overflow-hidden ${className}`}
      initial={reducedMotion ? false : { opacity: 0, y: 24 }}
      whileInView={reducedMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-[#F6F2F8]">
        <div key={couleur?.id ?? 'vide'} className="couleur-transition absolute inset-0">
          {couleur?.imageUrl ? (
            <Image src={couleur.imageUrl} alt={`${article.nom} ${couleur.nomCouleur}`} fill className="object-cover" unoptimized />
          ) : (
            <div className="flex h-full items-center justify-center font-[family-name:var(--font-bodoni)] text-4xl text-[#B0125B]">
              {article.nom.slice(0, 1)}
            </div>
          )}
        </div>
        <span className={`badge absolute left-2 top-2 max-sm:px-1.5 max-sm:py-0.5 max-sm:text-[9px] sm:left-4 sm:top-4 ${disponible ? 'badge-vert badge-anime-dispo' : 'badge-rouge badge-anime-rupture'}`}>
          {disponible ? 'Disponible' : 'Rupture de stock'}
        </span>
        {remise > 0 ? (
          <span className="badge badge-anime-remise absolute right-2 top-2 flex items-center gap-1 bg-[#FFD23F] font-black text-[#1C1030] max-sm:px-1.5 max-sm:py-0.5 max-sm:text-[9px] sm:right-4 sm:top-4">
            <BadgePercent size={13} /> -{remise}%
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-3 sm:p-5">
        <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#B0125B] sm:text-xs">{article.rayon.nom}</p>
        <Link href={`/articles/${article.slug}`} className="mt-1 block min-h-10 font-[family-name:var(--font-bodoni)] text-base leading-tight text-[#1C1030] line-clamp-2 sm:mt-2 sm:min-h-16 sm:text-2xl">
          {article.nom}
        </Link>
        {remise > 0 ? (
          <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2 sm:mt-2 sm:gap-3">
            <p className="text-sm font-bold text-[#B0125B] sm:text-base">{prixFinal.toLocaleString('fr-FR')} FCFA</p>
            <p className="text-[10px] font-semibold text-[#1C1030]/45 line-through sm:text-sm">
              {article.prixVente.toLocaleString('fr-FR')} FCFA
            </p>
          </div>
        ) : (
          <p className="mt-1.5 text-sm font-bold sm:mt-2 sm:text-base">{article.prixVente.toLocaleString('fr-FR')} FCFA</p>
        )}

        <div className="flex-1" />

        <div className="mt-2.5 flex flex-wrap gap-1.5 sm:mt-4 sm:gap-2">
          {article.couleurs.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`h-6 w-6 rounded-full border-2 transition-transform duration-300 sm:h-9 sm:w-9 ${item.id === couleur?.id ? 'scale-125 shadow-md' : 'hover:scale-110'}`}
              style={{
                background: item.codeCouleur ?? '#ddd',
                borderColor: item.id === couleur?.id ? '#1C1030' : 'transparent'
              }}
              onClick={() => { setCouleurId(item.id); setVarianteId(''); }}
              aria-label={`Couleur ${item.nomCouleur}`}
              title={item.nomCouleur}
            />
          ))}
        </div>

        {!tailleUnique ? (
          <div className="mt-2.5 grid grid-cols-3 gap-1.5 sm:mt-4 sm:flex sm:flex-wrap sm:gap-2">
            {couleur?.variantes.map((item) => {
              const stock = item.quantiteStock - item.quantiteReservee;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`bouton justify-center px-2 py-1 text-[11px] sm:px-3 sm:py-2 sm:text-sm ${item.id === varianteId ? '' : 'bouton-clair'}`}
                  disabled={stock <= 0}
                  onClick={() => setVarianteId(item.id)}
                >
                  {item.taille}
                </button>
              );
            })}
          </div>
        ) : null}

        <button
          type="button"
          className="bouton mt-3 w-full px-2 py-2 text-xs sm:mt-4 sm:py-3 sm:text-base"
          disabled={!variante || !disponible}
          onClick={ajouter}
        >
          <ShoppingBag size={15} />
          {ajoute ? 'Ajouté !' : 'Ajouter au panier'}
        </button>
      </div>
    </motion.article>
  );
}
