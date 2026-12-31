/* What the page remembers, the header, switching sections, and the shared figures. */
window.APP = (() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const S = { view: 'keep', amt: 1e6, kind: 'cd', rate: 4, typed: false, file: 'MFJ', br: 6, niit: null, st: 'IL', sr: FIG.states.IL[1], muniTax: null, yrs: 1, stage: 4, math: false, alone: false, cost: 2,
    side: 'fdic', couple: true, ben: 3, own: false, joint: true, trust: false, ira: false, biz: false, banks: 1,
    case: 0, guard: false, joined: false, only: '', upto: null };
  let Y = FIG.yields; try { if (window.YIELDS && YIELDS.asOf >= Y.asOf) Y = YIELDS; } catch { }
  const views = {}, usd = (n, d = 0) => (n < 0 ? '−' : '') + '$' + Math.abs(Math.round(n)).toLocaleString('en-US'), pct = n => (Math.round(n * 1e4) / 100).toFixed(2) + '%';
  const day = (s, y) => new Date(s + 'T12:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', ...(y ? { year: 'numeric' } : {}) });
  const year = () => { const y = new Date().getFullYear(), k = Object.keys(FIG.years).map(Number); return FIG.years[Math.min(Math.max(y, Math.min(...k)), Math.max(...k))]; };
  const taxYear = () => Object.keys(FIG.years).find(k => FIG.years[k] === year());
  const niitOn = br => br >= 4, niit = () => (S.niit ?? niitOn(S.br)) ? year().niit : 0;
  const out = () => S.muniTax ?? !FIG.muni.outFree.includes(S.st), tax = (br = S.br, mine = true) => ({ fed: year().rates[br], niit: mine ? niit() : niitOn(br) ? year().niit : 0, st: S.sr / 100, muniTaxed: out() });
  const seal = [[46, 12], [36, 12], [26, 12]].map(([r, n], q) => { let d = ''; for (let k = 0; k <= 720; k++) { const a = k / 720 * Math.PI * 2, z = r + 5 * Math.cos(n * a + q * Math.PI); d += (k ? 'L' : 'M') + (z * Math.cos(a)).toFixed(1) + ' ' + (z * Math.sin(a)).toFixed(1); } return `<path d="${d}"/>`; }).join('');
  /* redraw without losing the box he is typing in */
  function draw() {
    const f = document.activeElement, a = f && f.closest('select') || f, id = a && a.id, at = a && a.selectionStart, v = views[S.view], arrived = document.body.dataset.view !== S.view; document.body.dataset.view = S.view; document.body.classList.toggle('math', S.math);
    $('#page').innerHTML = v.page(); $('#panel').innerHTML = v.panel(); v.wire && v.wire(arrived);
    $$('#tabs button').forEach(b => b.dataset.go === S.view ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
    $('#asof').textContent = S.view === 'keep' ? `Fund yields as of ${day(Y.asOf, 1)} · ${taxYear()} tax brackets, checked ${day(year().lastVerified, 1)}` : `Insurance rules checked ${day(FIG.fdic.lastVerified, 1)}`;
    $$('input[type=range]').forEach(r => r.style.setProperty('--p', (r.value - r.min) / (r.max - r.min) * 100 + '%'));
    if (id && $('#' + id) && document.activeElement !== $('#' + id)) { const e = $('#' + id); e.focus({ preventScroll: true }); try { at != null && e.setSelectionRange(at, at); } catch { } }
  }
  /* big numbers step down as they get longer, so they stay inside the panel */
  const fit = t => `--fs:${t.length <= 6 ? 5.4 : t.length <= 7 ? 5 : t.length <= 8 ? 4.6 : t.length <= 10 ? 3.8 : 3.2}rem`, fitRow = t => `--fs:${t.length <= 7 ? 2.75 : t.length <= 8 ? 2.45 : t.length <= 10 ? 2 : 1.65}rem`;
  const go = v => { S.view = v; draw(); scrollTo(0, 0); };
  /* a slider being dragged must stay put, so only the parts marked data-live are swapped */
  function soft() { const v = views[S.view], t = document.createElement('div'); t.innerHTML = v.page(); $$('#page [data-live]').forEach(e => { const n = $(`[data-live=${e.dataset.live}]`, t); if (n) e.replaceWith(n); }); $('#panel').innerHTML = v.panel(); v.wire(); $$('input[type=range]').forEach(r => r.style.setProperty('--p', (r.value - r.min) / (r.max - r.min) * 100 + '%')); }
  const on = (e, ev, fn) => { if (!e || e['on_' + ev]) return; e['on_' + ev] = 1; e.addEventListener(ev, fn); };
  const set = (k, v) => { S[k] = v; draw(); };
  const money = s => { const m = String(s).toLowerCase().replace(/[$,\s]/g, '').match(/^(\d*\.?\d+)(k|m|mm)?$/); return m ? Math.min(1e9, Math.round(m[1] * (m[2] === 'k' ? 1e3 : m[2] ? 1e6 : 1))) : null; };
  const rate = s => { const t = String(s).replace(/[%\s]/g, ''); if (t === '') return ''; const n = Number(t); return n >= 0 && n <= 25 ? n : null; };
  /* a typed box: takes effect on Enter or when he leaves it; a value that makes no sense puts the old one back */
  const typed = (sel, read, use) => { const e = $(sel); if (!e) return; on(e, 'focus', () => e.select()); on(e, 'keydown', k => { k.stopPropagation(); if (k.key === 'Enter') e.blur(); }); on(e, 'change', () => { const v = read(e.value); if (v !== null) use(v); draw(); }); };
  /* live figures; a blocked pull keeps the built-in copy */
  const pull = async (f, use) => { try { const r = await fetch('https://devanaire02.github.io/figures/' + f, { signal: AbortSignal.timeout(8000) }); if (r.ok) use(await r.json()); } catch { } };
  function boot() {
    $('#seal').innerHTML = seal; $('#yr').textContent = new Date().getFullYear();
    $$('#tabs button').forEach(b => b.addEventListener('click', () => go(b.dataset.go)));
    $('.home').addEventListener('click', e => { e.preventDefault(); window.PRESENT && PRESENT.exit(); closeDrawer(); go('keep'); });
    $('#srcs').addEventListener('click', e => { e.stopPropagation(); const d = $('#drawer'); d.hidden = !d.hidden; if (!d.hidden) { d.innerHTML = SOURCES(); $('.x', d).addEventListener('click', closeDrawer); $('.x', d).focus(); } });
    document.addEventListener('click', e => { if (!$('#drawer').hidden && !$('#drawer').contains(e.target)) closeDrawer(); }); addEventListener('keydown', e => { if (e.key === 'Escape') closeDrawer(); });
    let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(draw, 120); }); PRESENT.wire(); draw(); document.fonts && document.fonts.ready.then(draw);
    Promise.all([pull('limits.json', j => { for (const y in j.years) { const v = j.years[y]; if (v.MFJ && v.MFJ.br.length === 6 && v.rates && v.rates.ordinary.length === 7) FIG.years[y] = { MFJ: v.MFJ.br, S: v.S.br, rates: v.rates.ordinary, niit: v.rates.niit, lastVerified: v.lastVerified }; } }),
      pull('states.json', j => { const was = FIG.states[S.st][1]; for (const k in j.states) { const t = j.states[k].income && j.states[k].income.top; if (FIG.states[k] && t != null) FIG.states[k] = [j.states[k].name, t]; } if (S.sr === was) S.sr = FIG.states[S.st][1]; })]).then(() => { if (!document.activeElement || !/INPUT|SELECT/.test(document.activeElement.tagName)) draw(); });
  }
  const closeDrawer = () => { $('#drawer').hidden = true; };
  /* straight lines look uneven when each lands on a different part of a screen dot, so the spacing is rounded down to half a dot */
  const even = step => { const d = 2 * (devicePixelRatio || 1); return Math.floor(step * d) / d || step; };
  return { S, get Y() { return Y; }, views, $, $$, fit, fitRow, even, usd, pct, day, year, tax, niit, out, draw, soft, on, go, set, money, rate, typed, boot };
})();
