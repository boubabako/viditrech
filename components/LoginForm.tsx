'use client';

import { Eye, EyeOff } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [erreur, setErreur] = useState('');
  const [chargement, setChargement] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErreur('');
    setChargement(true);

    try {
      const response = await fetch('/api/auth/connexion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.erreur ?? 'Connexion impossible');
      router.replace('/equipe');
      router.refresh();
    } catch (error) {
      setErreur(error instanceof Error ? error.message : 'Connexion impossible');
    } finally {
      setChargement(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div>
        <label htmlFor="email" className="mb-2 block text-sm font-bold text-[#1C1030]">
          Adresse email
        </label>
        <input
          id="email"
          className="champ"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
      </div>

      <div>
        <label htmlFor="password" className="mb-2 block text-sm font-bold text-[#1C1030]">
          Mot de passe
        </label>
        <div className="relative">
          <input
            id="password"
            className="champ pr-12"
            type={visible ? 'text' : 'password'}
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
          <button
            type="button"
            onClick={() => setVisible((value) => !value)}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-2 text-[#1C1030]/50 transition hover:bg-[#B0125B]/10 hover:text-[#B0125B]"
            aria-label={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
          >
            {visible ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
      </div>

      {erreur ? (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
          {erreur}
        </p>
      ) : null}

      <button className="bouton w-full" type="submit" disabled={chargement}>
        {chargement ? 'Connexion…' : 'Se connecter'}
      </button>
    </form>
  );
}
