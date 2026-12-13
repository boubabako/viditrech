// Script unique de correction des accents corrompus (double encodage) dans la base.
// Usage : DATABASE_URL=... npx tsx scripts/corriger-accents.ts
// Note : fichier volontairement en ASCII pur (echappements Unicode) pour eviter toute re-corruption.
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

function decoderUneFois(texte: string): string {
  let sortie = texte.replace(/[\u0080-\u00FF]{2,}/g, (seq) => {
    try {
      const dec = Buffer.from(seq, 'latin1').toString('utf8');
      return dec.includes('�') ? seq : dec;
    } catch {
      return seq;
    }
  });
  // Ponctuation corrompue via cp1252 :
  //   E2 80 94 (tiret cadratin)    -> â€”
  //   E2 80 A6 (points suspension) -> â€¦
  //   E2 80 99 (apostrophe)        -> â€™
  sortie = sortie
    .split('â€”')
    .join('—')
    .split('â€¦')
    .join('…')
    .split('â€™')
    .join('’');
  return sortie;
}

function demojibake(texte: string): string {
  // La corruption peut etre multiple : on decode jusqu'a stabilite.
  let sortie = texte;
  for (let i = 0; i < 4; i += 1) {
    const suivant = decoderUneFois(sortie);
    if (suivant === sortie) break;
    sortie = suivant;
  }
  return sortie;
}

function corrompu(texte: string) {
  return decoderUneFois(texte) !== texte;
}

async function corrigerChamp(modele: { findMany: Function; update: Function }, champs: string[], etiquette: string) {
  let corrections = 0;
  const lignes = await modele.findMany();
  for (const ligne of lignes) {
    const donnees: Record<string, string> = {};
    for (const champ of champs) {
      const valeur = ligne[champ];
      if (typeof valeur === 'string' && corrompu(valeur)) {
        donnees[champ] = demojibake(valeur);
      }
    }
    if (Object.keys(donnees).length) {
      await modele.update({ where: { id: ligne.id }, data: donnees });
      corrections += 1;
      console.log(`${etiquette} corrige : ${donnees[champs[0]] ?? ligne[champs[0]]}`);
    }
  }
  return corrections;
}

async function main() {
  let total = 0;
  total += await corrigerChamp(prisma.rayon, ['nom'], 'rayon');
  total += await corrigerChamp(prisma.article, ['nom', 'description'], 'article');
  total += await corrigerChamp(prisma.articleCouleur, ['nomCouleur'], 'couleur');
  total += await corrigerChamp(prisma.ligneCommande, ['nomArticle'], 'ligne commande');
  total += await corrigerChamp(prisma.ligneVente, ['nomArticle'], 'ligne vente');
  console.log(`Termine : ${total} correction(s) appliquee(s).`);
}

main().finally(() => prisma.$disconnect());
