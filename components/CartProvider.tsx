'use client';

import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react';

export type CartItem = {
  varianteId: string;
  articleSlug: string;
  articleNom: string;
  couleur: string;
  taille: string;
  prix: number;
  imageUrl?: string | null;
  quantite: number;
  disponible: number;
};

type CartContextValue = {
  items: CartItem[];
  count: number;
  total: number;
  addItem: (item: CartItem) => void;
  updateQuantity: (varianteId: string, quantite: number) => void;
  removeItem: (varianteId: string) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = 'boutique-panier-v1';

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) setItems(JSON.parse(saved));
    } catch {
      setItems([]);
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (hydrated) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [hydrated, items]);

  const value = useMemo<CartContextValue>(() => ({
    items,
    count: items.reduce((total, item) => total + item.quantite, 0),
    total: items.reduce((total, item) => total + item.quantite * item.prix, 0),
    addItem(item) {
      setItems((current) => {
        const existing = current.find((entry) => entry.varianteId === item.varianteId);
        if (!existing) return [...current, item];
        return current.map((entry) =>
          entry.varianteId === item.varianteId
            ? { ...entry, quantite: Math.min(entry.disponible, entry.quantite + item.quantite), disponible: item.disponible }
            : entry
        );
      });
    },
    updateQuantity(varianteId, quantite) {
      setItems((current) =>
        current.map((item) =>
          item.varianteId === varianteId
            ? { ...item, quantite: Math.max(1, Math.min(item.disponible, quantite)) }
            : item
        )
      );
    },
    removeItem(varianteId) {
      setItems((current) => current.filter((item) => item.varianteId !== varianteId));
    },
    clear() {
      setItems([]);
    }
  }), [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart doit être utilisé dans CartProvider');
  return context;
}
