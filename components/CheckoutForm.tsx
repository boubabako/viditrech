'use client';

import { PackageCheck } from 'lucide-react';
import { LogoMark } from './Logo';
import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { formatTelephoneCI } from '@/lib/phone';
import { useCart } from './CartProvider';

export function CheckoutForm() {
  const router = useRouter();
  const { items, total, clear } = useCart();
  const [clientNom, setClientNom] = useState('');
  const [telephone, setTelephone] = useState('');
  const [mode, setMode] = useState<'RETRAIT' | 'LIVRAISON'>('RETRAIT');
  const [adresse, setAdresse] = useState('');
  const [erreur, setErreur] = useState('');
  const [chargement, setChargement] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErreur('');
    setChargement(true);

    try {
      const response = await fetch('/api/commandes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientNom,
          clientTelephone: `+225${telephone.replace(/\D/g, '')}`,
          mode,
          adresse: mode === 'LIVRAISON' ? adresse : '',
          articles: items.map((item) => ({ varianteId: item.varianteId, quantite: item.quantite }))
        })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.erreur ?? 'Commande impossible');
      clear();
      router.push(data.ticketUrl);
      // Le voile de chargement reste visible jusqu'à ce que la page du reçu prenne le relais.
    } catch (error) {
      setErreur(error instanceof Error ? error.message : 'Commande impossible');
      setChargement(false);
    }
  }

  if (chargement) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-[#F6F2F8]" role="status" aria-live="polite">
        <div className="relative flex items-center justify-center">
          <span className="loader-anneau absolute h-32 w-32 rounded-full border-4 border-[#FFD23F]/60" />
          <span className="loader-anneau absolute h-32 w-32 rounded-full border-4 border-[#B0125B]/40" style={{ animationDelay: '0.35s' }} />
          <span className="loader-logo">
            <LogoMark size={76} />
          </span>
        </div>
        <p className="loader-texte flex items-center justify-center gap-2 font-[family-name:var(--font-bodoni)] text-2xl font-bold italic text-[#1C1030]">
          <PackageCheck size={24} className="text-[#B0125B]" /> Commande validée !
        </p>
        <p className="-mt-3 text-sm text-[#635975]">Préparation de votre reçu…</p>
        <div className="h-1.5 w-40 overflow-hidden rounded-full bg-[#1C1030]/10">
          <div className="loader-barre h-full rounded-full bg-gradient-to-r from-[#B0125B] to-[#FFD23F]" />
        </div>
      </div>
    );
  }

  if (!items.length) {
    return (
      <section className="carte p-8 text-center">
        <h1 className="font-[family-name:var(--font-bodoni)] text-3xl text-[#1C1030] sm:text-5xl">Commande</h1>
        <p className="mt-4 text-[#1C1030]/65">Ajoutez des articles au panier avant de commander.</p>
        <Link href="/#catalogue" className="bouton mt-6">Voir le catalogue</Link>
      </section>
    );
  }

  return (
    <section className="grid gap-8 lg:grid-cols-[1fr_380px]">
      <form onSubmit={submit} className="carte space-y-5 p-6">
        <h1 className="font-[family-name:var(--font-bodoni)] text-3xl text-[#1C1030] sm:text-5xl">Commande</h1>

        <div>
          <label className="mb-2 block font-bold" htmlFor="nom">Nom complet</label>
          <input id="nom" className="champ" value={clientNom} onChange={(event) => setClientNom(event.target.value)} required />
        </div>

        <div>
          <label className="mb-2 block font-bold" htmlFor="telephone">Téléphone</label>
          <div className="flex overflow-hidden rounded-2xl border border-[#1C1030]/20 bg-white">
            <span className="flex items-center bg-[#1C1030] px-4 font-bold text-white">+225</span>
            <input
              id="telephone"
              className="w-full px-4 py-3 outline-none"
              inputMode="numeric"
              pattern="[0-9 ]{10,15}"
              maxLength={15}
              placeholder="07 00 00 00 00"
              value={formatTelephoneCI(telephone)}
              onChange={(event) => setTelephone(event.target.value.replace(/\D/g, '').slice(0, 10))}
              required
            />
          </div>
        </div>

        <fieldset>
          <legend className="mb-3 font-bold">Mode de récupération</legend>
          <div className="grid gap-3 md:grid-cols-2">
            <label className={`rounded-2xl border p-4 ${mode === 'RETRAIT' ? 'border-[#B0125B] bg-[#B0125B]/5' : 'border-[#1C1030]/15'}`}>
              <input type="radio" name="mode" checked={mode === 'RETRAIT'} onChange={() => setMode('RETRAIT')} /> Retrait en boutique
            </label>
            <label className={`rounded-2xl border p-4 ${mode === 'LIVRAISON' ? 'border-[#B0125B] bg-[#B0125B]/5' : 'border-[#1C1030]/15'}`}>
              <input type="radio" name="mode" checked={mode === 'LIVRAISON'} onChange={() => setMode('LIVRAISON')} /> Livraison
            </label>
          </div>
        </fieldset>

        {mode === 'LIVRAISON' ? (
          <div>
            <label className="mb-2 block font-bold" htmlFor="adresse">Adresse de livraison</label>
            <textarea id="adresse" className="champ min-h-28" value={adresse} onChange={(event) => setAdresse(event.target.value)} required />
          </div>
        ) : null}

        {erreur ? <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 font-semibold text-red-700">{erreur}</p> : null}

        <button className="bouton w-full" type="submit" disabled={chargement}>
          {chargement ? 'Validation…' : 'Valider la commande'}
        </button>
      </form>

      <aside className="carte h-fit p-6">
        <h2 className="font-[family-name:var(--font-bodoni)] text-3xl text-[#1C1030]">Résumé</h2>
        <div className="mt-5 space-y-4">
          {items.map((item) => (
            <div key={item.varianteId} className="flex justify-between gap-4 text-sm">
              <span>{item.articleNom} · {item.couleur} · {item.taille} × {item.quantite}</span>
              <strong>{(item.prix * item.quantite).toLocaleString('fr-FR')} FCFA</strong>
            </div>
          ))}
        </div>
        <p className="mt-6 border-t border-[#1C1030]/10 pt-5 font-[family-name:var(--font-bodoni)] text-2xl text-[#B0125B] sm:text-4xl">
          {total.toLocaleString('fr-FR')} FCFA
        </p>
      </aside>
    </section>
  );
}
