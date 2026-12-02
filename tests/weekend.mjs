// Gary's Long Weekend: six stops, one pile, relics that combine. Simulation checks first, then the screens in a real
// browser. How hard it is gets measured separately: node tests/weekend-sim.mjs (a few minutes).
// Usage: node tests/weekend.mjs   (the browser part needs node tests/serve.mjs 8081 running; HML_URL overrides)
import fs from 'fs';
import { loadSim, readIndex } from './load-sim.mjs';
import { launch, newPage, VIEWPORTS, BASE, settle } from './lib.mjs';
import { playWeekend, vetMeta } from './weekend-sim.mjs';
const results = []; const check = (name, ok, extra) => { results.push(!!ok); console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra ? '  (' + extra + ')' : '')); };
const S = loadSim(readIndex());
const vet = () => { const m = Object.assign(S.defaultMeta(), { wins: 20 }); for (const k of S.SKILLS) m.xp[k] = 3000; return m; };
const WEEK = 20261130;

// ---------- the route ----------
{ const r1 = S.weekendRoute(WEEK), r2 = S.weekendRoute(WEEK), others = [7, 14, 21, 28].map(d => S.weekendRoute(WEEK + d).join());
  check('route: the same six levels for everyone in a week, two from each chapter, none twice', r1.join() === r2.join() && new Set(r1).size === 6 && r1.map(i => S.MAPS[i].chapter || 1).join() === '1,1,2,2,3,3' && !r1.includes(0), r1.map(i => S.MAPS[i].id).join(','));
  check('route: changes from week to week', others.some(o => o !== r1.join()));
  const all = []; for (let k = 0; k < 60; k++) all.push(...S.weekendRoute(WEEK + 7 * k).map(i => S.MAPS[i].id));
  check('route: never Sink, Scrap or the finale (they ended most weekends whatever the crew)', !all.some(id => ['sink', 'scrap', 'eclipse'].includes(id))); }

// ---------- a stop ----------
{ const G = S.startWeekend(vet(), 5, WEEK), w = G.map.waves;
  const boss = w[w.length - 1].some(g => S.ENEMIES[g.t] && S.ENEMIES[g.t].boss);
  check('stop: five of the level’s own waves, ending with its boss wave, numbered as in the level', G.waveCount === 5 && G.waveList[0] === w[0] && G.waveList[4] === w[w.length - 1] && boss && G.waveNo.join() === [1, Math.round((w.length - 1) * .3) + 1, Math.round((w.length - 1) * .55) + 1, w.length - 1, w.length].join(), G.waveNo.join());
  // the last wave's monsters are as tough as in the level itself
  const C = S.newRun(vet(), 5, G.mapIdx, 'campaign'); C.wave = w.length; G.wave = 5;
  const eW = S.spawn(G, 'rat', 0, 0), eC = S.spawn(C, 'rat', 0, 0);
  check('stop: a stop’s last wave has the level’s last-wave monster health (times the stop’s ramp)', Math.abs(eW.maxHp / eC.maxHp - S.WEEKEND.hp[0]) < .02, eW.maxHp + ' vs ' + eC.maxHp);
  check('stop: monsters get tougher at every stop', S.WEEKEND.hp.every((h, i) => i === 0 || h > S.WEEKEND.hp[i - 1])); }

// ---------- between stops ----------
{ const m = vet(), G = S.startWeekend(m, 5, WEEK); G.gold = 1e5; S.build(G, 1, 'nan'); S.build(G, 2, 'chuck'); G.gold = 333; G.pile = 6; G.won = true; G.over = true; G.stats.kills = 50;
  const offers = S.relicOffers(G.wk, m);
  check('relics: three different offers, none of them locked yet', offers.length === 3 && new Set(offers).size === 3 && offers.every(id => !S.RELICS.find(r => r.id === id).unlock), offers.join(','));
  check('relics: a relic that wasn’t offered is refused', S.nextLeg(G, S.RELICS.find(r => !offers.includes(r.id)).id, 9) === null);
  const N = S.nextLeg(G, offers[0], 9);
  const base = S.weekendLeg(m, 1, Object.assign({}, N.wk, { gold: 0 })).gold;
  check('next stop: the pile carries over with 2 back; half the unspent gold comes along; crew don’t', N && N.wk.leg === 1 && N.pile === 8 && N.gold === base + 167 && N.towers.every(t => !t) && N.wk.relics[0] === offers[0], N && JSON.stringify({ pile: N.pile, gold: N.gold, base }));
  check('next stop: kills, loot and XP keep adding up across the weekend', N.stats === G.stats && N.stats.kills === 50 && N.xp === G.xp && N.stats.waveLost.length === 0);
  const L = S.startWeekend(m, 5, WEEK); L.wk.leg = 5; L.won = true; L.over = true;
  const U = S.startWeekend(m, 5, WEEK); U.over = true; U.won = false;
  check('next stop: none after Monday, and none after a lost stop', S.nextLeg(L, S.relicOffers(L.wk, m)[0], 1) === null && S.nextLeg(U, offers[0], 1) === null); }

// ---------- from a code review of the first version ----------
{ const m = vet(); for (const k of S.SKILLS) m.xp[k] = 100; const G = S.startWeekend(m, 5, WEEK); G.xp.chucking = 5000; G.won = true; G.over = true;
  const N = S.nextLeg(G, S.relicOffers(G.wk, m)[0], 9), L = S.levelInfo(5100).L; N.events.length = 0; S.update(N, .6);
  check('next stop: skill levels gained this weekend carry on (no repeat "Level up!" at every stop)', N.runL.chucking === L && Math.abs(N.skillMult.chucking - (1 + .03 * (L - 1))) < 1e-9 && !N.events.some(e => e.type === 'levelUp'), N.runL.chucking + ' vs ' + L);
  const B = S.startWeekend(m, 5, WEEK); B.bossKills = 3; B.bossKilled = 'kevin'; B.wave = 2;
  const RB = S.restoreRun(m, JSON.parse(JSON.stringify(S.snapshot(B))));
  check('saving: boss kills made earlier in a stop survive Continue (they pay rocks, shards and Gary XP)', RB.bossKills === 3 && RB.bossKilled === 'kevin');
  const E = S.startWeekend(m, 5, WEEK); E.wave = 3; E.lastWaveCleared = 1; E.over = true; E.won = false;
  check('scoring: a wave called early and then lost isn\u2019t counted as cleared', S.weekendProgress(E).waves === 1); }

// ---------- relics and pairs ----------
{ const m = vet(); const mk = ids => S.weekendLeg(m, 3, { week: WEEK, route: S.weekendRoute(WEEK), leg: 2, relics: ids, pile: 4, gold: 0, t: 0, bossKills: 0 });
  const base = mk([]), esky = mk(['esky']), beach = mk(['thongs', 'zinc']), hoist = mk(['hoist']);
  check('relics: each one changes what it says (Esky: kills pay 30% more)', Math.abs(esky.mods.goldMult / base.mods.goldMult - 1.3) < 1e-9);
  // bonus cards used to undo relics: Sticky Fingers set loot speed and snatch pay outright, Gary Snores replaced the Mozzie Coil
  const tw = mk(['towel']), sf = S.CARDS.find(c => c.id === 'magnet'); const tw0 = { a: tw.mods.autoMult, g: tw.mods.snatchGold }; sf.apply(tw);
  check('relics: Sticky Fingers adds to the Beach Towel instead of undoing it', tw.mods.autoMult <= tw0.a && tw.mods.snatchGold === tw0.g + 15, JSON.stringify([tw0, tw.mods.autoMult, tw.mods.snatchGold]));
  const coil = mk(['coil']); S.CARDS.find(c => c.id === 'snore').apply(coil);
  check('relics: the Mozzie Coil stacks with Gary Snores (it did nothing next to it)', coil.coil === .3 && coil.mods.snore === .35);
  const cold = mk(['esky', 'stubby']); S.startWave(cold); for (let f = 0; f < 60 * 8 && !cold.enemies.length; f++) S.update(cold, 1 / 60); const tip = cold.enemies.find(x => !x.boss);
  check('relics: Stubby Holder makes Cold Ones\u2019 tipsy last longer (it was a fixed 6 seconds)', tip && tip.tipsy > 6 * 1.3, tip && tip.tipsy.toFixed(2));
  check('relics: a pair combines (Thongs + Zinc Cream = Beach Mode: 10% faster twice; +2 pile)', Math.abs(beach.mods.fireRate / base.mods.fireRate - 1.21) < 1e-9 && beach.pileMax === base.pileMax + 2 && S.relicCombos(['thongs', 'zinc'])[0].id === 'beach');
  S.applyDeep(hoist);
  check('relics: Hills Hoist survives the dream being swapped (it changes the base charge rate)', Math.abs(hoist.chargeMult / base.chargeMult - 1.2) < 1e-9);
  check('relics: every relic and pair applies without error and has a name and description', S.RELICS.every(r => { const g = mk([r.id]); return r.name && r.desc && r.icon && g; }) && S.RELIC_COMBOS.every(c => { const g = mk([c.a, c.b]); return c.name && c.desc && S.RELICS.find(r => r.id === c.a) && S.RELICS.find(r => r.id === c.b) && g; })); }

// ---------- unlocks, saving, scoring ----------
{ const m = vet(); m.weekend = { bestLeg: 0 };
  check('unlocks: later relics only turn up once you’ve got that far (Saturday, Sunday, the whole weekend)', !S.relicPool(m).some(r => r.unlock) && (m.weekend.bestLeg = 3, S.relicPool(m).filter(r => r.unlock).length === 2) && (m.weekend.bestLeg = 7, S.relicPool(m).length === S.RELICS.length));
  m.weekend = { bestLeg: 0 };
  // play into stop 3, save between waves, restore
  const G = S.weekendLeg(m, 7, { week: WEEK, route: S.weekendRoute(WEEK), leg: 2, relics: ['esky', 'stubby'], pile: 9, gold: 0, t: 500, bossKills: 2 }); G.gold = 1e5; S.build(G, 1, 'nan'); G.wave = 2; G.gold = 412;
  const R = S.restoreRun(m, JSON.parse(JSON.stringify(S.snapshot(G))));
  check('saving: a weekend saved mid-stop comes back on the same stop, route, relics, waves and toughness', R.mode === 'weekend' && R.wk.leg === 2 && R.wk.relics.join() === 'esky,stubby' && R.waveCount === 5 && R.waveNo.join() === G.waveNo.join() && R.wave === 2 && R.gold === 412 && R.pile === G.pile && Math.abs(R.mods.enemyHp - G.mods.enemyHp) < 1e-9 && R.mods.shoutRound === 1 && R.towers[1] && R.towers[1].type === 'nan');
  // lose on stop 3 after clearing two waves of it
  const wins0 = m.wins, runs0 = m.runs; G.over = true; G.won = false; G.wave = 3; G.lastWaveCleared = 2; G.waveActive = false;
  const r = S.finishRun(G);
  check('scoring: two stops and two waves of the third is a score of 22, "Saturday, wave 2"', r.weekend && r.weekend.legs === 2 && r.weekend.waves === 2 && r.weekend.score === 22, JSON.stringify(r.weekend));
  check('scoring: the weekend isn’t a campaign win, but it is a run; rocks pay 25 a stop', m.wins === wins0 && m.runs === runs0 + 1 && r.rk.weekend === 50);
  check('unlocks: reaching Saturday remembers it, so Pool Noodle and Mozzie Coil can turn up next time', m.weekend.bestLeg === 3 && r.weekend.unlocked.join() === 'noodle,coil' && m.weekend.week[String(WEEK)] === 22, JSON.stringify(m.weekend)); }

// a whole weekend: not a campaign win either, pays the clear bonus, and finds the Golden Thong
{ const m = vet(); m.weekend = { bestLeg: 6 }; const wins0 = m.wins;
  const G = S.weekendLeg(m, 7, { week: WEEK, route: S.weekendRoute(WEEK), leg: 5, relics: [], pile: 5, gold: 0, t: 0, bossKills: 0 }); G.over = true; G.won = true; G.wave = 5;
  const r = S.finishRun(G);
  check('a whole weekend: score 60, +250 rocks (25 a stop and 100), still not a campaign win, and the Golden Thong turns up', r.weekend.cleared && r.weekend.score === 60 && r.rk.weekend === 250 && m.wins === wins0 && m.weekend.clears === 1 && r.weekend.unlocked.join() === 'golden', JSON.stringify(r.weekend)); }

// ---------- it gets harder, and a better crew gets further ----------
{ const n = [], x = []; for (let k = 0; k < 4; k++) { n.push(playWeekend(S, vetMeta(S, 'new'), WEEK + 7 * k, 300 + k).legs); x.push(playWeekend(S, vetMeta(S, 'maxed'), WEEK + 7 * k, 300 + k).legs); }
  const avg = a => a.reduce((p, q) => p + q, 0) / a.length;
  check('difficulty: a maxed crew gets further than a new one (bot, 4 weekends each)', avg(x) > avg(n) && avg(n) < 6, 'new ' + n.join(',') + ' vs maxed ' + x.join(',')); }

// ---------- the screens ----------
const b30 = JSON.parse(fs.readFileSync(new URL('./fixtures/save-build30.json', import.meta.url))); b30.settings.analytics = false; b30.seenBuild = 99;
const browser = await launch();
const openWith = async (save, vp) => { const { ctx, page } = await newPage(browser, vp || VIEWPORTS.se);
  await ctx.addInitScript(s => { if (sessionStorage.getItem('x')) return; sessionStorage.setItem('x', 1); localStorage.clear(); localStorage.setItem('hml.meta.v3', s); }, JSON.stringify(save));
  await page.goto(BASE, { waitUntil: 'load' }); await settle(page, 1300); return { ctx, page }; };
{ const res = [];
  for (const wins of [2, 4, 9]) { const { ctx, page } = await openWith(Object.assign({}, b30, { wins })); res.push(await page.evaluate(() => { const b = document.getElementById('weekendBtn'); return b ? (b.disabled ? 'locked' : 'open') : 'none'; })); await ctx.close(); }
  check('home: no Long Weekend button before 3 wins, a locked teaser at 3-5, open from 6', res.join() === 'none,locked,open', res.join()); }
{ const { ctx, page } = await openWith(b30);
  const g = () => page.evaluate(() => { const g = window.__hml(); return g && { mode: g.mode, leg: g.wk && g.wk.leg, wave: g.wave, waves: g.waveCount, pile: g.pile, gold: Math.round(g.gold), relics: g.wk ? g.wk.relics.join() : '', hud: document.getElementById('wave').textContent }; });
  await page.click('#weekendBtn'); await settle(page, 500);
  const intro = await page.innerText('#modalCard');
  check('intro: the route for this week, the rules, and a start button', (await page.$$('.wkroute li')).length === 6 && /pile carries over/.test(intro) && /relic/.test(intro) && !!(await page.$('#wkPlay')));
  await page.click('#wkPlay'); await settle(page, 900);
  const s1 = await g();
  check('stop 1: Friday arvo, five waves, says so in the corner', s1.mode === 'weekend' && s1.leg === 0 && s1.waves === 5 && /^Fri arvo/.test(s1.hud), JSON.stringify(s1));
  await page.evaluate(() => { const g = window.__hml(); g.pile -= 3; g.gold = 250; g.wave = g.waveCount; g.won = true; g.over = true; ev(g, 'over', { won: true }); });
  await settle(page, 2800);
  const cards = await page.$$eval('[data-relic]', e => e.map(x => x.dataset.relic)), pairs = await page.$$eval('.relics small.pair', e => e.length);
  check('stop cleared: pick one of three relics, each saying what it pairs with and what the pair does', cards.length === 3 && pairs >= 3 && /sorted/.test(await page.innerText('#modalCard h2')) && /Pairs with .+ for .+: /.test(await page.innerText('#modalCard')), cards.join(','));
  const lede = await page.$eval('#modalCard .lede', e => e.textContent), want = await page.evaluate(() => Math.min(window.__hml().pile + 2, window.__hml().pileMax));
  check('stop cleared: says how many items Gary starts the next stop with', new RegExp('with ' + want + '\\b').test(lede), lede);
  // close the app at the relic pick and come back
  await page.reload({ waitUntil: 'load' }); await settle(page, 1300);
  const lbl = await page.$eval('#contBtn', e => e.textContent).catch(() => '');
  await page.click('#contBtn', { force: true }); await settle(page, 1000);
  const back = await page.$$eval('[data-relic]', e => e.map(x => x.dataset.relic));
  check('saving: closing the app at the relic pick and pressing Continue comes back to the same pick', /Long Weekend, Friday arvo done/.test(lbl) && back.join() === cards.join(), lbl + ' | ' + back.join());
  await settle(page, 700); await page.click('[data-relic="' + cards[1] + '"]'); await settle(page, 1200);
  const s2 = await g();
  check('stop 2: Friday night, with the relic, the pile plus 2 and the unspent gold', s2.leg === 1 && s2.relics === cards[1] && s2.pile === s1.pile - 3 + 2 && s2.gold >= 250 && /^Fri night/.test(s2.hud), JSON.stringify(s2));
  await page.evaluate(() => { document.getElementById('menuBtn').click(); }); await settle(page, 400);
  const menuTxt = await page.innerText('#modalCard');
  check('pause menu: lists this weekend\u2019s relics with what they do', /This weekend\u2019s relics/.test(menuTxt) && menuTxt.includes((await page.evaluate(id => RELICS.find(r => r.id === id).desc, cards[1]))), menuTxt.slice(0, 160).replace(/\n+/g, ' / '));
  await page.click('#quitBtn'); await settle(page, 700);
  await page.click('#weekendBtn'); await settle(page, 500);
  const intro2 = await page.evaluate(() => ({ cont: document.getElementById('wkCont') && document.getElementById('wkCont').textContent, play: document.getElementById('wkPlay').textContent }));
  await page.click('#wkPlay'); await settle(page, 300);
  const confirmTxt = await page.$eval('#wkPlay', e => e.textContent).catch(() => '');
  check('home: the Long Weekend tile offers Continue for a saved weekend, and starting again needs a second tap', /Continue: Friday night/.test(intro2.cont || '') && /Tap again/.test(confirmTxt), JSON.stringify([intro2, confirmTxt]));
  await page.click('#wkCont'); await settle(page, 900);
  const s3 = await g();
  check('saving: Continue mid-weekend comes back to stop 2 with the relic', s3.leg === 1 && s3.relics === cards[1] && s3.pile === s2.pile, JSON.stringify(s3));
  await page.evaluate(() => { const g = window.__hml(); g.wave = g.waveCount - 1; g.waveActive = false; }); await settle(page, 600);
  const fit = await page.evaluate(() => ({ hud: document.getElementById('wave').textContent, wide: document.documentElement.scrollWidth - innerWidth }));
  check('stop: on an iPhone SE the HUD says "boss next!" without pushing the page sideways', /boss next!/.test(fit.hud) && fit.wide <= 0, JSON.stringify(fit));
  await page.evaluate(() => { window.__hml().wave = 1; });
  const wins0 = await page.evaluate(() => window.__hmlSave.meta().wins);
  await page.evaluate(() => { const g = window.__hml(); startWave(g); g.wave = 3; g.lastWaveCleared = 2; g.pile = 0; g.over = true; g.won = false; g.waveActive = false; ev(g, 'over', { won: false }); });
  await settle(page, 3500);
  const txt = await page.innerText('#modalCard'), mw = await page.evaluate(() => ({ w: window.__hmlSave.meta().weekend, wins: window.__hmlSave.meta().wins }));
  check('weekend over: says how far Gary got (the wave the HUD showed), keeps this week’s best, and it isn’t a campaign win', /WEEKEND’S OVER/.test(txt) && /Friday night, wave 3/.test(txt) && mw.w && mw.w.week[String(await page.evaluate(() => weekKey()))] === 12 && mw.wins === wins0, txt.slice(0, 120).replace(/\n+/g, ' / '));
  await page.click('#wkHome'); await settle(page, 600);
  check('home afterwards shows this week’s Long Weekend best', /This week: Friday night, wave 3/.test(await page.$eval('#weekendBtn', e => e.textContent)));
  check('no page errors through a weekend', page.errors.length === 0, page.errors[0]);
  await ctx.close(); }
// a tampered "between stops" save on the last stop is dropped instead of hanging Continue
{ const { ctx, page } = await openWith(b30);
  await page.evaluate(() => { const r = weekendRoute(weekKey()); localStorage.setItem('hml.run.v4', JSON.stringify({ v: 4, mode: 'weekend', map: r[5], wave: 5, pile: 4, gold: 0, towers: [], between: true, wk: { week: weekKey(), route: r, leg: 5, relics: [], pile: 4, gold: 0, t: 0, bossKills: 0 } })); });
  await page.reload({ waitUntil: 'load' }); await settle(page, 1300);
  check('saving: a tampered weekend save is dropped, not offered as Continue', !(await page.$('#contBtn')) && page.errors.length === 0, page.errors[0]);
  await ctx.close(); }
// a damaged save can't break the weekend's records
{ const { ctx, page } = await openWith(Object.assign({}, b30, { weekend: { bestLeg: 'lots', best: -4, week: { '__proto__': 5, 20261130: 1e9, junk: 3 }, clears: 'x' } }));
  const w = await page.evaluate(() => JSON.stringify(window.__hmlSave.meta().weekend));
  check('save: junk Long Weekend records are cleaned up when the save loads', w === '{"bestLeg":0,"best":0,"runs":0,"clears":0,"week":{"20261130":66}}', w);
  check('no page errors loading a damaged weekend save', page.errors.length === 0, page.errors[0]);
  await ctx.close(); }
await browser.close();
console.log(results.every(Boolean) ? 'ALL PASS' : 'SOME FAILED');
process.exit(results.every(Boolean) ? 0 : 1);
