// The quality sprint's reliability and phone fixes (build 35), each found by profiling the live game on phone-sized
// screens. Usage: node tests/sprint.mjs   (needs node tests/serve.mjs 8081 running; HML_URL overrides)
import fs from 'fs';
import { launch, newPage, VIEWPORTS, BASE, settle } from './lib.mjs';
const results = []; const check = (name, ok, extra) => { results.push(!!ok); console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra ? '  (' + extra + ')' : '')); };
const b30 = JSON.parse(fs.readFileSync(new URL('./fixtures/save-build30.json', import.meta.url))); b30.settings.analytics = false; b30.seenBuild = 99; b30.heatOff = true;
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

// ---------- reduced motion ----------
{ const { ctx, page } = await openWith(b30, VIEWPORTS.se, { reducedMotion: 'reduce' });
  const loops = await page.evaluate(() => [...document.querySelectorAll('*')].filter(el => { const cs = getComputedStyle(el); return cs.animationName !== 'none' && cs.animationIterationCount === 'infinite'; }).map(el => el.className || el.id || el.tagName).slice(0, 5));
  check('reduced motion: nothing on the home screen loops forever (the gift used to keep wiggling)', loops.length === 0, loops.join(', '));
  await ctx.close(); }
await browser.close();
console.log(results.every(Boolean) ? 'ALL PASS' : 'SOME FAILED');
process.exit(results.every(Boolean) ? 0 : 1);
