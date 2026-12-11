const { spawnSync } = require('node:child_process');
const result = spawnSync(process.execPath, [require.resolve('next/dist/bin/next'), 'build'], {
  env: { ...process.env, ANALYZE: 'true' },
  stdio: 'inherit',
});
process.exitCode = result.status ?? 1;
