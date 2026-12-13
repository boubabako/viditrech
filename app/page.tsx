import { ArrowRight, BadgePercent, Crown, Flame, Package, QrCode, ScanLine, Shirt, ShoppingBag, Sparkles, Store, Truck } from 'lucide-react';
import Link from 'next/link';
import { AnimatedNumber } from '@/components/AnimatedNumber';
import { ArticleCard } from '@/components/ArticleCard';
import { CatalogueSection } from '@/components/CatalogueSection';
import { HeroDecor } from '@/components/HeroDecor';
import { PublicNav } from '@/components/PublicNav';
import { VoeuEvenement } from '@/components/VoeuEvenement';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

const articleInclude = {
  rayon: true,
  couleurs: {
    where: { deletedAt: null },
    orderBy: { ordre: 'asc' as const },
    include: { variantes: { where: { deletedAt: null }, orderBy: { taille: 'asc' as const } } }
  }
};

async function catalogue() {
  try {
    return await Promise.all([
      db.rayon.findMany({ where: { deletedAt: null, actif: true }, orderBy: [{ ordre: 'asc' }, { nom: 'asc' }] }),
      db.article.findMany({
        where: { deletedAt: null, rayon: { actif: true, deletedAt: null } },
        include: articleInclude,
        orderBy: { createdAt: 'desc' }
      }),
      db.contenuSite.findMany()
    ]);
  } catch {
    return [[], [], []];
  }
}

async function meilleuresVentes(ids: string[]) {
  if (!ids.length) return [];
  try {
    const lignes = await db.ligneVente.groupBy({
      by: ['varianteId'],
      _sum: { quantite: true },
      orderBy: { _sum: { quantite: 'desc' } },
      take: 20
    });
    if (!lignes.length) return [];

    const ventiles = new Set(lignes.map((ligne) => ligne.varianteId));
    const articles = await db.article.findMany({
      where: { id: { in: ids }, couleurs: { some: { variantes: { some: { id: { in: [...ventiles] } } } } } },
      include: {
        ...articleInclude,
        couleurs: {
          ...articleInclude.couleurs,
          include: {
            variantes: { where: { id: { in: [...ventiles] }, deletedAt: null }, orderBy: { taille: 'asc' as const } }
          }
        }
      }
    });

    const score = new Map<string, number>();
    for (const article of articles) {
      const total = article.couleurs.reduce(
        (sum, couleur) =>
          sum +
          couleur.variantes.reduce((vSum, variante) => {
            const ligne = lignes.find((item) => item.varianteId === variante.id);
            return vSum + (ligne?._sum.quantite ?? 0);
          }, 0),
        0
      );
      score.set(article.id, total);
    }

    return articles.sort((a, b) => (score.get(b.id) ?? 0) - (score.get(a.id) ?? 0)).slice(0, 3);
  } catch {
    return [];
  }
}

const ETAPES = [
  { titre: 'Parcourez', texte: 'Rayons, couleurs et tailles : le catalogue affiche le stock réel de la boutique.' },
  { titre: 'Commandez', texte: 'Ajoutez au panier et validez votre commande — les articles sont réservés pour vous.' },
  { titre: 'Recevez le ticket', texte: 'Un ticket avec QR code est généré : c’est votre clé à la caisse.' },
  { titre: 'Retirez ou livrez', texte: 'Présentez le QR en boutique, ou faites-vous livrer à domicile.' }
];

export default async function Accueil() {
  const [rayons, articles, contenus] = await catalogue();
  const contenu = Object.fromEntries(contenus.map((item) => [item.cle, String(item.valeur ?? '')]));
  const nouveautes = articles.slice(0, 3);
  const promos = articles.filter((article) => (article.remisePct ?? 0) > 0);
  const bestSellers = await meilleuresVentes(articles.map((article) => article.id));
  const titre = contenu['accueil.titre'] ?? 'Votre style, en ligne et en boutique.';
  const mots = titre.split(' ');
  const nombreCouleurs = articles.reduce((sum, article) => sum + article.couleurs.length, 0);
  const nombreDisponibles = articles.filter((article) =>
    article.couleurs.some((couleur) => couleur.variantes.some((variante) => variante.quantiteStock - variante.quantiteReservee > 0))
  ).length;

  return (
    <main className="min-h-screen">
      <PublicNav />

      <section className="relative overflow-hidden pb-16 pt-14 sm:pt-20">
        <HeroDecor />
        <div className="relative mx-auto w-full max-w-5xl px-5 text-center">
          <span className="eyebrow animate-pop">
            <span className="h-2 w-2 animate-ping rounded-full bg-[#B0125B]" />
            Nouvelle collection · Côte d’Ivoire
          </span>
          <VoeuEvenement />
          <h1 className="mt-3 font-[family-name:var(--font-bodoni)] text-4xl leading-[1.05] text-[#1C1030] sm:text-7xl">
            {mots.map((mot, index) => (
              <span key={index} className="animate-pop inline-block" style={{ animationDelay: `${0.15 + index * 0.1}s` }}>
                <span className={index === mots.length - 1 ? 'text-gradient' : ''}>{mot}</span>&nbsp;
              </span>
            ))}
          </h1>
          <p className="animate-pop mx-auto mt-6 max-w-2xl text-lg text-[#635975]" style={{ animationDelay: '0.5s' }}>
            {contenu['accueil.sous_titre'] ?? 'Commandez vos vêtements, chaussures et accessoires. Le stock est partagé avec la caisse physique pour éviter toute double vente.'}
          </p>
          <div className="animate-pop mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row" style={{ animationDelay: '0.65s' }}>
            <Link href="#catalogue" className="bouton animate-glow px-8 py-4 text-base">
              <ShoppingBag size={18} /> Découvrir le catalogue <ArrowRight size={16} />
            </Link>
            <Link href="/panier" className="bouton bouton-clair px-8 py-4 text-base">
              <ScanLine size={18} /> Suivre une commande
            </Link>
          </div>

          <div className="animate-pop mt-10 grid gap-4 sm:grid-cols-2" style={{ animationDelay: '0.75s' }}>
            <div className="group relative overflow-hidden rounded-3xl border-2 border-[#B0125B]/30 bg-white p-5 text-left shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[#B0125B]">
              <div className="absolute -right-6 -top-6 h-20 w-20 rounded-full bg-[#B0125B]/10 transition duration-500 group-hover:scale-150" />
              <p className="relative flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#B0125B]">
                <Store size={15} /> Retrait en boutique
              </p>
              <p className="relative mt-2 font-[family-name:var(--font-bodoni)] text-xl font-extrabold text-[#1C1030]">
                Présentez votre ticket QR
              </p>
              <p className="relative mt-1 text-xs font-semibold text-[#635975]">Payez à la caisse et repartez avec vos articles.</p>
            </div>
            <div className="group relative overflow-hidden rounded-3xl border-2 border-[#FFD23F] bg-white p-5 text-left shadow-sm transition duration-300 hover:-translate-y-1">
              <div className="absolute -right-6 -top-6 h-20 w-20 rounded-full bg-[#FFD23F]/30 transition duration-500 group-hover:scale-150" />
              <p className="relative flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#1C1030]">
                <Truck size={15} /> Livraison à domicile
              </p>
              <p className="relative mt-2 font-[family-name:var(--font-bodoni)] text-xl font-extrabold text-[#1C1030]">
                Partout en Côte d’Ivoire
              </p>
              <p className="relative mt-1 text-xs font-semibold text-[#635975]">Indiquez votre adresse lors de la commande.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-5">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {[
            { valeur: articles.length, libelle: 'Articles en boutique', couleur: 'text-[#B0125B]' },
            { valeur: rayons.length, libelle: 'Rayons', couleur: 'text-[#1C1030]' },
            { valeur: nombreCouleurs, libelle: 'Couleurs au choix', couleur: 'text-[#4A1158]' },
            { valeur: nombreDisponibles, libelle: 'Articles disponibles', couleur: 'text-[#18803A]' }
          ].map((stat) => (
            <div key={stat.libelle} className="carte animate-pop p-5 text-center">
              <p className={`font-[family-name:var(--font-bodoni)] text-3xl font-extrabold sm:text-4xl ${stat.couleur}`}>
                <AnimatedNumber value={stat.valeur} />
              </p>
              <p className="mt-1 text-xs font-bold uppercase tracking-widest text-[#635975]">{stat.libelle}</p>
            </div>
          ))}
        </div>
      </section>

      {bestSellers.length ? (
        <section className="mx-auto w-full max-w-7xl scroll-mt-24 px-5 pb-4 pt-14" id="meilleures-ventes">
          <div className="mb-8 flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="eyebrow"><Flame size={13} /> Les favorites</span>
              <h2 className="mt-4 font-[family-name:var(--font-bodoni)] text-3xl text-[#1C1030] sm:text-5xl">Les plus <span className="text-gradient">achetés</span></h2>
            </div>
            <p className="max-w-md text-[#635975]">Les articles que nos clientes s’arrachent — réservez les vôtres avant la rupture.</p>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
            {bestSellers.map((article, index) => (<ArticleCard key={article.id} article={article} className={index === bestSellers.length - 1 && bestSellers.length % 2 === 1 ? 'max-lg:col-span-2' : ''} />))}
          </div>
        </section>
      ) : null}

      {nouveautes.length ? (
        <section className="mx-auto w-full max-w-7xl scroll-mt-24 px-5 pb-4 pt-12" id="nouveautes">
          <div className="mb-8 flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="eyebrow"><Crown size={13} /> Fraîchement arrivés</span>
              <h2 className="mt-4 font-[family-name:var(--font-bodoni)] text-3xl text-[#1C1030] sm:text-5xl">Nouveautés de la <span className="text-gradient">boutique</span></h2>
            </div>
            <p className="max-w-md text-[#635975]">Les dernières pièces ajoutées au catalogue cette semaine.</p>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
            {nouveautes.map((article, index) => (<ArticleCard key={article.id} article={article} className={index === nouveautes.length - 1 && nouveautes.length % 2 === 1 ? 'max-lg:col-span-2' : ''} />))}
          </div>
        </section>
      ) : null}

      {promos.length ? (
        <section className="mx-auto w-full max-w-7xl scroll-mt-24 px-5 pb-4 pt-12" id="promo">
          <div className="mb-8 flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="eyebrow"><BadgePercent size={13} /> Bons plans</span>
              <h2 className="mt-4 font-[family-name:var(--font-bodoni)] text-3xl text-[#1C1030] sm:text-5xl">Promos en <span className="text-gradient">ce moment</span></h2>
            </div>
            <p className="max-w-md text-[#635975]">Tous les articles remisés de la boutique — profitez-en avant la fin du stock.</p>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
            {promos.map((article, index) => (<ArticleCard key={article.id} article={article} className={index === promos.length - 1 && promos.length % 2 === 1 ? 'max-lg:col-span-2' : ''} />))}
          </div>
        </section>
      ) : null}

      <section className="relative overflow-hidden bg-[#F6F2F8] py-20">
        <div className="mx-auto w-full max-w-7xl px-5">
          <div className="mx-auto max-w-2xl text-center">
            <span className="eyebrow bg-white">Le parcours</span>
            <h2 className="mt-4 font-[family-name:var(--font-bodoni)] text-3xl text-[#1C1030] sm:text-5xl">Du panier <span className="text-gradient">à la caisse</span></h2>
          </div>
          <ol className="relative mt-16 grid gap-6 md:grid-cols-4">
            <div className="absolute left-0 right-0 top-8 hidden h-1 rounded-full bg-gradient-to-r from-[#B0125B] via-[#FFD23F] to-[#4A1158] md:block" />
            {ETAPES.map((etape, index) => (
              <li key={etape.titre} className="animate-pop relative rounded-3xl bg-white p-6 shadow-sm" style={{ animationDelay: `${index * 0.12}s` }}>
                <span className="relative -mt-12 mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-[#1C1030] font-[family-name:var(--font-bodoni)] text-xl font-extrabold text-[#FFD23F] shadow-lg ring-8 ring-[#F6F2F8]">
                  {index + 1}
                </span>
                <h3 className="font-[family-name:var(--font-bodoni)] text-lg font-extrabold text-[#1C1030]">{etape.titre}</h3>
                <p className="mt-2 text-sm text-[#635975]">{etape.texte}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="catalogue" className="mx-auto w-full max-w-7xl scroll-mt-24 px-5 pb-16 pt-14">
        <div className="mb-8 flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="eyebrow"><Package size={13} /> Tout le catalogue</span>
            <h2 className="mt-4 font-[family-name:var(--font-bodoni)] text-3xl text-[#1C1030] sm:text-5xl">Catalogue <span className="text-gradient">complet</span></h2>
          </div>
          <p className="max-w-md text-[#635975]">{articles.length} articles · filtrez par rayon ci-dessous.</p>
        </div>
        {articles.length ? (
          <CatalogueSection rayons={rayons} articles={articles} />
        ) : (
          <section className="carte p-10 text-center text-[#635975]">
            Le catalogue sera affiché dès que la base PostgreSQL sera démarrée et alimentée.
          </section>
        )}
      </section>

      <footer className="bg-[#1C1030] px-5 py-10 text-white">
        <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-[family-name:var(--font-bodoni)] text-2xl font-bold">VIDITRECH</p>
            <p className="mt-1 text-sm text-white/60">Votre style, en ligne et en boutique.</p>
          </div>
          <div className="flex items-center gap-4 text-sm text-white/70">
            <span className="inline-flex items-center gap-2"><Shirt size={15} /> {articles.length} articles</span>
            <span className="inline-flex items-center gap-2"><QrCode size={15} /> Tickets QR</span>
            <Link href="/equipe/connexion" className="rounded-full bg-white/10 px-4 py-2 font-semibold transition hover:bg-[#B0125B]">
              Accès équipe
            </Link>
          </div>
        </div>
        <p className="mx-auto mt-8 w-full max-w-7xl border-t border-white/10 pt-5 text-xs text-white/40">
          © VIDITRECH — Boutique en ligne et caisse · Côte d’Ivoire
        </p>
      </footer>
    </main>
  );
}
