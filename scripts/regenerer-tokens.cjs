// Raccourcit les qrToken des variantes (32 -> 16 caractères) :
// QR moins denses = beaucoup plus faciles à scanner sur les étiquettes.
// ATTENTION : invalide les étiquettes déjà imprimées (à réimprimer).
const { PrismaClient } = require('@prisma/client');
const { randomBytes } = require('crypto');

function tokenCourt() {
  return randomBytes(12).toString('base64url');
}

async function main() {
  const prisma = new PrismaClient();
  const variantes = await prisma.variante.findMany({ where: { deletedAt: null } });
  let longs = 0;
  for (const variante of variantes) {
    if (variante.qrToken.length > 20) {
      await prisma.variante.update({ where: { id: variante.id }, data: { qrToken: tokenCourt() } });
      longs += 1;
    }
  }
  console.log(`${longs} variante(s) régénérée(s) sur ${variantes.length} — QR désormais peu denses.`);
  await prisma.$disconnect();
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
