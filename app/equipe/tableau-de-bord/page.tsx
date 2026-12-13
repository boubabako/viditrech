import Link from 'next/link';
import { redirect } from 'next/navigation';
import {
  Activity,
  CalendarDays,
  ChartColumn,
  Package,
  Palette,
  Ruler,
  Shirt,
  ShoppingBag,
  ShoppingCart,
  Store,
  TrendingUp,
  Wallet
} from 'lucide-react';
import { AccessDenied } from '@/components/AccessDenied';
import { VentesDetaillees } from '@/components/VentesDetaillees';
import { AnneauVentes, BarresVentes, CourbeVentes } from '@/components/Charts';
import { getAuth } from '@/lib/auth';
import { db } from '@/lib/db';
import { hasPermission } from '@/lib/permissions';

export const dynamic = 'force-dynamic';

type Periode = 'jour' | 'semaine' | 'mois' | 'annee';
type ReportRow = { libelle: string; quantite: number; total: number };

const PERIODES: Array<{ valeur: Periode; libelle: string }> = [
  { valeur: 'jour', libelle: 'Jour' },
  { valeur: 'semaine', libelle: 'Semaine' },
  { valeur: 'mois', libelle: 'Mois' },
  { valeur: 'annee', libelle: 'Année' }
];

function debutPeriode(periode: Periode, now = new Date()) {
  const debut = new Date(now);
  debut.setHours(0, 0, 0, 0);

  if (periode === 'semaine') {
    const decalage = (debut.getDay() + 6) % 7;
    debut.setDate(debut.getDate() - decalage);
  } else if (periode === 'mois') {
    debut.setDate(1);
  } else if (periode === 'annee') {
    debut.setMonth(0, 1);
  }

  return debut;
}

function formatFcfa(value: number) {
  return `${value.toLocaleString('fr-FR')} FCFA`;
}

function ajouter(lignes: Map<string, ReportRow>, libelle: string, quantite: number, total: number) {
  const current = lignes.get(libelle) ?? { libelle, quantite: 0, total: 0 };
  current.quantite += quantite;
  current.total += total;
  lignes.set(libelle, current);
}

function lignesTriees(lignes: Map<string, ReportRow>) {
  return [...lignes.values()].sort((a, b) => b.total - a.total || b.quantite - a.quantite || a.libelle.localeCompare(b.libelle));
}

function etiquetteTemps(date: Date, periode: Periode) {
  if (periode === 'jour') return `${String(date.getHours()).padStart(2, '0')}h`;
  if (periode === 'annee') {
    return date.toLocaleDateString('fr-FR', { month: 'short' });
  }
  return date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });
}

function TableReport({ titre, icon, lignes }: { titre: string; icon: React.ReactNode; lignes: ReportRow[] }) {
  const maximum = Math.max(1, ...lignes.map((ligne) => ligne.total));

  return (
    <section className="carte animate-fade-up overflow-hidden">
      <header className="flex items-center justify-between border-b border-[#1C1030]/10 bg-gradient-to-r from-[#1C1030] to-[#3A1B54] px-6 py-5 text-white">
        <h2 className="flex items-center gap-3 font-[family-name:var(--font-bodoni)] text-2xl">
          <span className="rounded-2xl bg-[#FFD23F] p-2 text-[#1C1030]">{icon}</span>
          {titre}
        </h2>
        <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold">{lignes.length} ligne(s)</span>
      </header>
      <div className="divide-y divide-[#1C1030]/10">
        {lignes.length ? lignes.map((ligne, index) => (
          <div key={ligne.libelle} className="grid gap-3 px-6 py-4 md:grid-cols-[1fr_130px_160px] md:items-center">
            <div>
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#B0125B]/10 text-sm font-bold text-[#B0125B]">
                  {index + 1}
                </span>
                <p className="font-bold text-[#1C1030]">{ligne.libelle}</p>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#1C1030]/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#B0125B] via-[#D9468C] to-[#FFD23F]"
                  style={{ width: `${Math.max(6, (ligne.total / maximum) * 100)}%` }}
                />
              </div>
            </div>
            <p className="font-bold text-[#1C1030]/65">{ligne.quantite} pièce(s)</p>
            <p className="font-[family-name:var(--font-bodoni)] text-xl text-[#B0125B]">{formatFcfa(ligne.total)}</p>
          </div>
        )) : <p className="px-6 py-8 text-center text-[#1C1030]/55">Aucune vente validée sur cette période.</p>}
      </div>
    </section>
  );
}

function CarteStat({ libelle, valeur, detail, icon, couleur }: { libelle: string; valeur: string; detail: string; icon: React.ReactNode; couleur: string }) {
  return (
    <article className="carte animate-fade-up group relative overflow-hidden p-6">
      <div className={`absolute -right-8 -top-8 h-28 w-28 rounded-full opacity-15 transition-transform duration-500 group-hover:scale-125 ${couleur}`} />
      <div className="relative flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#1C1030]/50">{libelle}</p>
          <p className="mt-4 font-[family-name:var(--font-bodoni)] text-4xl text-[#1C1030]">{valeur}</p>
          <p className="mt-2 text-sm text-[#1C1030]/60">{detail}</p>
        </div>
        <span className={`rounded-3xl p-3 text-white shadow-lg ${couleur}`}>{icon}</span>
      </div>
    </article>
  );
}

export default async function TableauDeBordPage({
  searchParams
}: {
  searchParams: Promise<{ periode?: string }>;
}) {
  const auth = await getAuth();
  if (!auth) redirect('/equipe/connexion');

  if (!hasPermission(auth.user.role, 'TABLEAU_BORD_ET_AUDIT')) {
    return (
      <main className="mx-auto min-h-screen w-full max-w-6xl px-5 py-6">
        <AccessDenied />
      </main>
    );
  }

  const params = await searchParams;
  const periode: Periode = PERIODES.some((item) => item.valeur === params.periode)
    ? params.periode as Periode
    : 'jour';
  const debut = debutPeriode(periode);
  const maintenant = new Date();

  const [comptes, commandesEnAttente, ventes] = await Promise.all([
    db.user.count({ where: { deletedAt: null } }),
    db.commande.count({ where: { statut: { in: ['EN_ATTENTE', 'EN_PREPARATION', 'PREPAREE'] } } }),
    db.vente.findMany({
      where: { createdAt: { gte: debut, lte: maintenant }, statut: 'VALIDEE' },
      include: {
        caissiere: { select: { nom: true } },
        commande: { select: { numero: true } },
        lignes: {
          include: {
            variante: {
              include: {
                articleCouleur: { include: { article: { include: { rayon: true } } } }
              }
            }
          }
        }
      },
      orderBy: { createdAt: 'asc' }
    })
  ]);

  const total = ventes.reduce((sum, vente) => sum + vente.totalFcfa, 0);
  const quantite = ventes.reduce(
    (sum, vente) => sum + vente.lignes.reduce((lineSum, ligne) => lineSum + ligne.quantite, 0),
    0
  );

  const parArticle = new Map<string, ReportRow>();
  const parRayon = new Map<string, ReportRow>();
  const parTaille = new Map<string, ReportRow>();
  const parCouleur = new Map<string, ReportRow>();
  const parTemps = new Map<string, ReportRow>();

  for (const vente of ventes) {
    ajouter(parTemps, etiquetteTemps(vente.createdAt, periode), 1, vente.totalFcfa);
    for (const ligne of vente.lignes) {
      const totalLigne = ligne.quantite * ligne.prixUnitaire;
      ajouter(parArticle, ligne.nomArticle, ligne.quantite, totalLigne);
      ajouter(parRayon, ligne.variante.articleCouleur.article.rayon.nom, ligne.quantite, totalLigne);
      ajouter(parTaille, `Taille ${ligne.taille}`, ligne.quantite, totalLigne);
      ajouter(parCouleur, ligne.couleur, ligne.quantite, totalLigne);
    }
  }

  const articles = lignesTriees(parArticle);
  const rayons = lignesTriees(parRayon);
  const tailles = lignesTriees(parTaille);
  const couleurs = lignesTriees(parCouleur);
  const temps = [...parTemps.values()];

  return (
    <main className="mx-auto min-h-screen w-full max-w-7xl px-5 py-6">

      <section className="mb-8 overflow-hidden rounded-[2rem] bg-[#1C1030] p-8 text-white shadow-2xl">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-[0.25em] text-[#FFD23F]">
              <Activity size={18} /> Pilotage réservé au patron
            </p>
            <h1 className="mt-3 font-[family-name:var(--font-bodoni)] text-5xl md:text-6xl">
              Bilan des ventes
            </h1>
            <p className="mt-4 max-w-2xl text-white/70">
              Analyse par période, article, rayon, taille et couleur. La caissière n’a pas accès à cette vue.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            {PERIODES.map((item) => (
              <Link
                key={item.valeur}
                href={`/equipe/tableau-de-bord?periode=${item.valeur}`}
                className={`inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-bold transition ${
                  item.valeur === periode
                    ? 'bg-[#FFD23F] text-[#1C1030] shadow-lg shadow-[#FFD23F]/20'
                    : 'bg-white/10 text-white hover:bg-white/20'
                }`}
              >
                <CalendarDays size={16} /> {item.libelle}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        <CarteStat
          libelle="Chiffre d’affaires"
          valeur={formatFcfa(total)}
          detail={`Depuis le ${debut.toLocaleDateString('fr-FR')}`}
          icon={<Wallet size={24} />}
          couleur="bg-[#B0125B]"
        />
        <CarteStat
          libelle="Ventes validées"
          valeur={String(ventes.length)}
          detail={`${formatFcfa(ventes.length ? Math.round(total / ventes.length) : 0)} par vente`}
          icon={<ShoppingCart size={24} />}
          couleur="bg-[#1C1030]"
        />
        <CarteStat
          libelle="Pièces vendues"
          valeur={String(quantite)}
          detail="Quantité totale sur la période"
          icon={<ShoppingBag size={24} />}
          couleur="bg-[#D97706]"
        />
        <CarteStat
          libelle="Commandes à traiter"
          valeur={String(commandesEnAttente)}
          detail={`${comptes} compte(s) équipe actif(s)`}
          icon={<Package size={24} />}
          couleur="bg-[#0F766E]"
        />
      </section>

      <section className="mt-6 grid gap-6 xl:grid-cols-2">
        <section className="carte animate-fade-up p-6 xl:col-span-2">
          <h2 className="mb-5 flex items-center gap-3 font-[family-name:var(--font-bodoni)] text-2xl text-[#1C1030]">
            <span className="rounded-2xl bg-[#B0125B] p-2 text-white"><ChartColumn size={20} /></span>
            Courbe des ventes
          </h2>
          <CourbeVentes points={temps.map((item) => ({ libelle: item.libelle, valeur: item.total }))} />
        </section>
        <section className="carte animate-fade-up p-6">
          <h2 className="mb-5 flex items-center gap-3 font-[family-name:var(--font-bodoni)] text-2xl text-[#1C1030]">
            <span className="rounded-2xl bg-[#1C1030] p-2 text-[#FFD23F]"><Palette size={20} /></span>
            Répartition par rayon (circulaire)
          </h2>
          <AnneauVentes segments={rayons.map((item) => ({ libelle: item.libelle, valeur: item.total }))} />
        </section>
        <section className="carte animate-fade-up p-6">
          <h2 className="mb-5 flex items-center gap-3 font-[family-name:var(--font-bodoni)] text-2xl text-[#1C1030]">
            <span className="rounded-2xl bg-[#FFD23F] p-2 text-[#1C1030]"><TrendingUp size={20} /></span>
            Top articles (barres)
          </h2>
          <BarresVentes segments={articles.map((item) => ({ libelle: item.libelle, valeur: item.total }))} />
        </section>
      </section>

      <section className="mt-6 grid gap-6 xl:grid-cols-2">
        <TableReport titre="Ventes par article" icon={<Shirt size={20} />} lignes={articles} />
        <TableReport titre="Ventes par rayon" icon={<Store size={20} />} lignes={rayons} />
        <TableReport titre="Ventes par taille" icon={<Ruler size={20} />} lignes={tailles} />
        <TableReport titre="Ventes par couleur" icon={<Palette size={20} />} lignes={couleurs} />
      </section>

      <div className="mt-6">
        <VentesDetaillees
          ventes={[...ventes].reverse().map((vente) => ({
            id: vente.id,
            numero: vente.numero,
            createdAt: vente.createdAt.toISOString(),
            totalFcfa: vente.totalFcfa,
            caissiere: vente.caissiere.nom,
            commandeNumero: vente.commande?.numero ?? null,
            lignes: vente.lignes.map((ligne) => ({
              id: ligne.id,
              nomArticle: ligne.nomArticle,
              couleur: ligne.couleur,
              taille: ligne.taille,
              quantite: ligne.quantite,
              prixUnitaire: ligne.prixUnitaire
            }))
          }))}
        />
      </div>

      <section className="mt-6 rounded-[2rem] border border-[#FFD23F]/60 bg-[#FFD23F]/20 p-6 text-[#1C1030]">
        <p className="flex items-center gap-3 font-bold">
          <TrendingUp className="text-[#B0125B]" size={22} />
          Lecture rapide
        </p>
        <p className="mt-3 text-sm leading-7 text-[#1C1030]/75">
          {articles[0]
            ? `${articles[0].libelle} domine la période avec ${formatFcfa(articles[0].total)} et ${articles[0].quantite} pièce(s).`
            : 'Aucun article vendu sur la période sélectionnée.'}
          {rayons[0] ? ` Le rayon le plus performant est ${rayons[0].libelle}.` : ''}
        </p>
      </section>
    </main>
  );
}
