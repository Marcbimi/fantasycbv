// Importación semanal: lee las estadísticas de los equipos sénior en Basquet Hero
// y las carga en Supabase. Lo ejecuta GitHub Actions cada lunes y martes por la mañana.
// Variables necesarias: SUPABASE_URL y SUPABASE_SERVICE_KEY.
// Prueba sin escribir nada:  node scraper/import.mjs --dry
import { readFile } from 'node:fs/promises';
import { parse } from 'node-html-parser';

const cfg = JSON.parse(await readFile(new URL('./config.json', import.meta.url), 'utf8'));
const DRY = process.argv.includes('--dry');
const UA = 'FantasyCBVilaseca/1.0 (lectura semanal de estadisticas publicas)';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function get(path) {
  const res = await fetch(cfg.base + path, { headers: { 'user-agent': UA } });
  if (!res.ok) throw new Error(`${res.status} al leer ${path}`);
  return parse(await res.text());
}

const num = (s) => {
  const n = parseFloat(String(s ?? '').trim().replace(',', '.'));
  return Number.isFinite(n) ? n : 0;
};

function parseGames(doc) {
  const table = doc.querySelectorAll('table').find((t) => {
    const head = t.querySelector('thead')?.text ?? '';
    return head.includes('Nota') && head.includes('Min');
  });
  if (!table) return [];
  return table.querySelectorAll('tbody tr').map((tr) => {
    const td = tr.querySelectorAll('td');
    const c = td.map((x) => x.text.trim());
    const loc = td[1].querySelector('span')?.text.trim() ?? '';
    const [tlm, tla] = (c[7] || '0/0').split('/').map((x) => parseInt(x, 10) || 0);
    const [mm, ss] = (c[11] || '0:0').split(':').map((x) => parseInt(x, 10) || 0);
    return {
      league_j: parseInt(c[0], 10),
      home: /vs/i.test(loc),
      rival: td[1].text.trim().replace(/^(vs|@)/i, '').trim(),
      win: /^V/.test(c[2]),
      score: c[2].replace(/^[VD]\s*/, ''),
      nota: num(c[3]) || null,
      pts: num(c[4]),
      triples: num(c[6]),
      tl_missed: Math.max(0, tla - tlm),
      fouls: num(c[8]),
      pm: num(c[10]),
      minutes: Math.round(mm + ss / 60),
    };
  }).filter((g) => Number.isFinite(g.league_j));
}

const rows = [];
for (const t of cfg.teams) {
  const doc = await get(t.url);
  const seen = new Map();
  for (const a of doc.querySelectorAll('a')) {
    const href = a.getAttribute('href') || '';
    const name = a.text.trim().replace(/\*$/, '');
    if (href.includes('/jugador/') && name && !seen.has(href)) seen.set(href, name);
  }
  for (const [href, name] of seen) {
    await sleep(800); // sin prisas: unas 30 páginas por semana
    const dorsal = decodeURIComponent(href).split('|')[1]?.replace('#', '');
    if (!dorsal) continue;
    const games = parseGames(await get(href));
    for (const g of games) rows.push({ team: t.team, dorsal, name, ...g });
    console.log(`${t.team} #${dorsal} ${name}: ${games.length} partidos`);
  }
}

if (!rows.length) throw new Error('No se ha leído ningún partido: puede que Basquet Hero haya cambiado su web.');
if (DRY) {
  console.log(JSON.stringify(rows.slice(0, 3), null, 2), `\n${rows.length} filas (prueba, no se ha escrito nada)`);
  process.exit(0);
}

const { SUPABASE_URL, SUPABASE_SERVICE_KEY } = process.env;
if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) throw new Error('Faltan SUPABASE_URL o SUPABASE_SERVICE_KEY.');
const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/import_bh`, {
  method: 'POST',
  headers: {
    apikey: SUPABASE_SERVICE_KEY,
    authorization: `Bearer ${SUPABASE_SERVICE_KEY}`,
    'content-type': 'application/json',
  },
  body: JSON.stringify({ p_rows: rows }),
});
const body = await res.text();
if (!res.ok) throw new Error(`Supabase respondió ${res.status}: ${body}`);
console.log('Importación hecha:', body);
