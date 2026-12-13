import { PrismaClient } from '@prisma/client';
import { hashPassword, randomToken } from '../lib/password';

const prisma = new PrismaClient();

async function main() {
  const email = (process.env.ADMIN_EMAIL ?? 'admin@boutique.local').toLowerCase();
  const generatedPassword = process.env.ADMIN_INITIAL_PASSWORD ?? randomToken(18);

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log(`Compte administrateur déjà présent : ${email}`);
    return;
  }

  await prisma.user.create({
    data: {
      nom: process.env.ADMIN_NAME ?? 'Administrateur',
      email,
      role: 'ADMINISTRATEUR',
      passwordHash: hashPassword(generatedPassword)
    }
  });

  console.log(`Compte administrateur créé : ${email}`);
  if (!process.env.ADMIN_INITIAL_PASSWORD) {
    console.log(`Mot de passe initial à conserver puis changer : ${generatedPassword}`);
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
