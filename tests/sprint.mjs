// The quality sprint's reliability and phone fixes (build 35), each found by profiling the live game on phone-sized
// screens. Usage: node tests/sprint.mjs   (needs node tests/serve.mjs 8081 running; HML_URL overrides)
import fs from 'fs';
import { launch, newPage, VIEWPORTS, BASE, settle } from './lib.mjs';
import { loadSim, readIndex } from './load-sim.mjs';
const results = []; const check = (name, ok, extra) => { results.push(!!ok); console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra ? '  (' + extra + ')' : '')); };
const b30 = JSON.parse(fs.readFileSync(new URL('./fixtures/save-build30.json', import.meta.url))); b30.settings.analytics = false; b30.seenBuild = 99; b30.heatOff = true;
const S = loadSim(readIndex());
const vet = () => { const m = Object.assign(S.defaultMeta(), { wins: 20 }); for (const k of S.SKILLS) m.xp[k] = 3000; return m; };

// ---------- simulation: the entertainment pass ----------
{ // a theft hands the thief to the renderer, so it can be seen running off
  const G = S.newRun(vet(), 5, 0, 'campaign'); S.startWave(G); G.spawnQ.length = 0; G.spawnQ.push({ type: 'rat', at: 1e9 }); G.enemies.length = 0;
  const e = S.spawn(G, 'rat', G.map.P[0].len - 3, 0); e.hp = e.maxHp = 9999; G.fxq.length = 0; const p0 = G.pile;
  for (let f = 0; f < 60 && G.pile === p0; f++) S.update(G, 1 / 60);
  const st = G.fxq.find(f => f.kind === 'steal');
  check('theft: the thief is passed to the renderer (it used to just vanish)', G.pile === p0 - 1 && st && st.ghost && st.ghost.type === 'rat' && !st.ghost.dead, JSON.stringify(st && { n: st.n, ghost: !!st.ghost }));
  // kills show gold, not skill XP
  const K = S.newRun(vet(), 5, 0, 'campaign'); K.gold = 1e5; S.build(K, 1, 'nan'); S.startWave(K); K.fxq.length = 0; const pops = [];
  for (let f = 0; f < 60 * 25 && K.stats.kills < 3; f++) { S.update(K, 1 / 60); pops.push(...K.fxq.filter(x => x.kind === 'pop').map(x => x.text)); K.fxq.length = 0; }
  check('kills: the label is the gold earned ("+5"), not "+12 Muttering" on every kill', K.stats.kills >= 3 && pops.some(t => /^\+\d+$/.test(t)) && !pops.some(t => /Muttering|Chucking/.test(t)), [...new Set(pops)].slice(0, 6).join(' | ')); }
{ // Kevin's two beats
  const mk = taster => { const G = S.newRun(taster ? S.defaultMeta() : vet(), 5, 0, 'campaign'); if (taster) { G.grace = true; S.shortFirstLevel(G); } S.startWave(G); G.spawnQ.length = 0; G.spawnQ.push({ type: 'rat', at: 1e9 }); G.enemies.length = 0; const k = S.spawn(G, 'kevin', 100, 0); return { G, k }; };
  const hit = (G, k, frac) => { k.hp = k.maxHp * frac + 1; G.events.length = 0; const n0 = G.enemies.length; S.damage(G, k, 2, { pierce: true }); return { says: G.events.filter(e => e.type === 'say').map(e => e.txt), spawned: G.enemies.length - n0 }; };
  const a = mk(false), a1 = hit(a.G, a.k, .66), a2 = hit(a.G, a.k, .33), a3 = hit(a.G, a.k, .2);
  check('kevin: he calls for backup at two-thirds and has a second line at one-third, once each', a1.says.join() === 'Lads! LADS!' && /NOW it.s weird/.test(a2.says.join()) && a3.says.length === 0, JSON.stringify([a1, a2, a3]));
  const b = mk(true), b1 = hit(b.G, b.k, .66), b2 = hit(b.G, b.k, .33);
  check('kevin: in the first game each beat brings one weak rat (his "embarrassed" trick is off there)', b1.spawned === 1 && b2.spawned === 1 && a1.spawned === 0, JSON.stringify([b1.spawned, b2.spawned, a1.spawned])); }
{ // the Long Nap can't stall: a wave that can't be finished sends the next one after 150 game-seconds
  const G = S.newRun(vet(), 5, 0, 'endless'); S.seedLongNap(G, S.weekKey()); S.startWave(G);
  let stuck = null; const hold = () => { for (const x of G.enemies) { x.hp = x.maxHp = 1e9; x.spd = 0; x.d = Math.min(x.d, 40); } };   // an unkillable, unmoving wave
  let forcedAt = null, gold0 = null; for (let f = 0; f < 60 * 200 && G.wave === 1; f++) { hold(); if (!G.spawnQ.length && gold0 == null) gold0 = G.gold; S.update(G, 1 / 60); if (G.wave === 2 && forcedAt == null) forcedAt = G.t; }
  const C = S.newRun(vet(), 5, 0, 'campaign'); S.startWave(C); for (let f = 0; f < 60 * 200 && C.wave === 1 && !C.over; f++) { for (const x of C.enemies) { x.hp = x.maxHp = 1e9; x.spd = 0; x.d = Math.min(x.d, 40); } S.update(C, 1 / 60); }
  check('long nap: a wave that can’t be finished sends the next one after ' + S.NAP_WAVE_LIMIT + ' game-seconds, with no early-call gold; campaign waves are left alone', G.wave === 2 && forcedAt > S.NAP_WAVE_LIMIT && forcedAt < S.NAP_WAVE_LIMIT + 5 && G.gold === gold0 && !(G.stats.early > 0) && C.wave === 1, 'forced at ' + (forcedAt && forcedAt.toFixed(1)) + ' s, campaign still on wave ' + C.wave); }

const browser = await launch();
const openWith = async (save, vp, opts) => { const { ctx, page } = await newPage(browser, vp || VIEWPORTS.se, opts || {});
  await ctx.addInitScript(s => { if (sessionStorage.getItem('x')) return; sessionStorage.setItem('x', 1); localStorage.clear(); localStorage.setItem('hml.meta.v3', s); }, JSON.stringify(save));
  await page.goto(BASE, { waitUntil: 'load' }); await settle(page, 1300); return { ctx, page }; };
const startLevel = async (page, i) => { await page.evaluate(i => document.querySelector('.level[data-map="' + i + '"]').click(), i); await settle(page, 400); await page.evaluate(() => document.getElementById('lvPlay').click()); await settle(page, 1200); };

// ---------- a bonus pick that was due survives closing the app ----------
{ const { ctx, page } = await openWith(b30);
  await startLevel(page, 0);
  await page.evaluate(() => { const g = window.__hml(); g.gold = 9999; for (const i of [1, 2, 3, 4]) build(g, i, 'nan'); startWave(g); });
  await page.waitForFunction(() => !document.getElementById('modal').hidden && document.querySelector('#modalCard .dcard'), null, { timeout: 120000 });
  const st0 = await page.evaluate(() => ({ wave: window.__hml().wave, cards: window.__hml().cards.length }));
  await page.reload({ waitUntil: 'load' }); await settle(page, 1300); await page.click('#contBtn', { force: true });
  const back = await page.waitForFunction(() => !document.getElementById('modal').hidden && document.querySelectorAll('#modalCard .dcard').length >= 3, null, { timeout: 6000 }).then(() => true).catch(() => false);
  check('saving: closing the app while the bonus cards are up brings the pick back on Continue (it used to be lost)', back && st0.cards === 0);
  if (back) { await settle(page, 900); await page.click('#modalCard .dcard', { force: true }); await settle(page, 600); }
  const st1 = await page.evaluate(() => ({ wave: window.__hml().wave, cards: window.__hml().cards.length }));
  await page.reload({ waitUntil: 'load' }); await settle(page, 1300); await page.click('#contBtn', { force: true }); await settle(page, 1500);
  const again = await page.evaluate(() => ({ modal: !document.getElementById('modal').hidden, cards: window.__hml().cards.length, wave: window.__hml().wave }));
  check('saving: once picked, the bonus isn’t offered a second time', st1.cards === 1 && st1.wave === st0.wave && !again.modal && again.cards === 1 && again.wave === st0.wave, JSON.stringify([st0, st1, again]));
  check('no page errors around the bonus pick', page.errors.length === 0, page.errors[0]);
  await ctx.close(); }
// ---------- the owed pick is the SAME pick (review: Continue used to re-roll it, as often as you liked) ----------
{ const { ctx, page } = await openWith(b30);
  await startLevel(page, 0);
  const offer = () => page.evaluate(() => ({ names: [...document.querySelectorAll('#modalCard .dcard .dtext')].map(e => e.innerText.split('\n')[0]).join(' | '), rr: (document.querySelector('#modalCard .reroll') || { textContent: '' }).textContent.replace(/[^0-9]/g, '') }));
  const cont = async () => { await page.reload({ waitUntil: 'load' }); await settle(page, 1300); await page.click('#contBtn', { force: true });
    const quick = await page.waitForFunction(() => !document.getElementById('modal').hidden && document.querySelectorAll('#modalCard .dcard').length >= 3, null, { timeout: 250 }).then(() => true).catch(() => false);
    await settle(page, 700); return quick; };
  await page.evaluate(() => { const g = window.__hml(); g.wave = 2; g.lastWaveCleared = 2; g.rerolls = 1; ev(g, 'waveEnd', { wave: 2, bonus: 10 }); });
  await page.waitForFunction(() => !document.getElementById('modal').hidden && document.querySelector('#modalCard .dcard'), null, { timeout: 8000 }); await settle(page, 300);
  const o0 = await offer(); const seen = [], quick = [];
  for (let k = 0; k < 4; k++) { quick.push(await cont()); seen.push(await offer()); }
  check('saving: Continue brings back the same three cards every time (it used to deal a fresh hand: free rerolls)', o0.names.split(' | ').length >= 3 && seen.every(o => o.names === o0.names), [o0.names, ...seen.map(o => o.names)].join('  //  '));
  check('saving: Aunty Val’s reroll is still there after Continue, and still only one', o0.rr === '1' && seen.every(o => o.rr === '1'), JSON.stringify([o0.rr, ...seen.map(o => o.rr)]));
  check('saving: the owed pick opens straight away on Continue, before Start wave can be tapped (it used to wait half a second)', quick.every(Boolean), JSON.stringify(quick));
  await page.evaluate(() => document.querySelector('#modalCard .reroll').click()); await settle(page, 500);
  const o1 = await offer(); await cont(); const o2 = await offer();
  check('saving: a used reroll stays used, and the rerolled hand is the one that comes back', o1.rr === '' && o2.rr === '' && o2.names === o1.names && o1.names.split(' | ').length >= 3, JSON.stringify([o1, o2]));
  check('no page errors around the saved offer', page.errors.length === 0, page.errors[0]);
  await ctx.close(); }
// ---------- a win can't be quit away in the pause before the results (review) ----------
{ const { ctx, page } = await openWith(b30);
  await startLevel(page, 0);
  const wins0 = await page.evaluate(() => window.__hmlSave.meta().wins);
  await page.evaluate(() => { const g = window.__hml(); g.wave = g.waveCount; g.waveActive = false; g.over = true; g.won = true; ev(g, 'over', { won: true }); }); await settle(page, 400);
  await page.evaluate(() => document.getElementById('menuBtn').click()); await settle(page, 300);
  const hadQuit = await page.evaluate(() => { const b = document.getElementById('quitBtn'); if (b) b.click(); return !!b; }); await settle(page, 1200);
  const after = await page.evaluate(() => ({ wins: window.__hmlSave.meta().wins, results: !!document.getElementById('againBtn'), home: !!document.querySelector('.level'), run: !!window.__hml() }));
  check('winning: "Save and quit" in the pause after the last kill still pays out and shows the results (the win used to be thrown away)', hadQuit && after.wins === wins0 + 1 && after.results && !after.home, JSON.stringify({ wins0, hadQuit, after }));
  await page.evaluate(() => document.getElementById('levelsBtn').click()); await settle(page, 900);
  const home = await page.evaluate(() => ({ home: !!document.querySelector('.level'), wins: window.__hmlSave.meta().wins, cont: !!document.getElementById('contBtn') }));
  check('winning: from those results Home works, the win is counted once, and no stale Continue is left', home.home && home.wins === wins0 + 1 && !home.cont, JSON.stringify(home));
  // ...and a run that isn't finished still just saves and goes home
  await startLevel(page, 0); await page.evaluate(() => document.getElementById('menuBtn').click()); await settle(page, 300); await page.evaluate(() => document.getElementById('quitBtn').click()); await settle(page, 900);
  const mid = await page.evaluate(() => ({ home: !!document.querySelector('.level'), cont: !!document.getElementById('contBtn'), wins: window.__hmlSave.meta().wins }));
  check('quitting an unfinished run still saves it and goes home', mid.home && mid.cont && mid.wins === wins0 + 1, JSON.stringify(mid));
  check('no page errors around quitting', page.errors.length === 0, page.errors[0]);
  await ctx.close(); }
// ---------- from the side-by-side playtest against build 34 ----------
{ const { ctx, page } = await openWith(b30);
  await startLevel(page, 0);
  // tips low on the board, the theft count at the top, and neither on the entrance
  await page.evaluate(() => { const g = window.__hml(); startWave(g); g.enemies.length = 0; g.spawnQ.length = 0; g.spawnQ.push({ type: 'rat', at: 1e9 }); ev(g, 'dreamReady'); g.stats.waveLost[g.wave - 1] = 2; ev(g, 'stolen', { n: 1 }); }); await settle(page, 400);
  const tp = await page.evaluate(() => { const st = document.getElementById('stage').getBoundingClientRect(), f = sel => { const t = document.querySelector(sel); if (!t) return null; const r = t.getBoundingClientRect(); return { txt: t.textContent.slice(0, 30), top: (r.top - st.top) / st.height, bottom: (r.bottom - st.top) / st.height }; }; return { tip: f('#toasts .toast'), theft: f('#toastsTop .toast'), tipOpacity: +getComputedStyle(document.getElementById('toasts')).opacity }; });
  check('toasts: a tip sits low on the board, clear of the entrance and the next-wave label (at the top it hid them and sat on level 2’s gate coach)', tp.tip && /dream is ready/.test(tp.tip.txt) && tp.tip.top > .55 && tp.tip.bottom < .9, JSON.stringify(tp.tip));
  check('toasts: the theft count is the one toast at the top', tp.theft && /nicked/.test(tp.theft.txt) && tp.theft.bottom < .3, JSON.stringify(tp.theft));
  await settle(page, 2100); const backOp = await page.evaluate(() => +getComputedStyle(document.getElementById('toasts')).opacity);
  check('toasts: tips step aside while a theft plays out in front of Gary, then come back', tp.tipOpacity < .1 && backOp > .9, JSON.stringify([tp.tipOpacity, backOp]));
  // a rush of thefts is one label
  const labels = await page.evaluate(async () => { const g = window.__hml(); for (let i = 0; i < 5; i++) { fx(g, 'steal', { n: 1 }); await new Promise(requestAnimationFrame); await new Promise(requestAnimationFrame); } await new Promise(requestAnimationFrame); return window.__hmlFx().pops.filter(t => /ITEM/.test(t)); });
  check('theft: five thefts in a rush make one "-5 ITEMS!" label (they used to smear into a pile of "-1 ITEM!")', labels.length === 1 && labels[0] === '-5 ITEMS!', JSON.stringify(labels));
  // one bubble per speaker
  const bub = await page.evaluate(async () => { const g = window.__hml(); ev(g, 'say', { x: 200, y: 300, txt: 'first line', dur: 3 }); ev(g, 'say', { x: 60, y: 120, txt: 'someone else', dur: 3 }); await new Promise(r => setTimeout(r, 300)); ev(g, 'say', { x: 204, y: 296, txt: 'second line', dur: 3 }); await new Promise(r => setTimeout(r, 300)); return window.__hmlFx().bubbles; });
  check('bubbles: a new line from the same speaker replaces the old one; other speakers keep theirs', bub.includes('second line') && !bub.includes('first line') && bub.includes('someone else'), JSON.stringify(bub));
  // Gary doesn't mutter in his sleep once the run is over
  const mut = await page.evaluate(async () => { const g = window.__hml(), m = window.__hmlSave.meta(); delete m.toldSpoon; g.over = true; ev(g, 'stolen', { n: 1 }); await new Promise(r => setTimeout(r, 300)); const r = { spoon: m.toldSpoon, bubbles: window.__hmlFx().bubbles }; g.over = false; return r; });
  check('gary: no sleepy mutter after the run is over (it used to pop up under his waking line)', !mut.spoon, JSON.stringify(mut));
  // a pick that's owed comes before the next wave, and only once
  await page.evaluate(() => { const g = window.__hml(); g.enemies.length = 0; g.spawnQ.length = 0; g.waveActive = false; g.wave = 2; g.lastWaveCleared = 2; ev(g, 'waveEnd', { wave: 2, bonus: 10 }); });
  await page.evaluate(() => new Promise(requestAnimationFrame)); await page.evaluate(() => new Promise(requestAnimationFrame));
  const early = await page.evaluate(() => { document.getElementById('startBtn').click(); const g = window.__hml(); return { modal: !document.getElementById('modal').hidden && document.querySelectorAll('#modalCard .dcard').length, waveActive: g.waveActive, wave: g.wave }; });
  await settle(page, 900); await page.evaluate(() => document.querySelector('#modalCard .dcard').click()); await settle(page, 1200);
  const once = await page.evaluate(() => ({ modal: !document.getElementById('modal').hidden, cards: window.__hml().cards.length, due: !!window.__hml().draftDue }));
  check('bonus pick: tapping Start wave while a pick is owed opens the pick instead of skipping it', early.modal >= 3 && !early.waveActive && early.wave === 2, JSON.stringify(early));
  check('bonus pick: and it is offered once, not again when its timer fires', !once.modal && once.cards === 1 && !once.due, JSON.stringify(once));
  // "Tap Start wave" tips leave when the wave starts
  await page.evaluate(() => document.getElementById('menuBtn').click()); await settle(page, 300); await page.evaluate(() => document.getElementById('quitBtn').click()); await settle(page, 900);
  await page.click('#contBtn', { force: true }); await settle(page, 600);
  const t0 = await page.evaluate(() => [...document.querySelectorAll('.toast')].map(t => t.textContent).join(' | '));
  await page.evaluate(() => document.getElementById('startBtn').click()); await settle(page, 250);
  const t1 = await page.evaluate(() => ({ toasts: [...document.querySelectorAll('.toast')].map(t => t.textContent).join(' | '), waveActive: window.__hml().waveActive }));
  check('toasts: "Tap Start wave when ready" goes the moment the wave starts (it used to hang over the fight)', /Start wave when ready/.test(t0) && t1.waveActive && !/Start wave/.test(t1.toasts), JSON.stringify([t0, t1]));
  check('no page errors in the playtest fixes', page.errors.length === 0, page.errors[0]);
  await ctx.close(); }
// the Dream coach waits until the Dream would hit something
{ const sv = JSON.parse(JSON.stringify(b30)); sv.wins = 2; delete sv.toldDreamBtn; const { ctx, page } = await openWith(sv);
  await startLevel(page, 0);
  await page.evaluate(() => { const g = window.__hml(); g.gold = 0; startWave(g); g.enemies.length = 0; g.spawnQ.length = 0; g.spawnQ.push({ type: 'rat', at: 1e9 }); const e = spawn(g, 'rat', 30, 0); e.hp = e.maxHp = 1e6; e.spd = 0; g.meter = 100; }); await settle(page, 900);
  const far = await page.evaluate(() => { const c = document.getElementById('coach'); return { ready: canDream(window.__hml()), dream: window.__hml().dream, coach: c.hidden ? '' : c.textContent }; });
  await page.evaluate(() => { const g = window.__hml(), e = g.enemies[0]; e.d = e.P.len - 90; }); await settle(page, 900);
  const near = await page.evaluate(() => { const c = document.getElementById('coach'); return c.hidden ? '' : c.textContent; });
  check('dream coach: "TRY THIS!" waits until a monster is near Gary (it used to fire at the entrance, and the swing hit nothing)', far.ready && !/TRY THIS/.test(far.coach) && /TRY THIS/.test(near), JSON.stringify({ far, near }));
  await ctx.close(); }
// ---------- Gary's Dream respects "Screen shake: off" (review) ----------
{ const peak = async shakeOn => { const save = JSON.parse(JSON.stringify(b30)); save.settings.shake = shakeOn; const { ctx, page } = await openWith(save);
    await startLevel(page, 0);
    const r = await page.evaluate(async () => { const g = window.__hml(); startWave(g); for (let i = 0; i < 3; i++) spawn(g, 'rat', 60 + i * 20, 0); g.meter = 100; const fired = unleash(g); let top = 0, flash = 0;
      const t0 = performance.now(); while (performance.now() - t0 < 700) { await new Promise(requestAnimationFrame); const p = window.__hmlFx(); top = Math.max(top, p.shake); flash = Math.max(flash, p.flash); } return { fired, top, flash }; });
    await ctx.close(); return r; };
  const off = await peak(false), on = await peak(true);
  check('dream: with "Screen shake" off the Dream doesn’t shake the board (it ignored the setting); the flash stays, and with it on it still shakes', off.fired && on.fired && off.top === 0 && off.flash > 0 && on.top >= 6, JSON.stringify({ off, on })); }

// ---------- picture quality comes back up between levels ----------
{ const { ctx, page } = await openWith(b30, Object.assign({}, VIEWPORTS.se, { deviceScaleFactor: 2 }));
  await startLevel(page, 0);
  const q0 = await page.evaluate(() => { const c = document.querySelector('canvas'); const a = window.__hmlQuality(); const w0 = c.width; const b = window.__hmlQuality(3); return { a, b, w0, w3: c.width }; });
  check('quality: a struggling phone drops to half-rate drawing at lower resolution (unchanged)', q0.a.quality === q0.a.base && q0.b.halfDraw && q0.b.dprCap === 1.5 && q0.w3 < q0.w0, JSON.stringify(q0));
  await page.evaluate(() => { document.getElementById('menuBtn').click(); }); await settle(page, 300); await page.click('#quitBtn'); await settle(page, 700);
  await startLevel(page, 1); const q1 = await page.evaluate(() => window.__hmlQuality());
  await page.evaluate(() => { document.getElementById('menuBtn').click(); }); await settle(page, 300); await page.click('#quitBtn'); await settle(page, 700);
  await startLevel(page, 1); const q2 = await page.evaluate(() => window.__hmlQuality());
  await page.evaluate(() => { document.getElementById('menuBtn').click(); }); await settle(page, 300); await page.click('#quitBtn'); await settle(page, 700);
  await startLevel(page, 1); const q3 = await page.evaluate(() => ({ q: window.__hmlQuality(), w: document.querySelector('canvas').width }));
  await startLevel(page, 1).catch(() => {});
  check('quality: each new level tries one stage better, back to full (it used to stay degraded all session)', q1.quality === 2 && !q1.halfDraw && q2.quality === 1 && q2.dprCap === 2 && q3.q.quality === q3.q.base && q3.w === q0.w0, JSON.stringify([q1, q2, q3]));
  await ctx.close(); }

// ---------- the smallest phones ----------
{ const { ctx, page } = await openWith(b30, { name: '320', viewport: { width: 320, height: 568 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, userAgent: VIEWPORTS.se.userAgent });
  await startLevel(page, 2);
  await page.evaluate(() => { window.__hml().gold = 4534; }); await settle(page, 500);
  const hud = await page.evaluate(() => { const w = document.getElementById('wave'), m = document.getElementById('menuBtn').getBoundingClientRect(); return { text: w.textContent, cut: w.scrollWidth - w.clientWidth, menu: Math.round(Math.min(m.width, m.height)), wide: document.documentElement.scrollWidth - innerWidth }; });
  check('320 px wide: the wave label fits with four-digit gold (it was cut to "W…"), nothing scrolls sideways, the menu button is 40 px', hud.cut <= 0 && /Wave 1\/8/.test(hud.text) && hud.wide <= 0 && hud.menu >= 40, JSON.stringify(hud));
  const sel = await page.evaluate(() => ['hud', 'bar', 'stage'].map(id => { const cs = getComputedStyle(document.getElementById(id)); return cs.userSelect || cs.webkitUserSelect; }).join());
  check('a long press on the HUD, board or buttons can’t select text', sel === 'none,none,none', sel);
  const dis = await page.evaluate(() => { startWave(window.__hml()); return new Promise(r => setTimeout(() => { const b = document.getElementById('startBtn'); r({ disabled: b.disabled, op: +getComputedStyle(b).opacity }); }, 400)); });
  check('the wave counter on the greyed Start button is readable (opacity .62, was .5)', dis.disabled && dis.op >= .6, JSON.stringify(dis));
  await ctx.close(); }

// ---------- the entertainment pass on screen ----------
{ const sv = JSON.parse(JSON.stringify(b30)); delete sv.toldSpoon; const { ctx, page } = await openWith(sv);
  await startLevel(page, 0);
  await page.evaluate(() => { const g = window.__hml(); startWave(g); g.spawnQ.length = 0; g.spawnQ.push({ type: 'rat', at: 1e9 }); g.enemies.length = 0; for (const off of [6, 40, 80]) { const e = spawn(g, 'rat', g.map.P[0].len - off, 0); e.hp = e.maxHp = 9999; } });
  await page.waitForFunction(() => window.__hml().pile <= window.__hml().pileMax - 3, null, { timeout: 20000 }); await settle(page, 400);
  const th = await page.evaluate(() => { const t = [...document.querySelectorAll('.toast')], st = document.getElementById('stage').getBoundingClientRect(); return { n: t.filter(x => /nicked/.test(x.textContent)).length, text: (t.find(x => /nicked/.test(x.textContent)) || {}).textContent, top: document.querySelector('#toastsTop .toast') ? (document.querySelector('#toastsTop .toast').getBoundingClientRect().top - st.top) / st.height : 1, spoon: window.__hmlSave.meta().toldSpoon }; });
  check('theft: three thefts make one running count, not three stacked toasts, and it sits at the top of the board', th.n === 1 && /^3 items nicked this wave/.test(th.text || '') && th.top < .3, JSON.stringify(th));
  check('theft: Gary’s one-off "not me good spoon" line is used up after the first theft on a save', th.spoon === 1);
  // the boss bar is a slim strip at the top, not over Gary
  await page.evaluate(() => { const g = window.__hml(); g.enemies.length = 0; spawn(g, 'kevin', 60, 0); }); await settle(page, 900);
  const bb = await page.evaluate(() => { const b = document.getElementById('bossbar'), r = b.getBoundingClientRect(), st = document.getElementById('stage').getBoundingClientRect(); return { shown: !b.hidden, top: (r.top - st.top) / st.height, h: Math.round(r.height), name: document.getElementById('bossname').textContent }; });
  check('boss bar: a slim strip along the top edge of the board (it used to cover Gary and the pile)', bb.shown && bb.top < .05 && bb.h <= 22 && /Kevin/.test(bb.name), JSON.stringify(bb));
  check('no page errors in the theft and boss scenes', page.errors.length === 0, page.errors[0]);
  await ctx.close(); }
{ // first game: the coach suggests Marg, with its label on the glowing card; then "Boss next!" fits the HUD
  const { page } = await newPage(browser, VIEWPORTS.se);
  await page.goto(BASE, { waitUntil: 'load' }); await page.waitForFunction(() => window.__hml && window.__hml());
  let card = null;
  for (let i = 0; i < 120 && !card; i++) { await settle(page, 250);
    card = await page.evaluate(() => { const m = document.querySelector('#sheet .bcard.coachme'); return m ? { who: m.dataset.build, label: m.dataset.coach, after: getComputedStyle(m, '::after').content, labelTop: parseFloat(getComputedStyle(m, '::after').top), chipTop: m.querySelector('.kchip') ? m.querySelector('.kchip').getBoundingClientRect().top - m.getBoundingClientRect().top : 0, oncard: document.getElementById('coach').classList.contains('oncard'), bubble: getComputedStyle(document.getElementById('coach')).visibility } : null; });
    if (card) break;
    const p = await page.evaluate(() => { const c = document.getElementById('coach'); if (c.hidden) return null; const r = c.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + (c.classList.contains('ring') ? 30 : r.height + 18) }; });
    if (p) await page.mouse.click(p.x, p.y); }
  check('first game: the second hire the coach suggests is Big Marg, and the label rides on her glowing card', card && card.who === 'bonk' && /Try Big Marg!/.test(card.label) && /Try Big Marg!/.test(card.after) && card.oncard && card.bubble === 'hidden', JSON.stringify(card));
  check('first game: the label sits on the card’s top edge, clear of the trait pills it used to cover', card && card.labelTop < 0 && card.chipTop > 30, JSON.stringify(card && { labelTop: card.labelTop, chipTop: card.chipTop }));
  await page.evaluate(() => { const g = window.__hml(); g.wave = g.waveCount - 1; g.waveActive = false; g.enemies.length = 0; g.spawnQ.length = 0; }); await settle(page, 500);
  const hud = await page.evaluate(() => { const w = document.getElementById('wave'); return { text: w.textContent, cut: w.scrollWidth - w.clientWidth }; });
  check('HUD: before the last wave it says "Boss next!" and fits ("Wave 2/3 · bos…" was cut off)', hud.text === 'Boss next!' && hud.cut <= 0, JSON.stringify(hud));
  await page.context().close(); }
{ // winning: Gary wakes with one of several lines, and the results quote matches what he said
  const { ctx, page } = await openWith(b30); await startLevel(page, 0);
  await page.evaluate(() => { const g = window.__hml(); g.wave = g.waveCount; g.won = true; g.over = true; ev(g, 'over', { won: true }); });
  await page.waitForFunction(() => !document.getElementById('modal').hidden, null, { timeout: 15000 }); await settle(page, 1200);
  if (await page.$('#revOk')) { await settle(page, 900); await page.click('#revOk', { force: true }); await settle(page, 1500); }
  const q = await page.evaluate(() => ({ quote: (document.querySelector('#modalCard .rsub q') || {}).textContent, said: window.__hml()._wake }));
  check('winning: the results quote is whatever Gary said waking up (it was always "Did I miss anything?")', q.quote && q.quote === q.said && q.quote.length > 5, JSON.stringify(q));
  await ctx.close(); }

// ---------- reduced motion ----------
{ const { ctx, page } = await openWith(b30, VIEWPORTS.se, { reducedMotion: 'reduce' });
  const loops = await page.evaluate(() => [...document.querySelectorAll('*')].filter(el => { const cs = getComputedStyle(el); return cs.animationName !== 'none' && cs.animationIterationCount === 'infinite'; }).map(el => el.className || el.id || el.tagName).slice(0, 5));
  check('reduced motion: nothing on the home screen loops forever (the gift used to keep wiggling)', loops.length === 0, loops.join(', '));
  await ctx.close(); }
await browser.close();
console.log(results.every(Boolean) ? 'ALL PASS' : 'SOME FAILED');
process.exit(results.every(Boolean) ? 0 : 1);
