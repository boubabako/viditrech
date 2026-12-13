import Link from 'next/link';
import { redirect } from 'next/navigation';
import {
  ChartColumn,
  ClipboardList,
  Layers,
  PackageOpen,
  ScanLine,
  ShieldCheck,
  Shirt,
  ShoppingCart,
  Sparkles,
  Tags,
  TrendingUp,
  UserCog,
  Wallet,
  type LucideIcon
} from 'lucide-react';
import { AnimatedNumber } from '@/components/AnimatedNumber';
import { getAuth } from '@/lib/auth';
import { db } from '@/lib/db';
import { hasPermission, ROLE_LABELS } from '@/lib/permissions';

export const dynamic = 'force-dynamic';

const actions: Array<{
  href: string;
  label: string;
  description: string;
  icon: LucideIcon;
  accent: string;
  permission?: Parameters<typeof hasPermission>[1];
}> = [
  { href: '/equipe/caisse', label: 'Caisse', description: 'Scan ticket, vendre et encaisser', icon: ScanLine, accent: 'from-[#B0125B] to-[#7A0C40]', permission: 'CAISSE_ET_COMMANDES' },
  { href: '/equipe/commandes', label: 'Commandes', description: 'Préparer, remettre, annuler', icon: ClipboardList, accent: 'from-[#0F766E] to-[#0B4F49]', permission: 'CAISSE_ET_COMMANDES' },
  { href: '/equipe/articles', label: 'Articles', description: 'Produits, variantes et stock', icon: Shirt, accent: 'from-[#6D28D9] to-[#4C1D95]', permission: 'ARTICLES_STOCK_ETIQUETTES' },
  { href: '/equipe/etiquettes', label: 'Étiquettes', description: 'Planches QR au format A4', icon: Tags, accent: 'from-[#0F766E] to-[#0B4F49]', permission: 'ARTICLES_STOCK_ETIQUETTES' },
  { href: '/equipe/tableau-de-bord', label: 'Bilan des ventes', description: 'Jour, semaine, mois, année', icon: ChartColumn, accent: 'from-[#B45309] to-[#7C2D12]', permission: 'TABLEAU_BORD_ET_AUDIT' },
  { href: '/equipe/audit', label: 'Audit', description: 'Journal des opérations', icon: ShieldCheck, accent: 'from-[#334155] to-[#0F172A]', permission: 'TABLEAU_BORD_ET_AUDIT' },
  { href: '/equipe/rayons', label: 'Rayons', description: 'Rayons du catalogue', icon: Layers, accent: 'from-[#6D28D9] to-[#4C1D95]', permission: 'ADMINISTRATION' },
  { href: '/equipe/comptes', label: 'Comptes', description: 'Utilisateurs et rôles', icon: UserCog, accent: 'from-[#334155] to-[#0F172A]', permission: 'ADMINISTRATION' }
];

function salutation() {
  const heure = Number(new Date().toLocaleString('fr-FR', { hour: 'numeric', hour12: false, timeZone: 'Africa/Abidjan' }));
  if (heure < 12) return 'Bonjour';
  if (heure < 18) return 'Bon après-midi';
  return 'Bonsoir';
}

export default async function EquipePage() {
  const auth = await getAuth();
  if (!auth) redirect('/equipe/connexion');

  const debutJour = new Date();
  debutJour.setHours(0, 0, 0, 0);

  const [ventesJour, commandesEnAttente, articlesActifs, stockBas] = await Promise.all([
    db.vente.aggregate({
      where: { createdAt: { gte: debutJour }, statut: 'VALIDEE' },
      _sum: { totalFcfa: true },
      _count: true
    }),
    db.commande.count({ where: { statut: { in: ['EN_ATTENTE', 'EN_PREPARATION', 'PREPAREE'] } } }),
    db.article.count({ where: { deletedAt: null } }),
    db.variante.count({ where: { deletedAt: null, quantiteStock: { lte: 2 } } })
  ]);

  const visible = actions.filter((action) => !action.permission || hasPermission(auth.user.role, action.permission));
  const caJour = ventesJour._sum.totalFcfa ?? 0;

  const stats = [
    { libelle: "Chiffre d'affaires du jour", valeur: caJour, suffixe: ' FCFA', icon: Wallet, couleur: 'bg-[#B0125B]', permission: 'TABLEAU_BORD_ET_AUDIT' as const },
    { libelle: 'Ventes du jour', valeur: ventesJour._count, suffixe: '', icon: ShoppingCart, couleur: 'bg-[#1C1030]', permission: 'CAISSE_ET_COMMANDES' as const },
    { libelle: 'Commandes à traiter', valeur: commandesEnAttente, suffixe: '', icon: PackageOpen, couleur: 'bg-[#D97706]', permission: 'CAISSE_ET_COMMANDES' as const },
    { libelle: 'Variantes en stock bas', valeur: stockBas, suffixe: '', icon: TrendingUp, couleur: 'bg-[#0F766E]', permission: 'ARTICLES_STOCK_ETIQUETTES' as const }
  ].filter((stat) => hasPermission(auth.user.role, stat.permission));

  return (
    <main className="mx-auto min-h-screen w-full max-w-6xl px-5 py-6">

      <section className="animate-fade-up relative overflow-hidden rounded-[2.5rem] bg-[#1C1030] px-8 py-12 text-white shadow-2xl">
        <div className="animate-float absolute -right-10 -top-10 h-56 w-56 rounded-full bg-[#B0125B]/40 blur-3xl" />
        <div className="animate-float absolute -bottom-16 left-1/4 h-48 w-48 rounded-full bg-[#FFD23F]/25 blur-3xl" style={{ animationDelay: '1.2s' }} />
        <div className="animate-float absolute right-1/3 top-1/2 h-32 w-32 rounded-full bg-[#FF8A00]/20 blur-2xl" style={{ animationDelay: '2s' }} />

        <div className="relative">
          <p className="inline-flex items-center gap-2 rounded-full bg-[#FFD23F] px-4 py-1.5 text-xs font-black uppercase tracking-[0.25em] text-[#1C1030] shadow-lg">
            <Sparkles size={14} /> {ROLE_LABELS[auth.user.role]}
          </p>
          <h1 className="mt-5 font-[family-name:var(--font-bodoni)] text-4xl leading-tight sm:text-6xl">
            {salutation()} <span className="text-[#FFD23F]">{auth.user.nom}</span>
          </h1>
          <p className="mt-4 max-w-2xl text-white/70">
            Bienvenue dans votre espace VIDITRECH — caisse, stock et boutique en ligne ne font qu'un,
            et chaque opération est tracée dans le journal d'audit.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3 text-xs font-bold text-white/60">
            <span className="rounded-full bg-white/10 px-3 py-1.5">{articlesActifs} articles au catalogue</span>
            <span className="rounded-full bg-white/10 px-3 py-1.5">
              {new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Africa/Abidjan' })}
            </span>
          </div>
        </div>
      </section>

      {stats.length ? (
        <section className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <article key={stat.libelle} className="carte animate-fade-up group relative overflow-hidden p-5" style={{ animationDelay: `${index * 80}ms` }}>
                <div className={`absolute -right-6 -top-6 h-20 w-20 rounded-full opacity-15 transition-transform duration-500 group-hover:scale-150 ${stat.couleur}`} />
                <div className="relative flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#1C1030]/50">{stat.libelle}</p>
                    <p className="mt-3 font-[family-name:var(--font-bodoni)] text-3xl text-[#1C1030]">
                      <AnimatedNumber value={stat.valeur} />{stat.suffixe}
                    </p>
                  </div>
                  <span className={`rounded-2xl p-2.5 text-white shadow-lg ${stat.couleur}`}><Icon size={18} /></span>
                </div>
              </article>
            );
          })}
        </section>
      ) : null}

      <section className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((action, index) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.href}
              href={action.href}
              className="carte carte-hover animate-fade-up group relative overflow-hidden p-6"
              style={{ animationDelay: `${index * 60}ms` }}
            >
              <div className={`absolute -bottom-10 -right-10 h-32 w-32 rounded-full bg-gradient-to-br opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-30 ${action.accent}`} />
              <span className={`relative inline-flex rounded-2xl bg-gradient-to-br p-3 text-white shadow-lg transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110 ${action.accent}`}>
                <Icon size={22} />
              </span>
              <h2 className="relative mt-4 font-[family-name:var(--font-bodoni)] text-2xl text-[#1C1030]">{action.label}</h2>
              <p className="relative mt-1 text-sm text-[#1C1030]/60">{action.description}</p>
            </Link>
          );
        })}
      </section>
    </main>
  );
}
