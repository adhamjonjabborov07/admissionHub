const { spawnSync } = require('node:child_process');
const { readFileSync, writeFileSync } = require('node:fs');
const { loadEnvConfig } = require('@next/env');

loadEnvConfig(process.cwd(), process.env.NODE_ENV === 'development');

const databaseUrl = process.env.DATABASE_URL ?? '';
const isPostgres = /^postgres(?:ql)?:\/\//.test(databaseUrl);

if (process.env.VERCEL === '1') {
  const errors = [];
  if (!process.env.NEXTAUTH_SECRET?.trim()) errors.push('Set NEXTAUTH_SECRET in the Vercel environment.');
  if (!isPostgres) errors.push('Set DATABASE_URL to a hosted PostgreSQL connection string in Vercel.');
  if (errors.length) {
    console.error(errors.join('\n'));
    process.exit(1);
  }
}

const localSchema = 'prisma/schema.prisma';
let schema = localSchema;
if (isPostgres) {
  schema = 'prisma/schema.postgresql.prisma';
  const sqliteSchema = readFileSync(localSchema, 'utf8');
  writeFileSync(schema, sqliteSchema.replace(/(provider\s*=\s*)"sqlite"/, '$1"postgresql"'));
}

const result = spawnSync(
  process.execPath,
  [require.resolve('prisma'), ...process.argv.slice(2), '--schema', schema],
  { stdio: 'inherit' }
);
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
