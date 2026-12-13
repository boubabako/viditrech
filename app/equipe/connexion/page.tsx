import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { LoginForm } from '@/components/LoginForm';
import { LogoMark } from '@/components/Logo';
import { getAuth } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function ConnexionPage() {
  const auth = await getAuth();
  if (auth) redirect('/equipe');

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-white via-[#F6F2F8] to-[#E6DFEA] px-5 py-10">
      <div className="w-full max-w-md">
        <Link href="/" className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-[#1C1030]/60 transition hover:text-[#B0125B]">
          <ArrowLeft size={16} /> Retour au site
        </Link>
        <section className="carte animate-fade-up p-8">
          <div className="mb-6 flex items-center gap-3">
            <LogoMark size={48} />
            <div>
              <p className="font-[family-name:var(--font-bodoni)] text-2xl font-bold text-[#1C1030]">VIDITRECH</p>
              <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#B0125B]">Espace équipe</p>
            </div>
          </div>
          <h1 className="font-[family-name:var(--font-bodoni)] text-4xl text-[#1C1030]">
            Connexion sécurisée
          </h1>
          <p className="mb-8 mt-3 text-sm text-[#1C1030]/65">
            Les sessions sont gérées côté serveur et les tentatives sont limitées.
          </p>
          <LoginForm />
        </section>
      </div>
    </main>
  );
}
