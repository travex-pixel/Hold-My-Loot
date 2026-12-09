// Dares: a Long Nap, Raid or Long Weekend result becomes a link that dares a mate to beat it. No server, so everything
// in the link is untrusted. Simulation checks first, then the flow in a phone-sized browser.
// Usage: node tests/dare.mjs   (the browser part needs node tests/serve.mjs 8081 running; HML_URL overrides)
import fs from 'fs';
import { loadSim, readIndex } from './load-sim.mjs';
import { launch, newPage, VIEWPORTS, BASE, settle } from './lib.mjs';
const results = []; const check = (name, ok, extra) => { results.push(!!ok); console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra ? '  (' + extra + ')' : '')); };
const S = loadSim(readIndex());
const vet = () => { const m = Object.assign(S.defaultMeta(), { wins: 20 }); for (const k of S.SKILLS) m.xp[k] = 3000; return m; };
const WEEK = S.weekKey();

// ---------- the code in the link ----------
{ const d = { k: 'n', m: 'nap', w: WEEK, s: 47, n: 'Gaz' }, c = S.dareEncode(d), back = S.dareDecode(c);
  check('code: a Long Nap dare survives the round trip, name included', c === 'n.nap.' + WEEK + '.47.Gaz' && JSON.stringify(back) === JSON.stringify(d), c);
  const good = ['w.wk.' + WEEK + '.22', 'w.wk.' + WEEK + '.60', 'r.landlord.' + WEEK + '.31250', 'n.paddock.20260105.1'];
  check('code: Long Weekend and Raid dares decode', good.every(x => S.dareDecode(x) && S.dareEncode(S.dareDecode(x)) === x), good.map(x => !!S.dareDecode(x)).join());
  const bad = ['', 'x', 'n.nap', 'q.nap.' + WEEK + '.5', 'n.nowhere.' + WEEK + '.5', 'n.nap.' + WEEK + '.0', 'n.nap.' + WEEK + '.151', 'n.nap.' + WEEK + '.-3', 'n.nap.' + WEEK + '.4e2', 'n.nap.2026.5', 'n.__proto__.' + WEEK + '.5',
    'w.wk.' + WEEK + '.27', 'w.wk.' + WEEK + '.61', 'w.nap.' + WEEK + '.20', 'r.nobody.' + WEEK + '.500', 'r.alarm.' + WEEK + '.200001', 'n.nap.' + WEEK + '.5.a.b', 'n.nap.' + WEEK + '.5.' + 'x'.repeat(200), null, 42, {}];
  const let_in = bad.filter(x => S.dareDecode(x));
  check('code: junk is refused (unknown modes and levels, impossible scores, wrong shapes, oversize)', let_in.length === 0, JSON.stringify(let_in));
  const nasty = S.dareDecode('n.nap.' + WEEK + '.5.' + encodeURIComponent('<img src=x onerror=alert(1)>'));
  check('code: a name can only hold letters, digits, spaces, _ and - and at most 14 characters', nasty && !/[<>="'()]/.test(nasty.n) && nasty.n.length <= 14, nasty && nasty.n);
  check('code: a name with a broken escape is dropped, not thrown', S.dareDecode('n.nap.' + WEEK + '.5.%E0%A4%A') && S.dareDecode('n.nap.' + WEEK + '.5.%E0%A4%A').n === ''); }

// ---------- scores ----------
{ const G = S.newRun(vet(), 5, 0, 'endless'); S.seedLongNap(G, WEEK); G.lastWaveCleared = 12; G.wave = 13; G.waveActive = true;
  const mid = S.dareScore(G); G.over = true; G.wave = 13;
  check('score: the Long Nap counts waves survived (12 cleared, died on 13 = 12), mid-run and at the end', mid === 12 && S.dareScore(G) === 12 && S.dareFor(G, 'Gaz').s === 12 && S.dareFor(G, 'Gaz').m === G.map.id);
  const snap = (() => { const H = S.newRun(vet(), 5, 0, 'endless'); S.seedLongNap(H, WEEK); H.dare = S.dareDecode('n.nap.' + WEEK + '.47.Gaz'); return JSON.parse(JSON.stringify(S.snapshot(H))); })();
  const R = S.restoreRun(vet(), snap); snap.dare = 'n.nowhere.1.1'; const R2 = S.restoreRun(vet(), snap);
  check('saving: a run remembers the dare it is chasing; a tampered one is dropped', R.dare && R.dare.s === 47 && R.dare.n === 'Gaz' && !R2.dare);
  const W = S.startWeekend(vet(), 5, WEEK); W.dare = S.dareDecode('w.wk.' + WEEK + '.22'); W.won = true; W.over = true; const N = S.nextLeg(W, S.relicOffers(W.wk, vet())[0], 9);
  check('long weekend: the dare carries from stop to stop, and the score is the weekend score', N.dare && N.dare.s === 22 && S.dareScore(N) === 10); }

// ---------- the flow ----------
const b30 = JSON.parse(fs.readFileSync(new URL('./fixtures/save-build30.json', import.meta.url))); b30.settings.analytics = false; b30.seenBuild = 99;
const browser = await launch();
const stub = () => { try { Object.defineProperty(navigator, 'share', { value: undefined, configurable: true }); } catch (e) {} window.__copied = []; try { Object.defineProperty(navigator, 'clipboard', { value: { writeText: t => { window.__copied.push(t); return Promise.resolve(); } }, configurable: true }); } catch (e) {} };
const openWith = async (save, query) => { const { ctx, page } = await newPage(browser, VIEWPORTS.se); await ctx.addInitScript(stub);
  await ctx.addInitScript(s => { if (sessionStorage.getItem('x')) return; sessionStorage.setItem('x', 1); localStorage.clear(); if (s) localStorage.setItem('hml.meta.v3', s); }, save ? JSON.stringify(save) : '');
  await page.goto(BASE + (query || ''), { waitUntil: 'load' }); await settle(page, 1300); return { ctx, page }; };
{ const { ctx, page } = await openWith(b30, '?ref=dare&dare=n.nap.' + WEEK + '.3.Gaz');
  const card = await page.$eval('.dare', e => e.innerText.replace(/\n+/g, ' / ')).catch(() => '');
  check('home: a dare link shows who dares you, what to beat, and that it is the same waves', /Gaz dares you/.test(card) && /Last longer than 3 waves in the Long Nap/.test(card) && /Same waves they got/.test(card) && /Take the dare/.test(card), card);
  await page.click('#dareGo'); await settle(page, 1200);
  const g0 = await page.evaluate(() => { const g = window.__hml(); return g && { mode: g.mode, dare: g.dare && g.dare.s, map: g.map.id }; });
  check('taking it starts the Long Nap on that level with the dare attached', g0 && g0.mode === 'endless' && g0.dare === 3 && g0.map === 'nap', JSON.stringify(g0));
  // Continue keeps the dare
  await page.reload({ waitUntil: 'load' }); await settle(page, 1300); await page.click('#contBtn', { force: true }); await settle(page, 900);
  check('saving: Continue keeps the dare', await page.evaluate(() => window.__hml().dare && window.__hml().dare.s) === 3);
  // clear four waves' worth: the dare falls mid-run
  await page.evaluate(() => { const g = window.__hml(); g.wave = 4; g.lastWaveCleared = 4; ev(g, 'waveEnd', { wave: 4, bonus: 0 }); }); await settle(page, 600);
  const ban = await page.evaluate(() => document.getElementById('banner').textContent);
  check('mid-run: the moment the dare is beaten gets a banner', /DARE BEATEN/.test(ban) && /Gaz/.test(ban), ban);
  await settle(page, 1000);
  const held = await page.evaluate(() => ({ banner: document.getElementById('banner').classList.contains('show'), modal: !document.getElementById('modal').hidden }));
  check('mid-run: the banner gets its time before the bonus cards cover it (it used to be on screen for half a second)', held.banner && !held.modal, JSON.stringify(held));
  await settle(page, 1800);
  check('mid-run: then the bonus cards arrive', await page.evaluate(() => !document.getElementById('modal').hidden && document.querySelectorAll('#modalCard .dcard').length >= 3)); const c = await page.$('#modalCard .dcard'); if (c) { await settle(page, 600); await c.click({ force: true }); await settle(page, 500); }
  await page.evaluate(() => { const g = window.__hml(); startWave(g); g.pile = 0; g.over = true; g.won = false; g.waveActive = false; ev(g, 'over', { won: false }); }); await settle(page, 3500);
  const res = await page.innerText('#modalCard');
  check('results: says the dare is beaten, with both scores', /Dare beaten!/.test(res) && /You: 4 waves\. Gaz: 3 waves\./.test(res), res.slice(0, 200).replace(/\n+/g, ' / '));
  check('results: the share button is "Dare a mate"', /Dare a mate/.test(await page.$eval('#shareBtn', e => e.textContent)));
  await settle(page, 700); await page.click('#shareBtn'); await settle(page, 600);
  const copied = await page.evaluate(() => window.__copied.join('\n'));
  const m = /[?&]dare=([^\s&]+)/.exec(copied), back = m && S.dareDecode(decodeURIComponent(m[1]));
  check('sharing: the text carries a link that dares the next person to beat 4 waves', /Beat that: http/.test(copied) && /ref=dare/.test(copied) && back && back.k === 'n' && back.s === 4 && back.m === 'nap' && back.w === WEEK, copied.replace(/\n/g, ' | ').slice(0, 220));
  check('a beaten dare is cleared from the home screen', await page.evaluate(() => localStorage.getItem('hml.dare')) === null);
  check('no page errors through a dare', page.errors.length === 0, page.errors[0]);
  await ctx.close(); }
// a dare for something this player hasn't unlocked, a stale Raid dare, a rude name, junk
{ const few = Object.assign({}, b30, { wins: 2 }); const { ctx, page } = await openWith(few, '?dare=w.wk.' + WEEK + '.22');
  const card = await page.$eval('.dare', e => e.innerText.replace(/\n+/g, ' / ')).catch(() => '');
  check('home: a Long Weekend dare before 6 wins says how many more wins it takes', /A mate dares you/.test(card) && /Win 4 more levels to take it on/.test(card) && !(await page.$('#dareGo')), card);
  await page.click('#dareNo'); await settle(page, 500);
  check('home: "Not now" puts the dare away', !(await page.$('.dare')) && await page.evaluate(() => localStorage.getItem('hml.dare')) === null);
  check('home: the link is used once: ?dare= is gone from the address', !new URL(page.url()).searchParams.has('dare'), page.url());
  await page.reload({ waitUntil: 'load' }); await settle(page, 1300);
  check('home: a dare that was put away stays away after a reload (it used to come straight back)', !(await page.$('.dare')) && await page.evaluate(() => localStorage.getItem('hml.dare')) === null && !!(await page.$('#longBtn')));
  await ctx.close(); }
{ const other = S.RAID_BOSSES.find(b => b !== S.raidBossFor(WEEK)); const { ctx, page } = await openWith(b30, '?dare=r.' + other + '.' + WEEK + '.20000');
  const card = await page.$eval('.dare', e => e.innerText).catch(() => '');
  check('home: a Raid dare for a boss that isn’t on this week says so and can’t be started', /gone home/.test(card) && !(await page.$('#dareGo')), card.replace(/\n+/g, ' / '));
  await ctx.close(); }
{ const { ctx, page } = await openWith(b30, '?dare=n.nap.' + WEEK + '.9.' + encodeURIComponent('sh1thead'));
  const card = await page.$eval('.dare', e => e.innerText).catch(() => '');
  check('home: a rude name in a dare link is replaced with "A mate"', /A mate dares you/.test(card) && !/sh1thead/i.test(card), card.replace(/\n+/g, ' / ').slice(0, 80));
  await ctx.close(); }
{ const { ctx, page } = await openWith(b30, '?dare=' + encodeURIComponent('n.nap.1.9999999.<script>'));
  check('home: a junk dare link shows nothing and breaks nothing', !(await page.$('.dare')) && page.errors.length === 0 && !!(await page.$('#longBtn')), page.errors[0]);
  await ctx.close(); }
// a brand-new player with a dare link plays the first game first; the dare waits
{ const { ctx, page } = await openWith(null, '?ref=dare&dare=n.nap.' + WEEK + '.9.Gaz'); await settle(page, 1200);
  const st = await page.evaluate(() => ({ game: !!(window.__hml && window.__hml()), grace: window.__hml() && window.__hml().grace, stored: localStorage.getItem('hml.dare') }));
  check('new player: goes straight into the first game, and the dare is kept for the home screen', st.game && st.grace && /^n\.nap\.\d{8}\.9\.Gaz$/.test(st.stored || ''), JSON.stringify(st));
  await ctx.close(); }
// a new build arriving doesn't strip the link (the update reload used to drop ?ref= and everything else)
{ const { ctx, page } = await openWith(b30, '?ref=dare&dare=n.nap.' + WEEK + '.9');
  await page.evaluate(() => window.__applyUpdate(987)); await page.waitForLoadState('load'); await settle(page, 800);
  const u = new URL(page.url());
  check('updating: the reload for a new build keeps ?ref=, and the dare is still on the home screen', u.searchParams.get('v') === '987' && u.searchParams.get('ref') === 'dare' && !!(await page.$('.dare #dareGo')), page.url());
  await ctx.close(); }
// "Have another crack": a dare that still stands rides along; a beaten one doesn't; and the banner fires once
{ const { ctx, page } = await openWith(b30, '?ref=dare&dare=n.nap.' + WEEK + '.30.Gaz');
  await page.click('#dareGo'); await settle(page, 1200);
  const lose = () => page.evaluate(() => { const g = window.__hml(); startWave(g); g.pile = 0; g.over = true; g.won = false; g.waveActive = false; ev(g, 'over', { won: false }); });
  await lose(); await settle(page, 3500);
  const res = await page.innerText('#modalCard');
  await settle(page, 700); await page.evaluate(() => document.getElementById('againBtn').click()); await settle(page, 1200);
  const again = await page.evaluate(() => { const g = window.__hml(); return g && { dare: g.dare && g.dare.s, who: g.dare && g.dare.n, wave: g.wave, mode: g.mode }; });
  check('play again: a dare that still stands goes into the next go (it was dropped, so the rematch counted for nothing)', /fell short|short of|Gaz/i.test(res) && again && again.dare === 30 && again.who === 'Gaz' && again.mode === 'endless', JSON.stringify(again) + ' ' + res.slice(0, 90).replace(/\n+/g, ' / '));
  await page.reload({ waitUntil: 'load' }); await settle(page, 1300); await page.click('#contBtn', { force: true }); await settle(page, 900);
  check('play again: and it survives Continue', await page.evaluate(() => window.__hml().dare && window.__hml().dare.s) === 30);
  // beat it, pick the card, close the app, come back, clear another wave: no second "DARE BEATEN"
  await page.evaluate(() => { const g = window.__hml(); g.wave = 31; g.lastWaveCleared = 31; ev(g, 'waveEnd', { wave: 31, bonus: 0 }); }); await settle(page, 600);
  const ban1 = await page.evaluate(() => document.getElementById('banner').textContent);
  // impatient: tap Start wave during the banner. The pick opens now, and its delayed timer must not offer a second one
  await page.evaluate(() => document.getElementById('startBtn').click()); await settle(page, 900);
  const n0 = await page.evaluate(() => window.__hml().cards.length);
  await page.evaluate(() => { const c = document.querySelector('#modalCard .dcard'); if (c) c.click(); }); await settle(page, 2400);
  const twice = await page.evaluate(() => ({ modal: !document.getElementById('modal').hidden, cards: window.__hml().cards.length }));
  check('mid-run: tapping Start wave during the banner brings the pick forward, and it is offered once', !twice.modal && twice.cards === n0 + 1, JSON.stringify({ n0, twice }));
  await page.reload({ waitUntil: 'load' }); await settle(page, 1300); await page.click('#contBtn', { force: true }); await settle(page, 900);
  await page.evaluate(() => { const c = document.querySelector('#modalCard .dcard'); if (c) c.click(); document.getElementById('banner').textContent = ''; }); await settle(page, 600);
  await page.evaluate(() => { const g = window.__hml(); g.wave = 32; g.lastWaveCleared = 32; ev(g, 'waveEnd', { wave: 32, bonus: 0 }); }); await settle(page, 600);
  const ban2 = await page.evaluate(() => document.getElementById('banner').textContent);
  check('continue: "DARE BEATEN" is said once, not again after reopening the app', /DARE BEATEN/.test(ban1) && !/DARE BEATEN/.test(ban2), JSON.stringify([ban1, ban2]));
  await settle(page, 2600); await page.evaluate(() => { const c = document.querySelector('#modalCard .dcard'); if (c) c.click(); }); await settle(page, 600);
  await lose(); await settle(page, 3500); await settle(page, 700);
  await page.evaluate(() => document.getElementById('againBtn').click()); await settle(page, 1200);
  check('play again: a dare that was beaten is finished with', await page.evaluate(() => { const g = window.__hml(); return !!g && !g.dare; }) && await page.evaluate(() => localStorage.getItem('hml.dare')) === null);
  check('no page errors in the rematch flow', page.errors.length === 0, page.errors[0]);
  await ctx.close(); }
await browser.close();
console.log(results.every(Boolean) ? 'ALL PASS' : 'SOME FAILED');
process.exit(results.every(Boolean) ? 0 : 1);
