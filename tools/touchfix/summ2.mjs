/** node tools/touchfix/summ2.mjs <profile> : pulls and taps with gone-before-release trials counted as misses (the strictest reading). */
import { readFileSync } from 'node:fs';
const prof = process.argv[2];
for (const t of ['before', 'after']) {
  const j = JSON.parse(readFileSync(new URL(`../../reports/touchfix-r4${t}-${prof}.json`, import.meta.url)));
  const out = [];
  for (const mode of ['pull', 'tap']) for (const band of ['bottom', 'mid', 'top']) {
    const rs = j.rows.filter((r) => !r.skipped && r.mode === mode && r.band === band);
    out.push(`${mode}/${band} ${rs.filter((r) => r.hit).length}/${rs.length}(gone ${rs.filter((r) => r.gone).length})`);
  }
  console.log(prof, t, out.join('  '));
}
