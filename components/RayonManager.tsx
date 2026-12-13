'use client';

import { useConfirmation } from './Confirmation';
import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';

type Rayon = {
  id: string;
  nom: string;
  slug: string;
  ordre: number;
  actif: boolean;
};

async function parse(response: Response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.erreur ?? 'Action impossible');
  return data;
}

export function RayonManager({ rayons }: { rayons: Rayon[] }) {
  const router = useRouter();
  const [nom, setNom] = useState('');
  const [ordre, setOrdre] = useState(0);
  const [editionId, setEditionId] = useState<string | null>(null);
  const [edition, setEdition] = useState({ nom: '', ordre: 0, actif: true });
  const [erreur, setErreur] = useState('');
  const { confirmer, modal } = useConfirmation();

  async function creer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErreur('');
    try {
      await parse(
        await fetch('/api/admin/rayons', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ nom, ordre, actif: true })
        })
      );
      setNom('');
      setOrdre(0);
      router.refresh();
    } catch (error) {
      setErreur(error instanceof Error ? error.message : 'Création impossible');
    }
  }

  async function enregistrer(id: string) {
    setErreur('');
    try {
      await parse(
        await fetch(`/api/admin/rayons/${id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(edition)
        })
      );
      setEditionId(null);
      router.refresh();
    } catch (error) {
      setErreur(error instanceof Error ? error.message : 'Modification impossible');
    }
  }

  async function supprimer(rayon: Rayon) {
    if (!(await confirmer('Confirmation', `Supprimer le rayon ${rayon.nom} ?`))) return;
    setErreur('');
    try {
      await parse(await fetch(`/api/admin/rayons/${rayon.id}`, { method: 'DELETE' }));
      router.refresh();
    } catch (error) {
      setErreur(error instanceof Error ? error.message : 'Suppression impossible');
    }
  }

  return (
    <div className="space-y-8">
      {modal}
      <section className="carte p-6">
        <h2 className="font-[family-name:var(--font-bodoni)] text-3xl text-[#1C1030]">Nouveau rayon</h2>
        <form onSubmit={creer} className="mt-5 grid gap-4 md:grid-cols-[1fr_160px_auto]">
          <input className="champ" placeholder="Nom du rayon" value={nom} onChange={(event) => setNom(event.target.value)} required />
          <input className="champ" type="number" min={0} value={ordre} onChange={(event) => setOrdre(Number(event.target.value))} aria-label="Ordre" />
          <button className="bouton" type="submit">Créer</button>
        </form>
      </section>

      {erreur ? <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 font-semibold text-red-700">{erreur}</p> : null}

      <section className="carte overflow-x-auto p-6">
        <table className="tableau min-w-[700px]">
          <thead>
            <tr><th>Nom</th><th>Slug</th><th>Ordre</th><th>Actif</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {rayons.map((rayon) => {
              const enEdition = editionId === rayon.id;
              return (
                <tr key={rayon.id}>
                  <td>{enEdition ? <input className="champ" value={edition.nom} onChange={(event) => setEdition({ ...edition, nom: event.target.value })} /> : rayon.nom}</td>
                  <td>{rayon.slug}</td>
                  <td>{enEdition ? <input className="champ" type="number" min={0} value={edition.ordre} onChange={(event) => setEdition({ ...edition, ordre: Number(event.target.value) })} /> : rayon.ordre}</td>
                  <td>{enEdition ? <input type="checkbox" checked={edition.actif} onChange={(event) => setEdition({ ...edition, actif: event.target.checked })} /> : rayon.actif ? 'Oui' : 'Non'}</td>
                  <td>
                    <div className="flex flex-wrap gap-2">
                      {enEdition ? (
                        <>
                          <button className="bouton" onClick={() => enregistrer(rayon.id)}>Enregistrer</button>
                          <button className="bouton bouton-clair" onClick={() => setEditionId(null)}>Annuler</button>
                        </>
                      ) : (
                        <>
                          <button className="bouton bouton-secondaire" onClick={() => { setEditionId(rayon.id); setEdition({ nom: rayon.nom, ordre: rayon.ordre, actif: rayon.actif }); }}>Modifier</button>
                          <button className="bouton bouton-clair" onClick={() => supprimer(rayon)}>Supprimer</button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
    </div>
  );
}
