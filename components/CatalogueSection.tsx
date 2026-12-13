'use client';

import { motion } from 'framer-motion';
import { LayoutGrid, Store } from 'lucide-react';
import { useState } from 'react';
import { ArticleCard } from './ArticleCard';

type Rayon = { id: string; nom: string; slug: string };
type Article = {
  id: string;
  nom: string;
  slug: string;
  prixVente: number;
  remisePct?: number;
  rayon: { id: string; nom: string };
  couleurs: Array<{
    id: string;
    nomCouleur: string;
    codeCouleur?: string | null;
    imageUrl?: string | null;
    variantes: Array<{ id: string; taille: string; quantiteStock: number; quantiteReservee: number }>;
  }>;
};

export function CatalogueSection({ rayons, articles }: { rayons: Rayon[]; articles: Article[] }) {
  const [filtre, setFiltre] = useState('tous');
  const visibles = filtre === 'tous' ? articles : articles.filter((article) => article.rayon?.id === filtre);

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => setFiltre('tous')}
          className={`bouton transition-all duration-300 ${filtre === 'tous' ? 'bouton-jaune scale-105 shadow-lg' : 'bouton-clair'}`}
        >
          <LayoutGrid size={16} /> Tous les rayons
        </button>
        {rayons.map((rayon) => (
          <button
            key={rayon.id}
            type="button"
            onClick={() => setFiltre(rayon.id)}
            className={`bouton transition-all duration-300 ${filtre === rayon.id ? 'scale-105 shadow-lg' : 'bouton-clair'}`}
          >
            <Store size={14} /> {rayon.nom}
          </button>
        ))}
        <span className="ml-auto text-sm font-bold text-[#635975]">
          {visibles.length} article{visibles.length > 1 ? 's' : ''}
        </span>
      </div>

      <div key={filtre} className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
        {visibles.map((article, index) => (
          <motion.div
            key={article.id}
            className={`h-full ${index === visibles.length - 1 && visibles.length % 2 === 1 ? 'max-lg:col-span-2' : ''}`}
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.35, delay: index * 0.06, ease: 'easeOut' }}
          >
            <ArticleCard article={article} />
          </motion.div>
        ))}
      </div>

      {!visibles.length ? (
        <p className="carte p-10 text-center text-[#635975]">Aucun article dans ce rayon pour le moment.</p>
      ) : null}
    </div>
  );
}
