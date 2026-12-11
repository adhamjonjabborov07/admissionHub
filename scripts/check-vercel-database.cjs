if (process.env.VERCEL !== '1') process.exit(0);

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkCatalog() {
  try {
    // Read the models used by the homepage so an older schema fails before deployment.
    const [university] = await Promise.all([
      prisma.university.findFirst(),
      prisma.requirement.findFirst(),
      prisma.program.findFirst(),
      prisma.deadline.findFirst(),
      prisma.scoreRule.findFirst(),
      prisma.scholarship.findFirst(),
      prisma.universityMedia.findFirst(),
    ]);
    if (!university) {
      console.error('The Vercel database has an empty university catalog. Run the initial catalog seed before deploying.');
      process.exitCode = 1;
    }
  } catch (error) {
    const code = error.code ?? error.errorCode;
    const action = code === 'P2021' || code === 'P2022'
      ? 'The target database is missing a catalog table or column. Apply the schema with npm run db:push.'
      : 'Check that DATABASE_URL for this Vercel environment reaches the hosted database and has read access.';
    console.error(`Could not verify the Vercel catalog${code ? ` (${code})` : ''}. ${action}`);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

void checkCatalog();
