'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

type Contenu = { cle: string; valeur: string };

const defaults: Contenu[] = [
  { cle: 'accueil.titre', valeur: 'Votre style, en ligne et en boutique.' },
  { cle: 'accueil.sous_titre', valeur: 'Commandez vos vêtements, chaussures et accessoires.' },
  { cle: 'livraison.message', valeur: 'Zones et frais de livraison à confirmer.' }
];

export function ContentManager({ contenus }: { contenus: Contenu[] }) {
  const router = useRouter();
  const merged = [...defaults.filter((item) => !contenus.some((entry) => entry.cle === item.cle)), ...contenus];
  const [items, setItems] = useState<Contenu[]>(merged);
  const [nouvelleCle, setNouvelleCle] = useState('');
  const [erreur, setErreur] = useState('');
  const [message, setMessage] = useState('');

  async function enregistrer() {
    setErreur('');
    setMessage('');
    try {
      const response = await fetch('/api/admin/contenu', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contenus: items })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.erreur ?? 'Enregistrement impossible');
      setMessage('Contenu enregistré et audité');
      router.refresh();
    } catch (error) {
      setErreur(error instanceof Error ? error.message : 'Enregistrement impossible');
    }
  }

  return (
    <section className="carte p-6">
      <div className="space-y-5">
        {items.map((item, index) => (
          <div key={item.cle}>
            <label className="mb-2 block font-bold" htmlFor={item.cle}>{item.cle}</label>
            <textarea
              id={item.cle}
              className="champ min-h-24"
              value={item.valeur}
              onChange={(event) => setItems(items.map((entry, position) => position === index ? { ...entry, valeur: event.target.value } : entry))}
            />
          </div>
        ))}
      </div>

      <div className="mt-6 flex gap-3">
        <input className="champ" placeholder="nouvelle.cle" value={nouvelleCle} onChange={(event) => setNouvelleCle(event.target.value)} />
        <button
          type="button"
          className="bouton bouton-clair"
          onClick={() => {
            if (!/^[a-z0-9_.-]+$/.test(nouvelleCle)) return;
            setItems([...items, { cle: nouvelleCle, valeur: '' }]);
            setNouvelleCle('');
          }}
        >
          Ajouter
        </button>
        <button type="button" className="bouton" onClick={enregistrer}>Enregistrer</button>
      </div>

      {message ? <p className="mt-4 rounded-xl bg-green-50 px-4 py-3 font-semibold text-green-700">{message}</p> : null}
      {erreur ? <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 font-semibold text-red-700">{erreur}</p> : null}
    </section>
  );
}
