import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function validate() {
  const universities = await prisma.university.findMany({
    include: {
      requirement: true,
      programs: true,
      deadlines: true,
      admissionSteps: true,
    },
  });

  if (universities.length < 20) {
    throw new Error(`Expected 20 seeded universities, found ${universities.length}`);
  }

  for (const u of universities) {
    if (!u.sourceUrl.startsWith('http')) {
      throw new Error(`Invalid sourceUrl for ${u.slug}: ${u.sourceUrl}`);
    }
    if (!u.requirement) {
      throw new Error(`Missing requirement record for ${u.slug}`);
    }
    if (u.programs.some((p) => p.degreeLevel !== 'BACHELOR')) {
      throw new Error(`Found non-BACHELOR program in ${u.slug}`);
    }
  }

  const admin = await prisma.user.findFirst({ where: { role: 'ADMIN' } });
  if (!admin) {
    throw new Error('Missing ADMIN user in database');
  }

  console.log(`Validation passed: ${universities.length} universities (BACHELOR only), admin ${admin.email} verified.`);
}

validate()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
