'use client';

import { useConfirmation } from './Confirmation';
import { FormEvent, useEffect, useState } from 'react';
import { ROLE_LABELS, Role } from '@/lib/permissions';

type Compte = {
  id: string;
  nom: string;
  email: string;
  role: Role;
  actif: boolean;
  createdAt: string;
};

type CompteForm = {
  nom: string;
  email: string;
  role: Role;
  actif: boolean;
  password: string;
};

const emptyForm: CompteForm = {
  nom: '',
  email: '',
  role: 'CAISSIERE',
  actif: true,
  password: ''
};

async function readResponse(response: Response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.erreur ?? 'Action impossible');
  return data;
}

export function AccountsManager() {
  const [comptes, setComptes] = useState<Compte[]>([]);
  const [nouveau, setNouveau] = useState<CompteForm>(emptyForm);
  const [editionId, setEditionId] = useState<string | null>(null);
  const [edition, setEdition] = useState<CompteForm>(emptyForm);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');
  const { confirmer, modal } = useConfirmation();

  async function charger() {
    setErreur('');
    try {
      const data = await readResponse(await fetch('/api/admin/comptes', { cache: 'no-store' }));
      setComptes(data.comptes);
    } catch (error) {
      setErreur(error instanceof Error ? error.message : 'Chargement impossible');
    } finally {
      setChargement(false);
    }
  }

  useEffect(() => {
    void charger();
  }, []);

  async function creer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErreur('');
    try {
      await readResponse(
        await fetch('/api/admin/comptes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            nom: nouveau.nom,
            email: nouveau.email,
            role: nouveau.role,
            password: nouveau.password
          })
        })
      );
      setNouveau(emptyForm);
      await charger();
    } catch (error) {
      setErreur(error instanceof Error ? error.message : 'Création impossible');
    }
  }

  function commencerEdition(compte: Compte) {
    setEditionId(compte.id);
    setEdition({
      nom: compte.nom,
      email: compte.email,
      role: compte.role,
      actif: compte.actif,
      password: ''
    });
  }

  async function enregistrer(id: string) {
    setErreur('');
    try {
      const payload: Record<string, unknown> = {
        nom: edition.nom,
        email: edition.email,
        role: edition.role,
        actif: edition.actif
      };
      if (edition.password) payload.password = edition.password;

      await readResponse(
        await fetch(`/api/admin/comptes/${id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        })
      );
      setEditionId(null);
      await charger();
    } catch (error) {
      setErreur(error instanceof Error ? error.message : 'Modification impossible');
    }
  }

  async function supprimer(compte: Compte) {
    if (!(await confirmer('Confirmation', `Supprimer le compte de ${compte.nom} ? L’historique sera conservé.`))) return;
    setErreur('');
    try {
      await readResponse(await fetch(`/api/admin/comptes/${compte.id}`, { method: 'DELETE' }));
      await charger();
    } catch (error) {
      setErreur(error instanceof Error ? error.message : 'Suppression impossible');
    }
  }

  return (
    <div className="space-y-8">
      {modal}
      <section className="carte p-6">
        <h2 className="font-[family-name:var(--font-bodoni)] text-3xl text-[#1C1030]">
          Créer un compte
        </h2>
        <form onSubmit={creer} className="mt-6 grid gap-4 md:grid-cols-5">
          <input
            aria-label="Nom"
            className="champ"
            placeholder="Nom"
            value={nouveau.nom}
            onChange={(event) => setNouveau({ ...nouveau, nom: event.target.value })}
            required
          />
          <input
            aria-label="Email"
            className="champ"
            type="email"
            placeholder="Email"
            value={nouveau.email}
            onChange={(event) => setNouveau({ ...nouveau, email: event.target.value })}
            required
          />
          <select
            aria-label="Rôle"
            className="champ"
            value={nouveau.role}
            onChange={(event) => setNouveau({ ...nouveau, role: event.target.value as Role })}
          >
            {Object.entries(ROLE_LABELS).map(([role, label]) => (
              <option key={role} value={role}>{label}</option>
            ))}
          </select>
          <input
            aria-label="Mot de passe"
            className="champ"
            type="password"
            placeholder="Mot de passe (12+)"
            minLength={12}
            value={nouveau.password}
            onChange={(event) => setNouveau({ ...nouveau, password: event.target.value })}
            required
          />
          <button className="bouton" type="submit">Créer</button>
        </form>
      </section>

      {erreur ? (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 font-semibold text-red-700">
          {erreur}
        </p>
      ) : null}

      <section className="carte overflow-hidden p-6">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="font-[family-name:var(--font-bodoni)] text-3xl text-[#1C1030]">
            Comptes existants
          </h2>
          <button type="button" className="bouton bouton-clair" onClick={charger}>
            Actualiser
          </button>
        </div>

        {chargement ? <p>Chargement…</p> : null}

        <div className="overflow-x-auto">
          <table className="tableau min-w-[900px]">
            <thead>
              <tr>
                <th>Nom</th>
                <th>Email</th>
                <th>Rôle</th>
                <th>Actif</th>
                <th>Mot de passe</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {comptes.map((compte) => {
                const enEdition = editionId === compte.id;
                const source = enEdition ? edition : { ...compte, password: '' };

                return (
                  <tr key={compte.id}>
                    <td>
                      {enEdition ? (
                        <input
                          className="champ"
                          value={source.nom}
                          onChange={(event) => setEdition({ ...edition, nom: event.target.value })}
                        />
                      ) : compte.nom}
                    </td>
                    <td>
                      {enEdition ? (
                        <input
                          className="champ"
                          type="email"
                          value={source.email}
                          onChange={(event) => setEdition({ ...edition, email: event.target.value })}
                        />
                      ) : compte.email}
                    </td>
                    <td>
                      {enEdition ? (
                        <select
                          className="champ"
                          value={source.role}
                          onChange={(event) => setEdition({ ...edition, role: event.target.value as Role })}
                        >
                          {Object.entries(ROLE_LABELS).map(([role, label]) => (
                            <option key={role} value={role}>{label}</option>
                          ))}
                        </select>
                      ) : ROLE_LABELS[compte.role]}
                    </td>
                    <td>
                      {enEdition ? (
                        <label className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={source.actif}
                            onChange={(event) => setEdition({ ...edition, actif: event.target.checked })}
                          />
                          Actif
                        </label>
                      ) : (
                        <span className={`badge ${compte.actif ? 'badge-vert' : 'badge-rouge'}`}>
                          {compte.actif ? 'Actif' : 'Inactif'}
                        </span>
                      )}
                    </td>
                    <td>
                      {enEdition ? (
                        <input
                          className="champ"
                          type="password"
                          minLength={12}
                          placeholder="Laisser vide pour conserver"
                          value={edition.password}
                          onChange={(event) => setEdition({ ...edition, password: event.target.value })}
                        />
                      ) : '••••••••'}
                    </td>
                    <td>
                      <div className="flex flex-wrap gap-2">
                        {enEdition ? (
                          <>
                            <button type="button" className="bouton" onClick={() => enregistrer(compte.id)}>
                              Enregistrer
                            </button>
                            <button type="button" className="bouton bouton-clair" onClick={() => setEditionId(null)}>
                              Annuler
                            </button>
                          </>
                        ) : (
                          <>
                            <button type="button" className="bouton bouton-secondaire" onClick={() => commencerEdition(compte)}>
                              Modifier
                            </button>
                            <button type="button" className="bouton bouton-clair" onClick={() => supprimer(compte)}>
                              Supprimer
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
