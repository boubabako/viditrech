// Inspection de la cohérence du stock : stock physique, réservations, disponible réel.
const { PrismaClient } = require('@prisma/client');

async function main() {
  const prisma = new PrismaClient();
  const variantes = await prisma.variante.findMany({
    where: { deletedAt: null },
    include: { articleCouleur: { include: { article: { select: { nom: true } } } } },
    orderBy: { articleCouleur: { article: { nom: 'asc' } } }
  });

  console.log('article | taille | stock | reserve | dispo');
  let anomalies = 0;
  for (const v of variantes) {
    const dispo = v.quantiteStock - v.quantiteReservee;
    const nom = v.articleCouleur.article.nom;
    const marqueur = dispo < 0 ? '  <<< NEGATIF !' : v.quantiteReservee > 0 ? '  (reservations)' : '';
    if (dispo < 0 || v.quantiteReservee > v.quantiteStock) anomalies += 1;
    if (dispo <= 0 || v.quantiteReservee > 0) {
      console.log(`${nom} | ${v.taille} | ${v.quantiteStock} | ${v.quantiteReservee} | ${dispo}${marqueur}`);
    }
  }
  console.log(`\n--- ${variantes.length} variantes au total, ${anomalies} anomalie(s)`);

  // Commandes non encaissées qui tiennent des réservations :
  const commandes = await prisma.commande.findMany({
    where: { statut: { in: ['EN_ATTENTE', 'EN_PREPARATION', 'PRETE'] } },
    select: { numero: true, statut: true, createdAt: true }
  });
  console.log(`\ncommandes ouvertes gardant du stock reserve : ${commandes.length}`);
  commandes.forEach((c) => console.log(` ${c.numero} ${c.statut} ${c.createdAt.toISOString().slice(0, 10)}`));

  await prisma.$disconnect();
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
