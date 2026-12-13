'use client';

import Link from 'next/link';
import { useCart } from './CartProvider';

export function CartPage() {
  const { items, total, updateQuantity, removeItem } = useCart();

  return (
    <section className="carte p-6">
      <h1 className="font-[family-name:var(--font-bodoni)] text-3xl text-[#1C1030] sm:text-5xl">Panier</h1>
      {items.length ? (
        <>
          <div className="mt-8 space-y-4">
            {items.map((item) => (
              <div key={item.varianteId} className="grid gap-4 rounded-3xl border border-[#1C1030]/10 p-4 md:grid-cols-[1fr_140px_140px_auto] md:items-center">
                <div>
                  <Link href={`/articles/${item.articleSlug}`} className="font-bold text-[#1C1030]">{item.articleNom}</Link>
                  <p className="text-sm text-[#1C1030]/60">{item.couleur} · Taille {item.taille}</p>
                  <p className="mt-1 text-sm text-[#B0125B]">{item.disponible} disponible(s)</p>
                </div>
                <p className="font-bold">{item.prix.toLocaleString('fr-FR')} FCFA</p>
                <input
                  className="champ"
                  type="number"
                  min={1}
                  max={item.disponible}
                  value={item.quantite}
                  onChange={(event) => updateQuantity(item.varianteId, Number(event.target.value))}
                  aria-label={`Quantité ${item.articleNom}`}
                />
                <button type="button" className="bouton bouton-clair" onClick={() => removeItem(item.varianteId)}>
                  Retirer
                </button>
              </div>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#1C1030]/10 pt-6">
            <p className="font-[family-name:var(--font-bodoni)] text-2xl text-[#1C1030] sm:text-4xl">
              Total · {total.toLocaleString('fr-FR')} FCFA
            </p>
            <Link href="/commande" className="bouton">Commander</Link>
          </div>
        </>
      ) : (
        <div className="py-14 text-center">
          <p className="text-[#1C1030]/65">Votre panier est vide.</p>
          <Link href="/#catalogue" className="bouton mt-6">Voir le catalogue</Link>
        </div>
      )}
    </section>
  );
}
