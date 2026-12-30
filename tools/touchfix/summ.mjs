/** node tools/touchfix/summ.mjs <profile> : before/after table (target hit, any hit, timed out) from reports/touchfix-{before,after}-<profile>.json */
import { readFileSync } from 'node:fs';
const prof = process.argv[2] ?? 'phone414';
const load = (t) => { try { return JSON.parse(readFileSync(new URL(`../../reports/touchfix-r4${t}-${prof}.json`, import.meta.url))); } catch { return null; } };
const rows = (j) => (j ? j.rows.filter((r) => !r.skipped && !r.gone) : []);
const agg = (rs) => ({ n: rs.length, hit: rs.filter((r) => r.hit).length, any: rs.filter((r) => r.anyHit).length, to: rs.filter((r) => r.timedOut).length });
console.log(prof);
for (const mode of ['pull', 'tap']) for (const band of ['bottom', 'mid', 'top', 'all']) {
  const out = ['before', 'after'].map((t) => { const rs = rows(load(t)).filter((r) => r.mode === mode && (band === 'all' || r.band === band)); const a = agg(rs); return a.n ? `${String(a.hit).padStart(2)}/${a.n} (${Math.round(100 * a.hit / a.n)}%) any ${Math.round(100 * a.any / a.n)}% to ${a.to}` : '-'; });
  console.log(`${mode}/${band}`.padEnd(12), 'before', out[0].padEnd(32), 'after', out[1]);
}
