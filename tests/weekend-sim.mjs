// Gary's Long Weekend, played start to finish by the balance bot at three strengths of crew. Reports how far each
// gets. The weekend is tuned so a new crew (6 wins) usually gets two or three stops in, a mid-game crew (15 wins)
// about four, and a maxed crew can see Monday.
// Usage: node tests/weekend-sim.mjs [--runs 40] [--weeks 6] [--check]   (--check exits 1 if a band is off target)
import { loadSim } from './load-sim.mjs';
import { playG, pickCrew } from './balance.mjs';
import { execFile } from 'child_process';
import os from 'os';
import { fileURLToPath } from 'url';

export const CREWS = {
  new: { wins: 6, xp: 400, shed: 0 },
  mid: { wins: 15, xp: 1800, shed: 2 },
  maxed: { wins: 28, xp: 6000, shed: 9 },
};
export function vetMeta(S, kind, bestLeg) {
  const c = CREWS[kind], m = Object.assign(S.defaultMeta(), { wins: c.wins });
  for (const s of S.SKILLS) m.xp[s] = c.xp;
  for (const sh of S.SHED) m.shed[sh.id] = Math.min(sh.costs.length, c.shed);
  m.weekend = { bestLeg: bestLeg == null ? 7 : bestLeg };
  return m;
}
export function playWeekend(S, meta, week, seed) {
  let G = S.startWeekend(meta, seed, week);
  const rng = (() => { let a = seed ^ 0x2545f491; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; })();
  const legs = [];
  for (;;) {
    G.crew = pickCrew(S, G.mapIdx, 'auto', meta);
    const r = playG(S, G, { seed: seed + G.wk.leg * 101 });
    legs.push({ map: G.map.id, won: G.won, pile: G.pile, wave: G.wave });
    if (!G.won || G.wk.leg >= S.WEEKEND.legs - 1) break;
    const offers = S.relicOffers(G.wk, meta), pick = offers[Math.floor(rng() * offers.length)];
    G = S.nextLeg(G, pick, seed + 7 * G.wk.leg + 1);
  }
  const pr = S.weekendProgress(G);
  return { legs: pr.legs, score: pr.score, cleared: pr.cleared, relics: G.wk.relics, path: legs };
}

const ME = fileURLToPath(import.meta.url), argv = process.argv.slice(2);
if (process.argv[1] === ME && argv[0] !== '--part') {
  const a = process.argv.slice(2), opt = k => { const i = a.indexOf('--' + k); return i >= 0 ? a[i + 1] : null; };
  const runs = +(opt('runs') || 40), weeks = +(opt('weeks') || 6), check = a.includes('--check');
  const jobs = []; for (const kind of Object.keys(CREWS)) for (let w = 0; w < weeks; w++) for (let r = 0; r < runs / weeks; r++) jobs.push({ kind, week: 202600 + w * 7, seed: 5000 + w * 97 + r });
  // the balance harness runs its own worker code when imported in a worker thread, so split across processes instead
  const nW = Math.min(os.cpus().length, 4), out = [];
  await Promise.all(Array.from({ length: nW }, (_, k) => new Promise((res, rej) => execFile(process.execPath, [ME, '--part', JSON.stringify(jobs.filter((_, i) => i % nW === k))], { maxBuffer: 64 << 20 }, (e, so) => { if (e) return rej(e); out.push(...JSON.parse(so)); res(); }))));
  const S = loadSim(); const bands = {};
  for (const kind of Object.keys(CREWS)) {
    const rs = out.filter(r => r.kind === kind), dist = Array(S.WEEKEND.legs + 1).fill(0); for (const r of rs) dist[r.legs]++;
    const avg = rs.reduce((x, r) => x + r.legs, 0) / rs.length, clear = rs.filter(r => r.cleared).length / rs.length;
    bands[kind] = { avg, clear };
    console.log(kind.padEnd(6), 'stops cleared avg', avg.toFixed(2), '  cleared all', Math.round(clear * 100) + '%', '  distribution 0..6:', dist.join(' '));
  }
  // where weekends end, by stop
  const ends = {}; for (const r of out) { const last = r.path[r.path.length - 1]; if (!last.won) { const k = r.path.length + ':' + last.map; ends[k] = (ends[k] || 0) + 1; } }
  console.log('weekends ended at (stop:level):', Object.entries(ends).sort((x, y) => y[1] - x[1]).slice(0, 12).map(([k, v]) => k + ' x' + v).join(', '));
  if (check) {
    const ok = bands.new.avg >= 1 && bands.new.avg <= 3.2 && bands.mid.avg >= 2.5 && bands.mid.avg <= 5 && bands.maxed.avg >= 4 && bands.maxed.clear > .1 && bands.new.avg < bands.mid.avg && bands.mid.avg < bands.maxed.avg;
    console.log(ok ? 'PASS weekend bands' : 'FAIL weekend bands'); process.exit(ok ? 0 : 1);
  }
} else if (process.argv[1] === ME && argv[0] === '--part') {
  const S = loadSim(); const res = [];
  // tuning knobs: WK_HP=1.2,1.4,... and WK_CARRY=.3 override the game's values for an experiment
  if (process.env.WK_HP) S.WEEKEND.hp = process.env.WK_HP.split(',').map(Number);
  if (process.env.WK_CARRY) S.WEEKEND.carry = +process.env.WK_CARRY;
  for (const j of JSON.parse(argv[1])) res.push(Object.assign({ kind: j.kind }, playWeekend(S, vetMeta(S, j.kind), j.week, j.seed)));
  process.stdout.write(JSON.stringify(res));
}
