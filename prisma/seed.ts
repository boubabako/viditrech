import { PrismaClient } from '@prisma/client';
import { hashPassword, randomToken } from '../lib/password';

const prisma = new PrismaClient();

async function main() {
  const email = (process.env.ADMIN_EMAIL ?? 'admin@viditrech.ci').toLowerCase();
  const generatedPassword = process.env.ADMIN_INITIAL_PASSWORD ?? randomToken(18);

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log(`Compte administrateur dÃ©jÃ  prÃ©sent : ${email}`);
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

  console.log(`Compte administrateur crÃ©Ã© : ${email}`);
  if (!process.env.ADMIN_INITIAL_PASSWORD) {
    console.log(`Mot de passe initial Ã  conserver puis changer : ${generatedPassword}`);
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
