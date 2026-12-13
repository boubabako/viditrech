// Inspecte les doublons d'articles et de variantes dans le catalogue.
const { PrismaClient } = require('@prisma/client');

async function main() {
  const prisma = new PrismaClient();
  const arts = await prisma.article.findMany({
    where: { deletedAt: null, nom: { contains: 'Sac' } },
    include: { couleurs: { where: { deletedAt: null }, include: { variantes: { where: { deletedAt: null } } } } }
  });
  for (const a of arts) {
    console.log('ARTICLE', a.nom, '| id fin:', a.id.slice(-6), '| slug:', a.slug, '| cree:', a.createdAt.toISOString().slice(0, 16));
    for (const c of a.couleurs) {
      for (const v of c.variantes) {
        console.log(`   ${c.nomCouleur} · ${v.taille} · stock ${v.quantiteStock} · reserve ${v.quantiteReservee} · dispo ${v.quantiteStock - v.quantiteReservee}`);
      }
    }
  }

  // Doublons par nom d'article :
  const tous = await prisma.article.findMany({ where: { deletedAt: null }, select: { nom: true } });
  const comptes = {};
  tous.forEach((a) => { comptes[a.nom] = (comptes[a.nom] ?? 0) + 1; });
  const doublons = Object.entries(comptes).filter(([, n]) => n > 1);
  console.log('\narticles en double par nom :', doublons.length ? doublons.map(([n, c]) => `${n} x${c}`).join(', ') : 'aucun');

  await prisma.$disconnect();
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
