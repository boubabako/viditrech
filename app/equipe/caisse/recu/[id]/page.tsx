import { notFound, redirect } from 'next/navigation';
import { AccessDenied } from '@/components/AccessDenied';
import { PrintButton } from '@/components/PrintButton';
import { LogoMark } from '@/components/Logo';
import { getAuth } from '@/lib/auth';
import { db } from '@/lib/db';
import { hasPermission } from '@/lib/permissions';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ id: string }> };

const exact = { WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' } as const;

export default async function RecuPage({ params }: Props) {
  const auth = await getAuth();
  if (!auth) redirect('/equipe/connexion');

  if (!hasPermission(auth.user.role, 'CAISSE_ET_COMMANDES')) {
    return (
      <main className="mx-auto min-h-screen w-full max-w-5xl px-5 py-6">
        <AccessDenied />
      </main>
    );
  }

  const { id } = await params;
  const vente = await db.vente.findUnique({
    where: { id },
    include: {
      lignes: true,
      commande: true,
      caissiere: { select: { nom: true, email: true } }
    }
  });
  if (!vente) notFound();

  const dateRecu = vente.createdAt.toLocaleString('fr-FR', { timeZone: 'Africa/Abidjan' });

  return (
    <main className="mx-auto min-h-screen w-full max-w-5xl px-5 py-6">
      <section className="document-officiel mx-auto max-w-3xl overflow-hidden border border-[#1C1030]/20 bg-white shadow-xl" style={exact}>
        <div className="bg-[#B0125B] px-8 py-7 text-center text-white" style={exact}>
          <div className="mb-3 flex justify-center"><LogoMark size={46} /></div>
          <p className="font-[family-name:var(--font-bodoni)] text-3xl font-bold italic tracking-wide">VIDITRECH</p>
          <p className="mt-2 text-xs font-extrabold uppercase tracking-[0.4em] text-[#FFD23F]" style={exact}>✦ Reçu de vente ✦</p>
        </div>

        <div className="px-8 py-6 text-center">
          <h1 className="font-[family-name:var(--font-bodoni)] text-3xl text-[#1C1030]">N° {vente.numero}</h1>
          <p className="mt-1 text-sm text-[#635975]">{dateRecu} · {vente.caissiere.nom}</p>
          {vente.commande ? (
            <p className="mt-2 inline-block rounded-full bg-[#F6F2F8] px-4 py-1.5 text-sm font-bold text-[#B0125B]">
              Commande {vente.commande.numero} · {vente.commande.clientNom}
            </p>
          ) : (
            <p className="mt-2 inline-block rounded-full bg-[#F6F2F8] px-4 py-1.5 text-sm font-bold text-[#1C1030]">Vente directe en boutique</p>
          )}
        </div>

        <div className="px-8">
          <p className="border-y-2 border-[#B0125B] py-2 text-center text-xs font-extrabold uppercase tracking-[0.3em] text-[#B0125B]">— Articles —</p>
          <table className="tableau">
            <thead>
              <tr><th>Article</th><th>Qté</th><th>Prix</th><th className="text-right">Total</th></tr>
            </thead>
            <tbody>
              {vente.lignes.map((ligne) => (
                <tr key={ligne.id}>
                  <td><span className="font-semibold">{ligne.nomArticle}</span> <span className="text-[#635975]">· {ligne.couleur} · {ligne.taille}</span></td>
                  <td>{ligne.quantite}</td>
                  <td>{ligne.prixUnitaire.toLocaleString('fr-FR')} FCFA</td>
                  <td className="text-right font-bold">{(ligne.prixUnitaire * ligne.quantite).toLocaleString('fr-FR')} FCFA</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mx-8 mt-6 flex justify-center">
          <div className="bg-[#FFD23F] px-10 py-4 text-center" style={exact}>
            <p className="text-xs font-extrabold uppercase tracking-[0.25em] text-[#1C1030]/70">Total payé en espèces</p>
            <p className="font-[family-name:var(--font-bodoni)] text-3xl font-black text-[#1C1030]">{vente.totalFcfa.toLocaleString('fr-FR')} FCFA</p>
          </div>
        </div>

        <div className="mt-8 bg-[#1C1030] px-8 py-4 text-center text-sm text-white" style={exact}>
          Merci de votre visite chez VIDITRECH ✦ Portez-le, brillez ✦
        </div>

        <div className="no-print px-8 py-6 text-center">
          <PrintButton />
        </div>
      </section>
    </main>
  );
}
