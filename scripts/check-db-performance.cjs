const fs = require('node:fs');
const origin = process.env.PERF_ORIGIN || 'http://localhost:3111';
const routes = ['/', '/universities', '/universities/mit', '/calculator', '/compare', '/profile'];
const serverLog = process.argv[2] || '.local/server-isolated.log';
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function main() {
  const windows = [];
  for (const route of routes) {
    const start = Date.now();
    const response = await fetch(origin + route);
    await response.arrayBuffer();
    windows.push({ route, status: response.status, start, end: Date.now() });
    await sleep(200);
  }
  const bytes = fs.readFileSync(serverLog);
  const log = bytes[0] === 255 ? bytes.toString('utf16le') : bytes.toString('utf8');
  const events = Array.from(log.matchAll(/\[perf-db\] (\{[^\r\n]+\})/g), ([, record]) => JSON.parse(record));
  const result = windows.map(({ route, status, start, end }) => {
    const queries = events.filter((query) => Date.parse(query.at) >= start && Date.parse(query.at) <= end);
    return { route, status, responseMs: end - start, queryCount: queries.length,
      queryMs: queries.reduce((sum, query) => sum + query.ms, 0),
      slowest: queries.sort((a, b) => b.ms - a.ms).slice(0, 3) };
  });
  fs.writeFileSync('docs/performance-db.json', JSON.stringify(result, null, 2) + '\n');
  console.table(result.map(({ slowest, ...row }) => row));
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
