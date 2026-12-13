import { PrismaClient } from '@prisma/client';
import { hashPassword, randomToken } from '../lib/password';
import { slugify } from '../lib/slug';

const prisma = new PrismaClient();

const image = (nom: string) => `/images/catalogue/${nom}.jpg`;

const IMAGES = {
  boutique: image('boutique'),
  mode: image('mode'),
  robe: image('robe'),
  chemise: image('chemise'),
  tshirt: image('tshirt'),
  polo: image('polo'),
  jean: image('jean'),
  chaussure: image('chaussure'),
  basket: image('basket'),
  sac: image('sac'),
  sacDos: image('sacdos')
};

const RAYONS = [
  { slug: 'robes', nom: 'Robes', ordre: 1 },
  { slug: 'chemises', nom: 'Chemises', ordre: 2 },
  { slug: 'pantalons', nom: 'Pantalons', ordre: 3 },
  { slug: 'tee-shirts', nom: 'Tee-shirts', ordre: 4 },
  { slug: 'polos', nom: 'Polos', ordre: 5 },
  { slug: 'chaussures', nom: 'Chaussures', ordre: 6 },
  { slug: 'sacs', nom: 'Sacs', ordre: 7 }
];

type CouleurSeed = {
  nomCouleur: string;
  codeCouleur: string;
  imageUrl: string;
  ordre?: number;
  tailles: Array<[string, number]>;
};

type ArticleSeed = {
  slug: string;
  rayon: string;
  nom: string;
  description: string;
  prixVente: number;
  remisePct?: number;
  couleurs: CouleurSeed[];
};

const TAILLES_HABIT: Array<[string, number]> = [
  ['S', 4],
  ['M', 8],
  ['L', 7],
  ['XL', 4]
];

const TAILLES_POINTURES: Array<[string, number]> = [
  ['38', 3],
  ['39', 4],
  ['40', 5],
  ['41', 5],
  ['42', 4],
  ['43', 3],
  ['44', 2]
];

const ARTICLES: ArticleSeed[] = [
  {
    slug: 'robe-wax-eclat-fuchsia',
    rayon: 'robes',
    nom: 'Robe wax Ã©clat fuchsia',
    description: 'Robe midi en wax premium, coupe Ã©vasÃ©e et finitions soignÃ©es.',
    prixVente: 25000,
    couleurs: [
      { nomCouleur: 'Fuchsia', codeCouleur: '#B0125B', imageUrl: IMAGES.robe, tailles: TAILLES_HABIT },
      { nomCouleur: 'Prune', codeCouleur: '#1C1030', imageUrl: IMAGES.mode, ordre: 1, tailles: [['S', 3], ['M', 5], ['L', 4], ['XL', 2]] }
    ]
  },
  {
    slug: 'robe-soiree-prune',
    rayon: 'robes',
    nom: 'Robe soirÃ©e prune',
    description: 'Robe de soirÃ©e fluide avec tombÃ© Ã©lÃ©gant et doublure confortable.',
    prixVente: 32000,
    couleurs: [
      { nomCouleur: 'Prune', codeCouleur: '#1C1030', imageUrl: IMAGES.mode, tailles: [['S', 3], ['M', 6], ['L', 4]] },
      { nomCouleur: 'DorÃ©', codeCouleur: '#D4AF37', imageUrl: IMAGES.boutique, ordre: 1, tailles: [['S', 2], ['M', 3], ['L', 2]] }
    ]
  },
  {
    slug: 'chemise-oxford-blanche',
    rayon: 'chemises',
    nom: 'Chemise Oxford blanche',
    description: 'Chemise Oxford en coton, col boutonnÃ© et coupe rÃ©guliÃ¨re.',
    prixVente: 18000,
    couleurs: [
      { nomCouleur: 'Blanc', codeCouleur: '#F8FAFC', imageUrl: IMAGES.chemise, tailles: TAILLES_HABIT },
      { nomCouleur: 'Bleu ciel', codeCouleur: '#8EC5FF', imageUrl: IMAGES.chemise, ordre: 1, tailles: [['S', 3], ['M', 6], ['L', 5], ['XL', 3]] }
    ]
  },
  {
    slug: 'chemise-lin-beige',
    rayon: 'chemises',
    nom: 'Chemise lin beige',
    description: 'Chemise lÃ©gÃ¨re en lin mÃ©langÃ©, idÃ©ale pour les journÃ©es chaudes.',
    prixVente: 20000,
    couleurs: [
      { nomCouleur: 'Beige', codeCouleur: '#D6B98C', imageUrl: IMAGES.chemise, tailles: [['S', 4], ['M', 5], ['L', 4], ['XL', 2]] }
    ]
  },
  {
    slug: 'pantalon-tailleur-prune',
    rayon: 'pantalons',
    nom: 'Pantalon tailleur prune',
    description: 'Pantalon habillÃ© Ã  pinces, taille mi-haute et coupe droite.',
    prixVente: 22000,
    couleurs: [
      { nomCouleur: 'Prune', codeCouleur: '#1C1030', imageUrl: IMAGES.boutique, tailles: [['38', 3], ['40', 5], ['42', 5], ['44', 4], ['46', 2]] }
    ]
  },
  {
    slug: 'jean-slim-indigo',
    rayon: 'pantalons',
    nom: 'Jean slim indigo',
    description: 'Jean stretch confortable, dÃ©lavage indigo et coupe slim.',
    prixVente: 17000,
    remisePct: 15,
    couleurs: [
      { nomCouleur: 'Indigo', codeCouleur: '#263B73', imageUrl: IMAGES.jean, tailles: [['28', 3], ['30', 5], ['32', 6], ['34', 5], ['36', 3]] }
    ]
  },
  {
    slug: 'tee-shirt-premium-blanc',
    rayon: 'tee-shirts',
    nom: 'Tee-shirt premium blanc',
    description: 'Tee-shirt coton lourd, col rond et coupe unisexe.',
    prixVente: 8000,
    couleurs: [
      { nomCouleur: 'Blanc', codeCouleur: '#FFFFFF', imageUrl: IMAGES.tshirt, tailles: TAILLES_HABIT },
      { nomCouleur: 'Noir', codeCouleur: '#111827', imageUrl: IMAGES.tshirt, ordre: 1, tailles: TAILLES_HABIT }
    ]
  },
  {
    slug: 'tee-shirt-imprime-fuchsia',
    rayon: 'tee-shirts',
    nom: 'Tee-shirt imprimÃ© fuchsia',
    description: 'Tee-shirt Ã  motif graphique avec impression fuchsia.',
    prixVente: 9000,
    remisePct: 20,
    couleurs: [
      { nomCouleur: 'Fuchsia', codeCouleur: '#B0125B', imageUrl: IMAGES.tshirt, tailles: [['S', 5], ['M', 7], ['L', 6], ['XL', 3]] }
    ]
  },
  {
    slug: 'polo-pique-jaune',
    rayon: 'polos',
    nom: 'Polo piquÃ© jaune',
    description: 'Polo en maille piquÃ©e, col cÃ´telÃ© et coupe droite.',
    prixVente: 12000,
    couleurs: [
      { nomCouleur: 'Jaune', codeCouleur: '#FFD23F', imageUrl: IMAGES.polo, tailles: TAILLES_HABIT },
      { nomCouleur: 'Marine', codeCouleur: '#172554', imageUrl: IMAGES.polo, ordre: 1, tailles: TAILLES_HABIT }
    ]
  },
  {
    slug: 'polo-marine-premium',
    rayon: 'polos',
    nom: 'Polo marine premium',
    description: 'Polo premium Ã  maille fine et boutons nacrÃ©s.',
    prixVente: 13500,
    couleurs: [
      { nomCouleur: 'Marine', codeCouleur: '#172554', imageUrl: IMAGES.polo, tailles: [['S', 3], ['M', 5], ['L', 5], ['XL', 3]] }
    ]
  },
  {
    slug: 'baskets-urbaines-blanches',
    rayon: 'chaussures',
    nom: 'Baskets urbaines blanches',
    description: 'Baskets basses en cuir, semelle confortable et style urbain.',
    prixVente: 35000,
    couleurs: [
      { nomCouleur: 'Blanc', codeCouleur: '#F8FAFC', imageUrl: IMAGES.basket, tailles: TAILLES_POINTURES },
      { nomCouleur: 'Rouge', codeCouleur: '#DC2626', imageUrl: IMAGES.chaussure, ordre: 1, tailles: TAILLES_POINTURES }
    ]
  },
  {
    slug: 'derbies-cuir-noir',
    rayon: 'chaussures',
    nom: 'Derbies cuir noir',
    description: 'Derbies habillÃ©es en cuir lisse avec semelle cousue.',
    prixVente: 45000,
    couleurs: [
      { nomCouleur: 'Noir', codeCouleur: '#111827', imageUrl: IMAGES.chaussure, tailles: TAILLES_POINTURES }
    ]
  },
  {
    slug: 'sac-dos-cuir-brun',
    rayon: 'sacs',
    nom: 'Sac Ã  dos cuir brun',
    description: 'Sac Ã  dos en cuir vieilli, poche ordinateur et finitions mÃ©tal.',
    prixVente: 28000,
    couleurs: [
      { nomCouleur: 'Brun', codeCouleur: '#7C4A2D', imageUrl: IMAGES.sacDos, tailles: [['Unique', 10]] }
    ]
  },
  {
    slug: 'sac-main-fuchsia',
    rayon: 'sacs',
    nom: 'Sac Ã  main fuchsia',
    description: 'Sac Ã  main structurÃ© avec bandouliÃ¨re amovible.',
    prixVente: 26000,
    couleurs: [
      { nomCouleur: 'Fuchsia', codeCouleur: '#B0125B', imageUrl: IMAGES.sac, tailles: [['Unique', 8]] },
      { nomCouleur: 'Noir', codeCouleur: '#111827', imageUrl: IMAGES.sac, ordre: 1, tailles: [['Unique', 6]] }
    ]
  }
];

const SALES: Array<{ jours: number; heure: number; lignes: Array<{ article: string; couleur: string; taille: string; quantite: number }> }> = [
  { jours: 0, heure: 10, lignes: [{ article: 'robe-wax-eclat-fuchsia', couleur: 'Fuchsia', taille: 'M', quantite: 1 }] },
  { jours: 1, heure: 15, lignes: [{ article: 'jean-slim-indigo', couleur: 'Indigo', taille: '32', quantite: 1 }] },
  { jours: 3, heure: 12, lignes: [{ article: 'chemise-oxford-blanche', couleur: 'Blanc', taille: 'M', quantite: 1 }] },
  { jours: 8, heure: 17, lignes: [{ article: 'tee-shirt-premium-blanc', couleur: 'Noir', taille: 'L', quantite: 2 }] },
  { jours: 18, heure: 11, lignes: [{ article: 'baskets-urbaines-blanches', couleur: 'Blanc', taille: '42', quantite: 1 }] },
  { jours: 45, heure: 14, lignes: [{ article: 'sac-main-fuchsia', couleur: 'Fuchsia', taille: 'Unique', quantite: 1 }] },
  { jours: 95, heure: 9, lignes: [{ article: 'polo-pique-jaune', couleur: 'Jaune', taille: 'L', quantite: 1 }] },
  { jours: 180, heure: 16, lignes: [{ article: 'robe-soiree-prune', couleur: 'Prune', taille: 'S', quantite: 1 }] },
  { jours: 300, heure: 13, lignes: [{ article: 'sac-dos-cuir-brun', couleur: 'Brun', taille: 'Unique', quantite: 1 }] }
];

async function ensureUser(email: string, nom: string, role: 'CAISSIERE' | 'PATRON', password: string) {
  return prisma.user.upsert({
    where: { email },
    update: { nom, role, actif: true, deletedAt: null },
    create: { email, nom, role, actif: true, passwordHash: hashPassword(password) }
  });
}

async function ensureCatalogue() {
  for (const rayon of RAYONS) {
    await prisma.rayon.upsert({
      where: { slug: rayon.slug },
      update: { nom: rayon.nom, ordre: rayon.ordre, actif: true, deletedAt: null },
      create: { ...rayon, actif: true }
    });
  }

  for (const item of ARTICLES) {
    const rayon = await prisma.rayon.findUniqueOrThrow({ where: { slug: item.rayon } });
    const article = await prisma.article.upsert({
      where: { slug: item.slug },
      update: {
        nom: item.nom,
        description: item.description,
        prixVente: item.prixVente,
        remisePct: item.remisePct ?? 0,
        rayonId: rayon.id,
        deletedAt: null
      },
      create: {
        slug: item.slug,
        nom: item.nom,
        description: item.description,
        prixVente: item.prixVente,
        remisePct: item.remisePct ?? 0,
        rayonId: rayon.id
      }
    });

    for (const [index, couleurSeed] of item.couleurs.entries()) {
      const couleur = await prisma.articleCouleur.upsert({
        where: {
          articleId_nomCouleur: { articleId: article.id, nomCouleur: couleurSeed.nomCouleur }
        },
        update: {
          codeCouleur: couleurSeed.codeCouleur,
          imageUrl: couleurSeed.imageUrl,
          ordre: couleurSeed.ordre ?? index,
          deletedAt: null
        },
        create: {
          articleId: article.id,
          nomCouleur: couleurSeed.nomCouleur,
          codeCouleur: couleurSeed.codeCouleur,
          imageUrl: couleurSeed.imageUrl,
          ordre: couleurSeed.ordre ?? index
        }
      });

      for (const [taille, quantiteStock] of couleurSeed.tailles) {
        await prisma.variante.upsert({
          where: {
            articleCouleurId_taille: { articleCouleurId: couleur.id, taille }
          },
          update: { deletedAt: null },
          create: {
            articleCouleurId: couleur.id,
            taille,
            quantiteStock,
            qrToken: randomToken(24)
          }
        });
      }
    }
  }
}

async function findVariant(articleSlug: string, couleur: string, taille: string) {
  const variante = await prisma.variante.findFirst({
    where: {
      taille,
      deletedAt: null,
      articleCouleur: {
        nomCouleur: couleur,
        deletedAt: null,
        article: { slug: articleSlug, deletedAt: null }
      }
    },
    include: { articleCouleur: { include: { article: true } } }
  });
  if (!variante) throw new Error(`Variante introuvable : ${articleSlug}/${couleur}/${taille}`);
  return variante;
}

async function ensureSales(caissiereId: string) {
  const existing = await prisma.vente.count({ where: { numero: { startsWith: 'DEMO-VTE-' } } });
  if (existing) return;

  for (const [index, sale] of SALES.entries()) {
    const createdAt = new Date();
    createdAt.setDate(createdAt.getDate() - sale.jours);
    createdAt.setHours(sale.heure, 15 + index, 0, 0);

    const lignes = await Promise.all(
      sale.lignes.map(async (line) => {
        const variante = await findVariant(line.article, line.couleur, line.taille);
        return {
          varianteId: variante.id,
          quantite: line.quantite,
          prixUnitaire: variante.articleCouleur.article.prixVente,
          nomArticle: variante.articleCouleur.article.nom,
          couleur: variante.articleCouleur.nomCouleur,
          taille: variante.taille
        };
      })
    );

    const total = lignes.reduce((sum, line) => sum + line.prixUnitaire * line.quantite, 0);
    const montantRecu = Math.ceil(total / 5000) * 5000;

    await prisma.$transaction(async (tx) => {
      await tx.vente.create({
        data: {
          numero: `DEMO-VTE-${String(index + 1).padStart(3, '0')}`,
          caissiereId,
          totalFcfa: total,
          montantRecu,
          monnaieRendue: montantRecu - total,
          createdAt,
          lignes: { create: lignes }
        }
      });

      for (const ligne of lignes) {
        await tx.variante.update({
          where: { id: ligne.varianteId },
          data: { quantiteStock: { decrement: ligne.quantite } }
        });
      }
    });
  }
}

async function main() {
  const patronPassword = process.env.DEMO_PATRON_PASSWORD ?? 'Patron2026!';
  const caissePassword = process.env.DEMO_CAISSE_PASSWORD ?? 'Caisse2026!';

  const [patron, caissiere] = await Promise.all([
    ensureUser('patron@viditrech.ci', 'Patron dÃ©mo', 'PATRON', patronPassword),
    ensureUser('caissiere@viditrech.ci', 'CaissiÃ¨re dÃ©mo', 'CAISSIERE', caissePassword)
  ]);

  await ensureCatalogue();
  await ensureSales(caissiere.id);

  console.log(`Catalogue dÃ©mo prÃªt : ${ARTICLES.length} articles dans ${RAYONS.length} rayons.`);
  console.log(`Compte patron : patron@viditrech.ci / ${patronPassword}`);
  console.log(`Compte caisse : caissiere@viditrech.ci / ${caissePassword}`);
  console.log(`Compte patron conservÃ© pour rÃ©fÃ©rence : ${patron.email}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
