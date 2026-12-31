/* Reads the two funds' yields from the fund company's public daily table and rewrites data/yields.js.
   If anything looks wrong it stops and leaves the last good file alone. */
import { readFileSync, writeFileSync } from 'node:fs';
const URL_ = 'https://institutional.fidelity.com/app/tabbed/dailypricing/FIIS_PP_SP28_DPL3.html?navId=325&previousDay=true&productLineId=3&tab=dailypricing';
const FILE = new URL('../data/yields.js', import.meta.url), WANT = ['FZDXX', 'FZEXX'];
export function read(html) {
  const out = {};
  for (const [, row] of html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)) {
    const t = row.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' '), who = WANT.find(w => t.includes('Symbol ' + w)); if (!who) continue;
    const m = t.match(/(\d\d)\/(\d\d)\/(\d{4}) (?:\$1\.00\d*|na) (-?[\d.]+)% (-?[\d.]+)% (-?[\d.]+)%/); if (!m) continue;
    const d = `${m[3]}-${m[1]}-${m[2]}`; if (!out[who] || d > out[who].d) out[who] = { d, d7: +m[5], d30: +m[6] };
  }
  for (const w of WANT) { const v = out[w]; if (!v) throw new Error('no row for ' + w); if (!(v.d7 >= 0 && v.d7 < 15 && v.d30 >= 0 && v.d30 < 15)) throw new Error('odd yield for ' + w); }
  const asOf = WANT.map(w => out[w].d).sort()[0];
  return { asOf, ...Object.fromEntries(WANT.map(w => [w, { d7: out[w].d7, d30: out[w].d30 }])) };
}
if (process.argv[1] && import.meta.url.endsWith(encodeURI(process.argv[1].split('/').pop()))) {
  const r = await fetch(URL_, { headers: { 'user-agent': 'Mozilla/5.0 (compatible; daily yield reader)', accept: 'text/html' }, signal: AbortSignal.timeout(40000) });
  if (!r.ok) throw new Error('table answered ' + r.status);
  const now = read(await r.text()); let was = null; try { was = JSON.parse(readFileSync(FILE, 'utf8').replace(/^[^{]*/, '').replace(/;\s*$/, '')); } catch {}
  if (was && now.asOf < was.asOf) throw new Error('older than the saved yields');
  if (was) for (const w of WANT) if (Math.abs(now[w].d7 - was[w].d7) > 1.5) throw new Error(w + ' moved more than 1.5 points; check it by hand');
  writeFileSync(FILE, 'window.YIELDS = ' + JSON.stringify(now) + ';\n'); console.log(now);
}
