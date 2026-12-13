'use client';

import { useConfirmation } from './Confirmation';
import { ImagePlus, Loader2, Plus, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { FormEvent, useRef, useState } from 'react';
import { taillesPourRayon, toutesLesTailles } from '@/lib/tailles';

type Rayon = { id: string; nom: string };
type Variante = {
  id: string;
  taille: string;
  quantiteStock: number;
  quantiteReservee: number;
  qrToken: string;
};
type Couleur = {
  id: string;
  nomCouleur: string;
  codeCouleur?: string | null;
  imageUrl?: string | null;
  ordre: number;
  variantes: Variante[];
};
type Article = {
  id: string;
  nom: string;
  description?: string | null;
  prixVente: number;
  remisePct?: number;
  rayonId: string;
  rayon: Rayon;
  couleurs: Couleur[];
};

type TailleForm = { taille: string; quantiteStock: number };

type CouleurForm = {
  nomCouleur: string;
  codeCouleur: string;
  imageUrl: string;
  ordre: number;
  tailles: TailleForm[];
};

type ArticleForm = {
  nom: string;
  description: string;
  prixVente: number;
  remisePct: number;
  rayonId: string;
  couleurs: CouleurForm[];
};

function taillesInitiales(nomRayon: string): TailleForm[] {
  return taillesPourRayon(nomRayon).map((taille) => ({ taille, quantiteStock: 0 }));
}

function couleurVide(nomRayon: string): CouleurForm {
  return {
    nomCouleur: '',
    codeCouleur: '#B0125B',
    imageUrl: '',
    ordre: 0,
    tailles: taillesInitiales(nomRayon)
  };
}

async function parseResponse(response: Response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.erreur ?? 'Action impossible');
  return data;
}

function toForm(article: Article | undefined, rayonId: string, nomRayon: string): ArticleForm {
  if (!article) {
    return {
      nom: '',
      description: '',
      prixVente: 0,
      remisePct: 0,
      rayonId,
      couleurs: [couleurVide(nomRayon)]
    };
  }

  return {
    nom: article.nom,
    description: article.description ?? '',
    prixVente: article.prixVente,
    remisePct: article.remisePct ?? 0,
    rayonId: article.rayonId,
    couleurs: article.couleurs.map((couleur) => ({
      nomCouleur: couleur.nomCouleur,
      codeCouleur: couleur.codeCouleur ?? '#B0125B',
      imageUrl: couleur.imageUrl ?? '',
      ordre: couleur.ordre,
      tailles: couleur.variantes.map((variante) => ({ taille: variante.taille, quantiteStock: variante.quantiteStock }))
    }))
  };
}

function disponibilite(article: Article) {
  return article.couleurs.some((couleur) =>
    couleur.variantes.some((variante) => variante.quantiteStock - variante.quantiteReservee > 0)
  );
}

export function ArticleManager({ rayons, articles }: { rayons: Rayon[]; articles: Article[] }) {
  const router = useRouter();
  const rayonDefaut = rayons[0];
  const [editionId, setEditionId] = useState<string | null>(null);
  const [form, setForm] = useState<ArticleForm>(() => toForm(undefined, rayonDefaut?.id ?? '', rayonDefaut?.nom ?? ''));
  const [reappro, setReappro] = useState<Record<string, number>>({});
  const [erreur, setErreur] = useState('');
  const { confirmer, modal } = useConfirmation();
  const [uploadEnCours, setUploadEnCours] = useState<number | null>(null);
  const fichiersRef = useRef<Record<number, HTMLInputElement | null>>({});

  const rayonSelectionne = rayons.find((rayon) => rayon.id === form.rayonId);
  const taillesDisponibles = toutesLesTailles(rayonSelectionne?.nom ?? '');

  function updateColor(index: number, patch: Partial<CouleurForm>) {
    setForm({
      ...form,
      couleurs: form.couleurs.map((couleur, position) =>
        position === index ? { ...couleur, ...patch } : couleur
      )
    });
  }

  function changerRayon(rayonId: string) {
    const rayon = rayons.find((item) => item.id === rayonId);
    const next = { ...form, rayonId };
    if (!editionId && rayon) {
      next.couleurs = form.couleurs.map((couleur) => ({ ...couleur, tailles: taillesInitiales(rayon.nom) }));
    }
    setForm(next);
  }

  function ajouterTaille(index: number, taille: string) {
    const couleur = form.couleurs[index];
    if (!taille || couleur.tailles.some((item) => item.taille === taille)) return;
    updateColor(index, { tailles: [...couleur.tailles, { taille, quantiteStock: 0 }] });
  }

  function retirerTaille(index: number, taille: string) {
    const couleur = form.couleurs[index];
    updateColor(index, { tailles: couleur.tailles.filter((item) => item.taille !== taille) });
  }

  function majQuantite(index: number, taille: string, quantiteStock: number) {
    const couleur = form.couleurs[index];
    updateColor(index, {
      tailles: couleur.tailles.map((item) => (item.taille === taille ? { ...item, quantiteStock } : item))
    });
  }

  async function envoyerImage(index: number, fichier: File | undefined) {
    if (!fichier) return;
    setErreur('');
    setUploadEnCours(index);
    try {
      const formData = new FormData();
      formData.append('fichier', fichier);
      const data = await parseResponse(await fetch('/api/upload', { method: 'POST', body: formData }));
      updateColor(index, { imageUrl: data.url });
    } catch (error) {
      setErreur(error instanceof Error ? error.message : 'Envoi de l’image impossible');
    } finally {
      setUploadEnCours(null);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErreur('');

    try {
      const payload = {
        nom: form.nom,
        description: form.description,
        prixVente: Number(form.prixVente),
        remisePct: Number(form.remisePct),
        rayonId: form.rayonId,
        couleurs: form.couleurs.map((couleur) => ({
          nomCouleur: couleur.nomCouleur,
          codeCouleur: couleur.codeCouleur,
          imageUrl: couleur.imageUrl,
          ordre: Number(couleur.ordre),
          variantes: couleur.tailles.filter((variante) => variante.taille)
        }))
      };

      await parseResponse(
        await fetch(editionId ? `/api/articles/${editionId}` : '/api/articles', {
          method: editionId ? 'PATCH' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        })
      );
      setEditionId(null);
      setForm(toForm(undefined, rayonDefaut?.id ?? '', rayonDefaut?.nom ?? ''));
      router.refresh();
    } catch (error) {
      setErreur(error instanceof Error ? error.message : 'Enregistrement impossible');
    }
  }

  async function supprimer(article: Article) {
    if (!(await confirmer('Confirmation', `Supprimer ${article.nom} ? L’historique sera conservé.`))) return;
    setErreur('');
    try {
      await parseResponse(await fetch(`/api/articles/${article.id}`, { method: 'DELETE' }));
      router.refresh();
    } catch (error) {
      setErreur(error instanceof Error ? error.message : 'Suppression impossible');
    }
  }

  async function reapprovisionner(varianteId: string) {
    const quantite = reappro[varianteId] ?? 0;
    setErreur('');
    try {
      await parseResponse(
        await fetch('/api/stock/reapprovisionnement', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ varianteId, quantite })
        })
      );
      setReappro({ ...reappro, [varianteId]: 0 });
      router.refresh();
    } catch (error) {
      setErreur(error instanceof Error ? error.message : 'Réapprovisionnement impossible');
    }
  }

  function reinitialiser() {
    setEditionId(null);
    setForm(toForm(undefined, rayonDefaut?.id ?? '', rayonDefaut?.nom ?? ''));
  }

  return (
    <div className="space-y-8">
      {modal}
      <section className="carte p-6">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-[family-name:var(--font-bodoni)] text-3xl text-[#1C1030]">
            {editionId ? 'Modifier l’article' : 'Nouvel article'}
          </h2>
          {editionId ? (
            <button className="bouton bouton-clair" onClick={reinitialiser}>
              Annuler
            </button>
          ) : null}
        </div>

        <form onSubmit={submit} className="mt-6 space-y-5">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <div>
              <label className="mb-1.5 block text-sm font-bold text-[#1C1030]" htmlFor="art-nom">Nom de l’article</label>
              <input id="art-nom" className="champ" placeholder="Ex. Robe wax éclat" value={form.nom} onChange={(event) => setForm({ ...form, nom: event.target.value })} required />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-bold text-[#1C1030]" htmlFor="art-rayon">Rayon</label>
              <select id="art-rayon" className="champ" value={form.rayonId} onChange={(event) => changerRayon(event.target.value)} required>
                {rayons.map((rayon) => <option key={rayon.id} value={rayon.id}>{rayon.nom}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-bold text-[#1C1030]" htmlFor="art-prix">Prix de vente (FCFA)</label>
              <input id="art-prix" className="champ" type="number" min={0} placeholder="Ex. 25000" value={form.prixVente} onChange={(event) => setForm({ ...form, prixVente: Number(event.target.value) })} required />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-bold text-[#1C1030]" htmlFor="art-remise">Remise (%)</label>
              <input id="art-remise" className="champ" type="number" min={0} max={90} placeholder="0" value={form.remisePct} onChange={(event) => setForm({ ...form, remisePct: Number(event.target.value) })} title="Remise en pourcentage appliquée au prix" />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-bold text-[#1C1030]" htmlFor="art-description">Description</label>
            <textarea id="art-description" className="champ min-h-24" placeholder="Description visible sur la page de l’article" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
          </div>

          {form.couleurs.map((couleur, index) => (
            <fieldset key={index} className="rounded-3xl border border-[#1C1030]/10 p-5">
              <legend className="px-2 font-bold text-[#B0125B]">Couleur {index + 1}</legend>
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                <div>
                  <label className="mb-1.5 block text-sm font-bold text-[#1C1030]">Nom de la couleur</label>
                  <input className="champ" placeholder="Ex. Fuchsia" value={couleur.nomCouleur} onChange={(event) => updateColor(index, { nomCouleur: event.target.value })} required />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-bold text-[#1C1030]">Nuancier</label>
                  <input className="champ h-12" type="color" value={couleur.codeCouleur} onChange={(event) => updateColor(index, { codeCouleur: event.target.value })} aria-label="Code couleur" />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-bold text-[#1C1030]">Image de la couleur</label>
                  <input
                    ref={(element) => { fichiersRef.current[index] = element; }}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    className="hidden"
                    onChange={(event) => {
                      void envoyerImage(index, event.target.files?.[0]);
                      event.target.value = '';
                    }}
                  />
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      className="bouton bouton-secondaire"
                      disabled={uploadEnCours === index}
                      onClick={() => fichiersRef.current[index]?.click()}
                    >
                      {uploadEnCours === index ? <Loader2 size={15} className="animate-spin" /> : <ImagePlus size={15} />}
                      {uploadEnCours === index ? 'Envoi…' : 'Choisir une image'}
                    </button>
                    {couleur.imageUrl ? (
                      <span className="relative inline-flex items-center gap-2">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={couleur.imageUrl} alt="Aperçu" className="h-12 w-12 rounded-xl border border-[#1C1030]/15 object-cover" />
                        <button type="button" aria-label="Retirer l’image" className="rounded-full bg-red-100 p-1 text-red-700" onClick={() => updateColor(index, { imageUrl: '' })}>
                          <X size={12} />
                        </button>
                      </span>
                    ) : null}
                  </div>
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-bold text-[#1C1030]">Ordre d’affichage</label>
                  <input className="champ" type="number" min={0} value={couleur.ordre} onChange={(event) => updateColor(index, { ordre: Number(event.target.value) })} aria-label="Ordre" />
                </div>
              </div>

              <div className="mt-5">
                <p className="mb-1.5 text-sm font-bold text-[#1C1030]">
                  Tailles et quantités {rayonSelectionne ? <span className="font-normal text-[#635975]">— présélection {rayonSelectionne.nom}, modifiable</span> : null}
                </p>
                <div className="flex flex-wrap gap-2">
                  {couleur.tailles.map((item) => (
                    <span key={item.taille} className="inline-flex items-center gap-1.5 rounded-2xl border border-[#1C1030]/15 bg-white px-2 py-1.5">
                      <strong className="text-sm">{item.taille}</strong>
                      <input
                        type="number"
                        min={0}
                        className="w-14 rounded-lg border border-[#1C1030]/15 px-1.5 py-1 text-center text-sm"
                        value={item.quantiteStock}
                        onChange={(event) => majQuantite(index, item.taille, Number(event.target.value))}
                        aria-label={`Quantité taille ${item.taille}`}
                      />
                      <button type="button" aria-label={`Retirer la taille ${item.taille}`} className="rounded-full p-0.5 text-[#1C1030]/40 hover:bg-red-100 hover:text-red-700" onClick={() => retirerTaille(index, item.taille)}>
                        <X size={13} />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <select
                    className="champ w-auto"
                    value=""
                    onChange={(event) => {
                      ajouterTaille(index, event.target.value);
                      event.target.value = '';
                    }}
                    aria-label="Ajouter une taille"
                  >
                    <option value="" disabled>+ Ajouter une taille…</option>
                    {taillesDisponibles
                      .filter((taille) => !couleur.tailles.some((item) => item.taille === taille))
                      .map((taille) => <option key={taille} value={taille}>{taille}</option>)}
                  </select>
                  <AjoutTailleLibre onAjouter={(taille) => ajouterTaille(index, taille)} />
                </div>
                <p className="mt-2 text-xs text-[#1C1030]/60">Le nombre à côté de chaque taille est la quantité en stock. Pour une variante existante, le stock reste géré par le réapprovisionnement.</p>
              </div>
            </fieldset>
          ))}

          <div className="flex flex-wrap gap-3">
            <button type="button" className="bouton bouton-clair" onClick={() => setForm({ ...form, couleurs: [...form.couleurs, couleurVide(rayonSelectionne?.nom ?? '')] })}>
              Ajouter une couleur
            </button>
            {form.couleurs.length > 1 ? (
              <button type="button" className="bouton bouton-clair" onClick={() => setForm({ ...form, couleurs: form.couleurs.slice(0, -1) })}>
                Retirer la dernière couleur
              </button>
            ) : null}
            <button className="bouton" type="submit">{editionId ? 'Enregistrer' : 'Créer'}</button>
          </div>
        </form>
      </section>

      {erreur ? <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 font-semibold text-red-700">{erreur}</p> : null}

      <section className="space-y-5">
        {articles.map((article) => (
          <article key={article.id} className="carte p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <span className={`badge ${disponibilite(article) ? 'badge-vert' : 'badge-rouge'}`}>
                  {disponibilite(article) ? 'Disponible' : 'Rupture de stock'}
                </span>
                <h3 className="mt-3 font-[family-name:var(--font-bodoni)] text-3xl text-[#1C1030]">{article.nom}</h3>
                <p className="text-[#1C1030]/65">
                  {article.rayon.nom} · {article.prixVente.toLocaleString('fr-FR')} FCFA
                  {(article.remisePct ?? 0) > 0 ? (
                    <span className="ml-2 badge bg-[#FFD23F] font-black text-[#1C1030]">
                      -{article.remisePct}% → {Math.round(article.prixVente * (1 - (article.remisePct ?? 0) / 100)).toLocaleString('fr-FR')} FCFA
                    </span>
                  ) : null}
                </p>
              </div>
              <div className="flex gap-2">
                <button className="bouton bouton-secondaire" onClick={() => { setEditionId(article.id); setForm(toForm(article, article.rayonId, article.rayon.nom)); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
                  Modifier
                </button>
                <button className="bouton bouton-clair" onClick={() => supprimer(article)}>Supprimer</button>
              </div>
            </div>

            <div className="mt-6 grid gap-4 lg:grid-cols-2">
              {article.couleurs.map((couleur) => (
                <div key={couleur.id} className="rounded-3xl border border-[#1C1030]/10 p-4">
                  <div className="mb-4 flex items-center gap-3">
                    <span className="h-8 w-8 rounded-full border" style={{ background: couleur.codeCouleur ?? '#ddd' }} />
                    <div>
                      <p className="font-bold">{couleur.nomCouleur}</p>
                      {couleur.imageUrl ? <a className="text-sm text-[#B0125B] underline" href={couleur.imageUrl} target="_blank">Image</a> : <p className="text-sm text-[#1C1030]/50">Aucune image</p>}
                    </div>
                  </div>
                  <div className="space-y-3">
                    {couleur.variantes.map((variante) => (
                      <div key={variante.id} className="grid gap-2 rounded-2xl bg-[#1C1030]/5 p-3 md:grid-cols-[1fr_140px_auto] md:items-center">
                        <div>
                          <p className="font-bold">Taille {variante.taille}</p>
                          <p className="text-sm text-[#1C1030]/60">
                            Stock {variante.quantiteStock} · Réservé {variante.quantiteReservee} · QR {variante.qrToken.slice(0, 10)}…
                          </p>
                        </div>
                        <input
                          className="champ"
                          type="number"
                          min={0}
                          value={reappro[variante.id] ?? 0}
                          onChange={(event) => setReappro({ ...reappro, [variante.id]: Number(event.target.value) })}
                          aria-label={`Réapprovisionner ${article.nom} ${variante.taille}`}
                        />
                        <button type="button" className="bouton" onClick={() => reapprovisionner(variante.id)}>
                          Réapprovisionner
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}

function AjoutTailleLibre({ onAjouter }: { onAjouter: (taille: string) => void }) {
  const [valeur, setValeur] = useState('');
  return (
    <span className="inline-flex items-center gap-1.5">
      <input
        className="champ w-36"
        placeholder="Autre taille…"
        value={valeur}
        onChange={(event) => setValeur(event.target.value)}
        aria-label="Taille personnalisée"
      />
      <button
        type="button"
        className="bouton bouton-clair px-3 py-2"
        disabled={!valeur.trim()}
        onClick={() => {
          onAjouter(valeur.trim());
          setValeur('');
        }}
      >
        <Plus size={15} />
      </button>
    </span>
  );
}
