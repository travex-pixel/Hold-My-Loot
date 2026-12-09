// The build-32 fixes from a new-player playtest of the live game: things that made a first-timer lose or get stuck
// in their first fifteen minutes. Simulation checks first, then the coach in a real browser.
// Usage: node tests/newplayer.mjs   (the browser part needs node tests/serve.mjs 8081 running; HML_URL overrides)
import fs from 'fs';
import { loadSim, readIndex } from './load-sim.mjs';
import { playLevel } from './balance.mjs';
import { launch, newPage, VIEWPORTS, BASE, settle, tapCanvas } from './lib.mjs';
const results = []; const check = (name, ok, extra) => { results.push(!!ok); console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra ? '  (' + extra + ')' : '')); };
const S = loadSim(readIndex());

// ---------- the coached first game can't be rushed into a loss ----------
{ const G = S.newRun(S.defaultMeta(), 7, 0, 'campaign'); G.grace = true; S.shortFirstLevel(G); G.gold += S.towerCost(G, 'chuck'); S.build(G, 1, 'chuck');
  S.startWave(G); let offered = 0; for (let f = 0; f < 60 * 60 && !G.over; f++) { S.update(G, 1 / 60); if (S.canCallEarly(G)) offered++; }
  const N = S.newRun(Object.assign(S.defaultMeta(), { wins: 3 }), 7, 1, 'campaign'); N.gold = 1e4; S.build(N, 1, 'chuck'); S.startWave(N);
  let later = 0; for (let f = 0; f < 60 * 40 && !N.over; f++) { S.update(N, 1 / 60); if (S.canCallEarly(N)) later++; }
  check('first game: "Send next early" is never offered (a few taps lost it in 30 seconds)', offered === 0 && later > 0, offered + ' frames in the first game, ' + later + ' later'); }

// ---------- The Paddock's first swarm isn't a cliff ----------
{ const mi = S.MAPS.findIndex(m => m.id === 'paddock'), runs = 60, per = []; let wins = 0;
  for (let s = 0; s < runs; s++) { const r = playLevel(S, mi, { seed: 500 + s, crew: 'auto' }); if (r.won) wins++; r.lost.forEach((v, i) => per[i] = (per[i] || 0) + (v || 0)); }
  const avg = per.map(v => v / runs), worst = Math.max(...avg);
  check('the paddock: no wave costs a human-style bot more than half an item on average (wave 3 was 1.3)', worst < .5 && wins >= runs * .95, avg.map(v => v.toFixed(2)).join(' ') + ', won ' + wins + '/' + runs); }

// ---------- no cursed bonus cards for beginners; listed last after that ----------
{ const G = S.newRun(Object.assign(S.defaultMeta(), { wins: 1 }), 3, 1, 'campaign'); let cursed = 0;
  for (let k = 0; k < 300; k++) { G.cards = []; cursed += S.rollCards(G).filter(c => c.cursed).length; }
  const V = S.newRun(Object.assign(S.defaultMeta(), { wins: 12 }), 3, 4, 'campaign'); let seen = 0, notLast = 0;
  for (let k = 0; k < 400; k++) { V.cards = []; const r = S.rollCards(V), i = r.findIndex(c => c.cursed); if (i >= 0) { seen++; if (r.slice(i).some(c => !c.cursed)) notLast++; } }
  check('cards: none cursed before three wins; after that a cursed card is always listed last', cursed === 0 && seen > 0 && notLast === 0, cursed + ' cursed for a beginner; ' + seen + ' veteran draws with one, ' + notLast + ' not last'); }

const browser = await launch();
// ---------- a first-timer who doesn't tap during wave 1 still gets the coach afterwards ----------
{ const { page } = await newPage(browser, VIEWPORTS.se);
  await page.goto(BASE, { waitUntil: 'load' }); await page.waitForFunction(() => window.__hml && window.__hml() && window.__hml().waveActive, null, { timeout: 20000 });
  await page.waitForFunction(() => { const g = window.__hml(); return g.wave >= 1 && !g.waveActive && document.getElementById('modal').hidden; }, null, { timeout: 90000 });
  await page.waitForFunction(() => !document.getElementById('banner').classList.contains('show'), null, { timeout: 15000 }).catch(() => {});
  await settle(page, 3500);
  const st = await page.evaluate(() => ({ coach: document.getElementById('coach').hidden ? '' : document.querySelector('#coach b').textContent, wave: window.__hml().wave, towers: window.__hml().towers.filter(Boolean).length }));
  check('first game: after an untouched wave 1 the coach points at a pallet for the second hire', /TAP|Hire/i.test(st.coach) && st.towers === 1, JSON.stringify(st));
  check('no page errors in the first game', page.errors.length === 0, page.errors[0]); }
// ---------- Gary's Dream is pointed out the first time it's full mid-wave, on any level ----------
{ const { ctx, page } = await newPage(browser, VIEWPORTS.se);
  const m = JSON.parse(fs.readFileSync(new URL('./fixtures/save-build30.json', import.meta.url))); m.settings.analytics = false; m.seenBuild = 99; m.wins = 2; delete m.toldDreamBtn;
  await ctx.addInitScript(s => { if (sessionStorage.getItem('x')) return; sessionStorage.setItem('x', 1); localStorage.clear(); localStorage.setItem('hml.meta.v3', s); }, JSON.stringify(m));
  await page.goto(BASE, { waitUntil: 'load' }); await settle(page, 1300);
  await page.evaluate(() => document.querySelector('.level[data-map="1"]').click()); await settle(page, 400);
  await page.evaluate(() => document.getElementById('lvPlay').click()); await settle(page, 1200);
  await page.evaluate(() => { const g = window.__hml(); g.gold = 999; build(g, 1, 'chuck'); startWave(g); }); await settle(page, 2500);
  await page.evaluate(() => { const g = window.__hml(); g.meter = 100; const e = g.enemies[0]; e.hp = e.maxHp = 1e6; e.spd = 0; e.d = e.P.len - 120; }); await settle(page, 600);   // a monster near Gary: the hint waits until the Dream would land (build 35)
  const c1 = await page.evaluate(() => document.getElementById('coach').hidden ? '' : document.querySelector('#coach b').textContent);
  await page.evaluate(() => document.getElementById('pokeBtn').click()); await settle(page, 800);
  await page.evaluate(() => { window.__hml().meter = 100; }); await settle(page, 600);
  const c2 = await page.evaluate(() => document.getElementById('coach').hidden ? '' : document.querySelector('#coach b').textContent);
  check('dream: the first full Dream mid-wave says TRY THIS!, and stops once used', c1 === 'TRY THIS!' && c2 === '', JSON.stringify([c1, c2]));
  check('no page errors on level 2', page.errors.length === 0, page.errors[0]);
  await ctx.close(); }
// ---------- build 33: from build 32's real players (DESIGN.md section 12) ----------
// a site scanner that isn't a browser sends no play stats; a real browser does
for (const [ua, want] of [['bitdiscovery', 0], [null, 1]]) {
  const vp = Object.assign({}, VIEWPORTS.se, ua ? { userAgent: ua } : {});
  const { page } = await newPage(browser, vp); const sent = [];
  await page.route(/posthog\.com/, r => { sent.push(1); r.fulfill({ status: 200, body: '{}' }); });
  await page.goto(BASE, { waitUntil: 'load' }); await page.waitForFunction(() => window.__hml && window.__hml()); await settle(page, 2500);
  check(ua ? 'analytics: a "bitdiscovery" scanner sends nothing (they were a quarter of build 32’s visitors)' : 'analytics: a real browser still sends its first-visit events', want ? sent.length > 0 : sent.length === 0, sent.length + ' sent');
  await page.context().close(); }
// with two crew the first game can't be lost, so it doesn't wait forever for a third hire after wave 2
{ const { page } = await newPage(browser, VIEWPORTS.se);
  await page.goto(BASE, { waitUntil: 'load' }); await page.waitForFunction(() => window.__hml && window.__hml() && window.__hml().waveActive, null, { timeout: 20000 });
  await page.evaluate(() => { const g = window.__hml(); g.gold += 200; build(g, 3, 'nan'); });
  await page.waitForFunction(() => { const g = window.__hml(); return g.wave >= 2 && !g.waveActive; }, null, { timeout: 120000 });
  const t0 = Date.now(); await page.waitForFunction(() => window.__hml().wave >= 3, null, { timeout: 25000 }).catch(() => {});
  const g = await page.evaluate(() => ({ wave: window.__hml().wave, towers: window.__hml().towers.filter(Boolean).length, guard: [6, 7, 5, 10].some(i => window.__hml().towers[i]) }));
  check('first game: with two crew and no third hire, a mate turns up on the guard pallet and the boss wave starts (a player sat 20 s and left)', g.wave >= 3 && g.towers === 3 && g.guard && Date.now() - t0 < 20000, JSON.stringify(g) + ' after ' + Math.round((Date.now() - t0) / 1000) + ' s');
  await page.context().close(); }
// ...but never while they're choosing who to hire
{ const { page } = await newPage(browser, VIEWPORTS.se);
  await page.goto(BASE, { waitUntil: 'load' }); await page.waitForFunction(() => window.__hml && window.__hml() && window.__hml().waveActive, null, { timeout: 20000 });
  await page.evaluate(() => { const g = window.__hml(); g.gold += 200; build(g, 3, 'nan'); });
  await page.waitForFunction(() => { const g = window.__hml(); return g.wave >= 2 && !g.waveActive; }, null, { timeout: 120000 }); await settle(page, 2500);
  const p = await page.evaluate(() => window.__hml().map.pads[6]); await tapCanvas(page, p[0], p[1]); await settle(page, 12000);
  const st = await page.evaluate(() => ({ sheet: !document.getElementById('sheet').hidden, wave: window.__hml().wave, towers: window.__hml().towers.filter(Boolean).length }));
  check('first game: with the hire sheet open, nothing starts or closes it (the timer only runs while they\u2019re idle)', st.sheet && st.wave === 2 && st.towers === 2, JSON.stringify(st));
  await page.context().close(); }
// level 2 for a newcomer: the coach points at the gate, then a pallet on the road monsters use, then keeps going between waves
{ const { ctx, page } = await newPage(browser, VIEWPORTS.se);
  const m = JSON.parse(fs.readFileSync(new URL('./fixtures/save-build30.json', import.meta.url))); m.settings.analytics = false; m.seenBuild = 99; m.wins = 1; m.runs = 1; m.tutDone = 1; m.toldDreamBtn = 1;
  await ctx.addInitScript(s => { if (sessionStorage.getItem('x')) return; sessionStorage.setItem('x', 1); localStorage.clear(); localStorage.setItem('hml.meta.v3', s); }, JSON.stringify(m));
  await page.goto(BASE, { waitUntil: 'load' }); await settle(page, 1300);
  await page.evaluate(() => document.querySelector('.level[data-map="1"]').click()); await settle(page, 400);
  await page.evaluate(() => document.getElementById('lvPlay').click()); await settle(page, 1500);
  const coach = () => page.evaluate(() => document.getElementById('coach').hidden ? '' : document.querySelector('#coach b').textContent);
  const c1 = await coach();
  const over = await page.evaluate(() => { const a = document.querySelector('#coach b').getBoundingClientRect(), h = document.getElementById('hud').getBoundingClientRect(); return a.top < h.bottom && a.bottom > h.top && a.left < h.right && a.right > h.left; }); await settle(page, 4500); const c2 = await coach();
  const pad = await page.evaluate(() => { const g = window.__hml(), c = document.getElementById('coach').getBoundingClientRect(), cv = document.querySelector('canvas').getBoundingClientRect(); const x = (c.left + c.width / 2 - cv.left) * W / cv.width; let best = -1, bd = 1e9; g.map.pads.forEach((p, i) => { const d = Math.abs(p[0] - x); if (d < bd) { bd = d; best = i; } }); return { short: g.map.P[1].pts ? null : null, i: best, x: Math.round(x) }; });
  const onLong = await page.evaluate(i => { const g = window.__hml(), p = g.map.pads[i]; const near = P => { for (let d = 0; d < P.len; d += 8) { const q = posOn(P, d); if (Math.hypot(q.x - p[0], q.y - p[1]) < 95) return true; } return false; }; return near(g.map.P[0]); }, pad.i);
  check('level 2: the gate hint hangs below the gate instead of covering the HUD', !over);
  check('level 2: the coach says to leave the gate shut, then points at a pallet beside the road monsters take', /LEAVE THE GATE SHUT/.test(c1) && /Hire crew/.test(c2) && onLong, JSON.stringify([c1, c2, pad]));
  await page.evaluate(() => { const g = window.__hml(); build(g, 4, 'chuck'); build(g, 5, 'nan'); startWave(g); });
  await page.waitForFunction(() => { const g = window.__hml(); return g.wave >= 1 && !g.waveActive; }, null, { timeout: 90000 }); await settle(page, 1500);
  const card = await page.$('#modalCard .dcard'); if (card) { await settle(page, 600); await card.click({ force: true }); await settle(page, 600); }
  await page.evaluate(() => { window.__hml().gold = 400; }); await settle(page, 3500);
  const c3 = await coach();
  check('level 2: between waves the coach points at the next hire or upgrade instead of going quiet', /Hire more crew|upgrade/i.test(c3), c3);
  // the gate says what tapping it did
  await page.evaluate(() => { const g = window.__hml(), gt = g.map.gate; const r = document.querySelector('canvas').getBoundingClientRect(); window.__gt = { x: r.left + gt.x * r.width / W, y: r.top + gt.y * r.height / H }; });
  const gt = await page.evaluate(() => window.__gt); await page.mouse.click(gt.x, gt.y); await settle(page, 400);
  const t = await page.$$eval('.toast', e => e.map(x => x.textContent).join(' | '));
  check('the paddock: tapping the gate says it now sends monsters the short way', /SHORT road/.test(t) && await page.evaluate(() => window.__hml().gate === 1), t);
  check('no page errors on level 2 with the coach', page.errors.length === 0, page.errors[0]);
  await ctx.close(); }
// ---------- build 33: levels 4-10, from a newcomer playtest ----------
// the four wave cliffs stay softened (bot, 40 runs each)
{ const out = [];
  for (const [id, w, max] of [['garden', 2, 1.6], ['lanes', 2, 1.6], ['woods', 1, 1.4], ['bigday', 3, 1.6]]) {   // 40 runs is a noisy sample (the same build reads 0.8-1.3); the cliffs these guard against were 2.2-3.3
    const mi = S.MAPS.findIndex(m => m.id === id); let lost = 0; for (let k = 0; k < 40; k++) lost += playLevel(S, mi, { seed: 900 + k, crew: 'auto' }).lost[w - 1] || 0;
    out.push({ id, w, avg: lost / 40, max }); }
  check('levels 5-8: no wave cliff (Beer Garden w2, Laneways w2, Fairy Ring Woods w1, Big Day w3 each well under the old 2.2-3.3 items lost)', out.every(o => o.avg < o.max), out.map(o => o.id + ' w' + o.w + ' ' + o.avg.toFixed(2)).join(', ')); }
const fix = JSON.parse(fs.readFileSync(new URL('./fixtures/save-build30.json', import.meta.url))); fix.settings.analytics = false; fix.seenBuild = 99;
const openSave = async (save) => { const { ctx, page } = await newPage(browser, VIEWPORTS.se);
  await ctx.addInitScript(x => { if (sessionStorage.getItem('x')) return; sessionStorage.setItem('x', 1); localStorage.clear(); localStorage.setItem('hml.meta.v3', x); }, JSON.stringify(save));
  await page.goto(BASE, { waitUntil: 'load' }); await settle(page, 1300); return { ctx, page }; };
// Heat: only on levels already won, and it can be switched off
{ const sv = JSON.parse(JSON.stringify(fix)); sv.heat = 5; sv.heatSeen = true; delete sv.heatOff; const un = S.MAPS.findIndex(m => !(sv.maps[m.id] && sv.maps[m.id].wins)), wonI = S.MAPS.findIndex(m => sv.maps[m.id] && sv.maps[m.id].wins);
  const { ctx, page } = await openSave(sv);
  const play = async i => { await page.evaluate(i => document.querySelector('.level[data-map="' + i + '"]').click(), i); await settle(page, 500); const row = await page.$eval('.heatrow', e => e.innerText).catch(() => ''); await page.evaluate(() => document.getElementById('lvPlay').click()); await settle(page, 900); const h = await page.evaluate(() => window.__hml().heat); await page.evaluate(() => { document.getElementById('menuBtn').click(); }); await settle(page, 300); await page.click('#quitBtn').catch(() => {}); await settle(page, 700); return { row, h }; };
  const a = await play(un), b = await play(wonI);
  check('heat: a level not won yet plays at its normal difficulty; a won one at the player’s Heat', a.h === 0 && b.h === 5 && /only applies to levels you/.test(a.row), JSON.stringify([a, b]));
  await page.evaluate(i => document.querySelector('.level[data-map="' + i + '"]').click(), wonI); await settle(page, 500);
  await page.click('#heatTog'); await settle(page, 400);
  const off = await page.evaluate(() => ({ off: window.__hmlSave.meta().heatOff, row: document.querySelector('.heatrow').innerText }));
  await page.evaluate(() => document.getElementById('lvPlay').click()); await settle(page, 900);
  check('heat: the level screen can turn it off (it said it could; nothing did), and then nothing heats up', off.off === true && /Heat is off/.test(off.row) && await page.evaluate(() => window.__hml().heat) === 0, JSON.stringify(off));
  check('no page errors with Heat', page.errors.length === 0, page.errors[0]); await ctx.close(); }
// chapter-1 levels with more than one entrance or fairy rings say so before you play them
{ const sv = JSON.parse(JSON.stringify(fix)); sv.wins = 5; for (const id of ['lanes', 'woods', 'bigday']) delete sv.maps[id];
  const { ctx, page } = await openSave(sv);
  await page.evaluate(() => document.querySelector('.level[data-map="5"]').click()); await settle(page, 500);
  const t5 = await page.$eval('.lvnew', e => e.textContent).catch(() => '');
  check('level screen: The Laneways says NEW: more than one entrance (chapter-1 levels never showed theirs)', /more than one entrance/.test(t5), t5);
  await ctx.close(); }
// a tap that lands as a bonus card pops up doesn't pick it; a real tap does
{ const sv = JSON.parse(JSON.stringify(fix)); const { ctx, page } = await openSave(sv);
  await page.evaluate(() => document.querySelector('.level[data-map="0"]').click()); await settle(page, 400); await page.evaluate(() => document.getElementById('lvPlay').click()); await settle(page, 1200);
  await page.evaluate(() => { const g = window.__hml(); g.gold = 9999; for (const i of [1, 2, 3, 4]) build(g, i, 'nan'); startWave(g); });
  await page.waitForFunction(() => !document.getElementById('modal').hidden && document.querySelector('#modalCard .dcard'), null, { timeout: 120000, polling: 16 });
  const r = await page.evaluate(() => { const b = document.querySelector('#modalCard .dcard').getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; });
  await page.mouse.click(r.x, r.y); await settle(page, 700);
  const early = await page.evaluate(() => ({ cards: window.__hml().cards.length, open: !document.getElementById('modal').hidden }));
  await page.mouse.click(r.x, r.y); await settle(page, 500);
  const late = await page.evaluate(() => ({ cards: window.__hml().cards.length, open: !document.getElementById('modal').hidden }));
  check('bonus cards: a tap the moment the cards pop up is ignored; a tap after that picks one', early.cards === 0 && early.open && late.cards === 1 && !late.open, JSON.stringify([early, late]));
  await ctx.close(); }
// new crew get a go, and "Up next" names whoever joins soonest
{ const sv = JSON.parse(JSON.stringify(fix)); sv.wins = 3; sv.crewMode = 'auto';
  const { ctx, page } = await openSave(sv);
  await page.evaluate(() => document.querySelector('.level[data-map="3"]').click()); await settle(page, 500);
  const crew = await page.$$eval('.crewstrip canvas', e => e.map(c => c.dataset.type));
  check('crew: DJ Brendo, who just joined, is in the next level’s recommended crew', crew.includes('dj'), crew.join(','));
  await ctx.close();
  const sv2 = JSON.parse(JSON.stringify(fix)); sv2.wins = 4; const o = await openSave(sv2);
  const goal = await o.page.evaluate(() => [...document.querySelectorAll('.goal')].map(g => g.innerText.replace(/\n+/g, ' ')).find(t => /joins in/.test(t)) || '');
  check('home: "Up next" names Banjo (joins in 1 win), not Big Kev (in 8)', /Banjo/.test(goal) && /joins in 1 win/.test(goal), goal);
  await o.ctx.close(); }
await browser.close();
console.log(results.every(Boolean) ? 'ALL PASS' : 'SOME FAILED');
process.exit(results.every(Boolean) ? 0 : 1);
