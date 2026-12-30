/** Prints each saved hit run: the intended creature popped, and any creature popped by the click (reports/wp7-click-hit-*.json). */
import { readdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const dir = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'reports');
for (const f of readdirSync(dir).filter((n) => /^wp7-click-hit-.*\.json$/.test(n)).sort()) {
  const rows = JSON.parse(readFileSync(join(dir, f))).rows.filter((r) => !r.skipped);
  const n = rows.length, own = rows.filter((r) => r.hit).length, any = rows.filter((r) => r.anyHit).length;
  const aimed = rows.filter((r) => !r.wild), ao = aimed.filter((r) => r.hit).length, aa = aimed.filter((r) => r.anyHit).length;
  const pct = (a, b) => `${a}/${b} ${Math.round((100 * a) / Math.max(1, b))}%`;
  console.log(f.replace(/^wp7-click-hit-|\.json$/g, '').padEnd(24), 'intended', pct(own, n).padEnd(10), 'any pop', pct(any, n).padEnd(10), '| aimed clicks: intended', pct(ao, aimed.length).padEnd(10), 'any', pct(aa, aimed.length));
}
