/* What's insured: every line from a person ends in one insured box. The cash sits in those boxes; whatever has no box stands to the side in grey.
   Adding a kind of account or a bank adds boxes, and the grey cash moves into them. */
(() => {
  const { S, $, $$, usd, draw, soft, on, set, typed, money, fit } = APP, pic = STAGE('ins');
  const NAME = { joint: 'Joint', own: 'In each name', trust: 'With beneficiaries', ira: 'IRAs', biz: 'Business' }, ORDER = ['joint', 'own', 'trust', 'ira', 'biz'], held = id => id === 'ira' || id === 'biz', K = n => n >= 1e6 ? '$' + (n / 1e6).toFixed(2).replace(/\.?0+$/, '') + 'M' : '$' + n / 1e3 + 'K';
  const calc = (o = S) => { const fd = o.side === 'fdic', F = fd ? FIG.fdic : FIG.sipc, n = fd ? o.banks : 1, g = (fd ? CALC.fdic : CALC.sipc)(o, F).filter(([, x]) => x).sort((a, b) => ORDER.indexOf(a[0]) - ORDER.indexOf(b[0])); return { fd, F, g, n, c: CALC.cover(g, F.box, n, o.amt) }; };
  const label = (id, fd) => id === 'trust' && !fd ? 'Trust' : id === 'own' && !S.couple ? 'In your name' : NAME[id];
  /* whose line ends in box i: 0 you, 1 spouse, 2 the business */
  const whose = (id, i, fd) => id === 'biz' ? [2] : id === 'joint' && !fd ? [0, 1] : id === 'trust' ? fd ? [Math.floor(i / Math.min(S.ben, FIG.fdic.maxBen))] : S.couple ? [0, 1] : [0] : [i];
  function picture() {
    const slot = $('#ins'); if (!slot && !pic.el.isConnected) return; const [Wd, H] = pic.mount(slot || pic.el), r = pic.px(), { fd, F, g, n, c } = calc(), out = [], put = (...a) => out.push(a), t = (k, x, y, s, size, cls = '', anchor = 'middle', o) => put(k, 'text', { class: cls, 'text-anchor': anchor, 'font-size': Math.max(12, size * r).toFixed(1) }, { transform: `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`, ...(o == null ? {} : { opacity: o }) }, s);
    const cols = g.reduce((a, [, x]) => a + x, 0), pile = Math.ceil(c.over / F.box - 1e-9), show = Math.min(pile, 60), gap = .5 * r, gg = 2.2 * r, maxW = 13 * r;
    const left = n > 1 ? 4.6 * r : 0, sep = show && cols ? 4 * r : 0, room = Wd - left - sep, own = g.length ? (g.length - 1) * gg : 0;
    /* the lines get at least this much height, and the boxes share the rest */
    const head = 5.6 * r, foot = 4.4 * r, least = n > 8 ? 4.5 * r : 7 * r, rg = n > 12 ? .16 * r : n > 8 ? .25 * r : gap, tall = H - head - foot - least;
    /* the boxes and the uninsured pile share the width; the pile takes whichever number of columns makes its boxes biggest */
    const wide = show ? Math.min(show * (maxW + gap) - gap, room * (cols > 6 ? .2 : cols > 3 ? .27 : .42)) : 0; let pc = 0, pb = 0, ph = 0;
    for (let k = 1; k <= show; k++) { const w = Math.min(maxW, (wide - (k - 1) * gap) / k), up = Math.ceil(show / k), h = Math.min(w * .92, (tall - (up - 1) * gap) / up); if (w > 0 && h > 0 && w * h >= pb * ph) [pc, pb, ph] = [k, w, h]; }
    const pw = show ? pc * (pb + gap) - gap : 0, pileH = show ? Math.ceil(show / pc) * (ph + gap) - gap : 0, bw = cols ? Math.min(maxW, (room - pw - own - (cols - g.length) * gap) / cols) : 0;
    const used = cols ? cols * bw + own + (cols - g.length) * gap : 0, total = left + used + sep + pw, x0 = Math.max(0, (Wd - total) / 2) + left;
    const bh = Math.max(.4 * r, Math.min(bw * 1.12, 12 * r, (tall - (n - 1) * rg) / n)), gh = n * bh + (n - 1) * rg, slack = Math.max(0, H - head - foot - Math.max(gh, pileH)), fall = Math.min(slack, Math.max(least, Math.min(13 * r, slack * .8))), top = head + (slack - fall) * .45, gy = top + fall, bottom = gy + gh;
    /* where every box goes */
    const box = []; let x = x0; const mids = [[], [], []], heads = [];
    for (const [id, q] of g) { const from = x; for (let i = 0; i < q; i++) { const who = whose(id, i, fd); box.push({ id, i, x, who }); who.forEach(w => mids[w].push(x + bw / 2)); x += bw + gap; } heads.push([id, q, (from + x - gap) / 2, x - gap - from]); x += gg - gap; }
    const mean = a => a.length ? a.reduce((p, q) => p + q, 0) / a.length : null, people = S.couple ? [0, 1] : [0], px = [mean(mids[0]), mean(mids[1]), mean(mids[2])], mid = cols ? x0 + used / 2 : Wd * .3;
    if (px[0] == null) px[0] = S.couple ? mid - 6 * r : mid; if (S.couple) { if (px[1] == null) px[1] = px[0] + 12 * r; const d = px[1] - px[0], need = 10 * r; if (d < need) { px[0] -= (need - d) / 2; px[1] += (need - d) / 2; } }
    const py = top - 3.5 * r, figure = (k, X, name) => { put('f' + k, 'path', { class: 'fig', d: k === 2 ? 'M-16 18V-14H16V18M-9 -6H-3M3 -6H9M-9 3H-3M3 3H9M-4 18V10H4V18' : 'M-19 18C-19 5 -11 0 0 0S19 5 19 18M0 -20A8.5 8.5 0 1 1 0 -3A8.5 8.5 0 1 1 0 -20' }, { transform: `translate(${X.toFixed(1)}px,${(py + 5).toFixed(1)}px) scale(${(r / 17.2).toFixed(3)})` }); const tight = X + 7.5 * r > Wd; t('n' + k, X + (tight ? -1.9 : 1.9) * r, py + 1 * r, name, 1.15, 'nm', tight ? 'end' : 'start'); };
    people.forEach(p => figure(p, px[p], ['You', 'Spouse'][p])); if (px[2] != null) figure(2, Math.max(px[2], (S.couple ? px[1] : px[0]) + 9 * r), 'Business'); if (px[2] != null) px[2] = Math.max(px[2], (S.couple ? px[1] : px[0]) + 9 * r);
    /* fill row by row; IRA and business boxes only hold their own money */
    const spots = []; for (let b = 0; b < n; b++) for (const q of box) if (!held(q.id)) spots.push([q.x, gy + b * (bh + rg)]); const full = Math.ceil(c.covered / F.box - 1e-9), hot = new Set(spots.slice(0, full).map(s => s[0]));
    const s0 = top - 1.2 * r, L = gy - s0;
    box.forEach(q => q.who.forEach(w => { const X = q.x + bw / 2, a = px[w], d = `M${a.toFixed(1)} ${s0.toFixed(1)}C${a.toFixed(1)} ${(s0 + L * .55).toFixed(1)} ${X.toFixed(1)} ${(gy - L * .55).toFixed(1)} ${X.toFixed(1)} ${gy.toFixed(1)}L${X.toFixed(1)} ${(gy + gh - bh).toFixed(1)}`; put(`l${q.id}${q.i}${w}`, 'path', { class: 'thr' + (hot.has(q.x) ? ' on' : '') + (held(q.id) ? ' own' : ''), d }, { d: `path("${d}")` }); }));
    if (n > 1) for (let b = 0, k = Math.ceil(1.35 * r / (bh + rg)); b < n; b += k) t('b' + b, x0 - 1 * r, gy + b * (bh + rg) + bh / 2 + .35 * r, 'Bank ' + (b + 1), .95, 'sm', 'end');
    for (let b = 0; b < n; b++) box.forEach(q => put(`s${b}${q.id}${q.i}`, 'rect', { class: 'slot' + (held(q.id) ? ' own' : '') }, { x: q.x.toFixed(1) + 'px', y: (gy + b * (bh + rg)).toFixed(1) + 'px', width: bw.toFixed(1) + 'px', height: bh.toFixed(1) + 'px' }));
    const cash = (i, X, Y, w, h, part, ok) => { const e = Math.min(3, h * .14), s = { x: (X + 3).toFixed(1) + 'px', y: (Y + e + (h - 2 * e) * (1 - part)).toFixed(1) + 'px', width: Math.max(1, w - 6).toFixed(1) + 'px', height: Math.max(1, (h - 2 * e) * part).toFixed(1) + 'px' }; put('g' + i, 'rect', { fill: 'url(#ins-grey)' }, { ...s, opacity: ok ? 0 : 1 }); put('c' + i, 'rect', { fill: 'url(#ins-gold)' }, { ...s, opacity: ok ? 1 : 0 }); };
    for (let i = 0; i < full; i++) cash(i, ...spots[i], bw, bh, Math.min(1, c.covered / F.box - i), 1);
    const px0 = x0 + used + sep, big = bw > 5 * r && bh > 3.6 * r;
    for (let i = 0; i < show; i++) { const X = px0 + (i % pc) * (pb + gap), Y = gy + Math.floor(i / pc) * (ph + gap); put('p' + i, 'rect', { class: 'slot no' }, { x: X.toFixed(1) + 'px', y: Y.toFixed(1) + 'px', width: pb.toFixed(1) + 'px', height: ph.toFixed(1) + 'px' }); cash(full + i, X, Y, pb, ph, i === pile - 1 ? c.over / F.box - i : 1, 0); }
    /* names: whose box, and how the group adds up */
    const cap = (k, X, Y, s) => { const w = (s.length * .56 + .9) * Math.max(12, r * .98); put('cb' + k, 'rect', { class: 'chip', rx: 1 }, { x: (X - w / 2).toFixed(1) + 'px', y: (Y - 1 * r).toFixed(1) + 'px', width: w.toFixed(1) + 'px', height: (1.45 * r).toFixed(1) + 'px' }); t('ct' + k, X, Y, s, .98, 'cap'); };
    if (big && n === 1) box.forEach(q => cap(q.id + q.i, q.x + bw / 2, gy + bh / 2 + .32 * r, K(F.box)));
    if (fd && g.some(([id]) => id === 'trust')) { const per = Math.min(S.ben, F.maxBen); box.filter(q => q.id === 'trust').forEach(q => { const X = q.x + bw / 2, Y = gy - 1.5 * r; put('bd' + q.i, 'circle', { class: 'ben', r: (.8 * r).toFixed(1) }, { transform: `translate(${X.toFixed(1)}px,${Y.toFixed(1)}px)` }); t('bn' + q.i, X, Y + .32 * r, String(q.i % per + 1), .9, 'bnm'); }); }
    heads.forEach(([id, q, X, w]) => { const narrow = w < 8 * r, y = bottom + 1.6 * r; t('h' + id, X, y, label(id, fd), 1.12, 'hd'); t('m' + id, X, y + 1.45 * r, `${q} × ${K(F.box)}${narrow ? '' : n > 1 ? ` × ${n} banks` : q > 1 ? ` = ${K(q * F.box)}` : ''}`, .98, 'sm'); });
    const apart = heads.filter(([id]) => held(id)); if (apart.length) { const line = `only ${apart.map(([id]) => id === 'ira' ? 'IRA' : 'business').join(' and ')} money`; t('own', Math.min(apart.reduce((a, h) => a + h[2], 0) / apart.length, Wd + 1.2 * r - line.length * .27 * Math.max(12, .9 * r)), bottom + 4.35 * r, line, .9, 'sm'); }
    if (show) { const X = px0 + (pc * (pb + gap) - gap) / 2, y = gy + Math.ceil(show / pc) * (ph + gap) + 1.1 * r; t('ph', X, y, fd ? 'No insurance' : 'Above the SIPC limit', 1.12, 'hd'); t('pm', X, y + 1.45 * r, usd(c.over) + (pile > show ? ', more than fits here' : ''), 1.05, 'sm'); }
    if (!cols) t('none', x0 + 11 * r, top + 6 * r, 'Pick a kind of account to open its boxes.', 1.15, 'sm', 'start');
    pic.draw(Wd, H, out, `${usd(c.covered)} of ${usd(S.amt)} is inside ${fd ? 'FDIC insurance' : 'the SIPC limit'}${c.over ? `, and ${usd(c.over)} is not` : ''}.`);
  }
  /* what turning a kind of account on adds */
  const adds = id => { const o = { ...S, [id]: true }, q = (o.side === 'fdic' ? CALC.fdic(o, FIG.fdic) : CALC.sipc(o)).find(x => x[0] === id)[1]; return q * (o.side === 'fdic' ? FIG.fdic.box * S.banks : FIG.sipc.box); };
  const HOW = { joint: ['Joint account', 'Joint account'], own: ['One in each name', 'One in each name'], trust: ['Beneficiaries', 'Trust account'], ira: ['IRAs', 'IRAs'], biz: ['Business', 'Business'] };
  /* the picture in one sentence */
  const say = () => { const { fd, g, c } = calc(), room = c.personal - S.amt; return !g.length ? 'No kind of account is picked yet.' : c.over ? fd ? `${usd(c.over)} has no box. <small>Another kind of account, a beneficiary or another bank adds one.</small>` : `${usd(c.over)} is above the limit, and it still belongs to the customer.` : `Every dollar is in a box.${room > 0 ? ` <small>Room for ${usd(room)} more.</small>` : ''}`; };
  APP.insured = calc;
  APP.views.safe = {
    page() {
      const { fd, n } = calc(), ids = ORDER.filter(id => id !== 'joint' || S.couple);
      return `<div class="kicker">What’s insured</div><h1>${fd ? 'Each person, each kind of account and each bank adds another <b>$250,000</b>.' : 'If a brokerage fails, each kind of account has <b>$500,000</b> of protection.'}</h1>
      <div class="fields"><div class="f"><span>Where the cash is</span><div class="seg" role="group" aria-label="Where the cash is"><button type="button" data-side="fdic" aria-pressed="${fd}">At a bank (FDIC)</button><button type="button" data-side="sipc" aria-pressed="${!fd}">At a brokerage (SIPC)</button></div></div>
        <div class="f"><label for="amt2">${fd ? 'Cash' : 'In a money market fund'}</label><input id="amt2" class="amt" inputmode="decimal" autocomplete="off" value="${usd(S.amt)}"></div>
        <div class="f"><span>Owners</span><div class="seg" role="group" aria-label="Owners"><button type="button" data-couple="1" aria-pressed="${S.couple}">A couple</button><button type="button" data-couple="" aria-pressed="${!S.couple}">One person</button></div></div>
        ${fd ? `<div class="f bankw"><label for="banks" data-live="banks">${n > 1 ? `Spread over <b>${n} banks</b>` : 'All at <b>one bank</b>'}</label><input type="range" id="banks" min="1" max="20" value="${n}"></div>` : ''}</div>
      <div class="ways" role="group" aria-label="${fd ? 'What adds insurance' : 'Kinds of account'}">${ids.map(id => `<div class="way${S[id] ? ' on' : ''}${held(id) ? ' own' : ''}"><button type="button" data-on="${id}" aria-pressed="${S[id]}"><i></i><span>${id === 'own' && !S.couple ? 'In your name' : HOW[id][fd ? 0 : 1]}<small>${held(id) ? `${K(adds(id))} for ${id === 'ira' ? 'IRA' : 'business'} cash` : '+' + K(adds(id))}</small></span></button>${id === 'trust' && fd ? `<div class="step"><button type="button" data-ben="-1" aria-label="One fewer beneficiary">−</button><output aria-label="Beneficiaries">${S.ben}</output><button type="button" data-ben="1" aria-label="One more beneficiary">+</button></div>` : ''}</div>`).join('')}</div>
      <div id="ins" class="stage"></div>
      <div class="help"><p data-live="say">${say()}</p></div>
      <p class="fine">${fd ? 'Limits are per person, per bank, for each kind of ownership. Naming beneficiaries adds $250,000 for each one, up to five for each owner. Everything a person holds at the same bank in the same way is added together, so money swept to a bank where they already have an account shares that box. Accounts must be titled this way for the coverage to apply.' : 'SIPC steps in only if a brokerage fails and customers’ assets are missing. It never covers a drop in value. A money market fund counts as a security, so it can use the whole box; uninvested cash is covered up to $250,000 of it.'}</p>`;
    },
    wire() {
      picture(); typed('#amt2', money, v => { if (v > 0) S.amt = v; }); $$('[data-side]').forEach(b => on(b, 'click', () => set('side', b.dataset.side))); $$('[data-couple]').forEach(b => on(b, 'click', () => { S.couple = !!b.dataset.couple; if (!S.couple && S.joint) { S.joint = false; S.own = true; } draw(); }));
      $$('[data-on]').forEach(b => on(b, 'click', () => { const id = b.dataset.on; set(id, !S[id]); const e = $(`[data-on=${id}]`); e && e.focus({ preventScroll: true }); })); $$('[data-ben]').forEach(b => on(b, 'click', () => { const d = b.dataset.ben; S.ben = Math.max(1, Math.min(10, S.ben + +d)); S.trust = true; draw(); const e = $(`[data-ben="${d}"]`); e && e.focus({ preventScroll: true }); })); on($('#banks'), 'input', e => { S.banks = +e.target.value; soft(); });
    },
    panel() {
      const { fd, F, g, n, c } = calc();
      return `<div><p class="lab">${fd ? 'Insured' : 'Inside the SIPC limit'}</p><div class="num big" style="${fit(usd(c.covered))}">${usd(c.covered)}</div><p class="lab">of ${usd(S.amt)}${c.over ? fd ? `. <b>${usd(c.over)}</b> has no insurance.` : `. The other <b>${usd(c.over)}</b> is still the customer’s: a firm has to keep it apart from its own money.` : '.'}</p></div><hr>
      <div><p class="lab" style="margin-bottom:.8rem"><b>How it adds up</b>${n > 1 ? `, at ${n} banks` : ''}</p><div class="tally">${g.length ? g.map(([id, x]) => `<span>${label(id, fd)}, ${x} box${x > 1 ? 'es' : ''}</span><b>${usd(x * F.box * n)}</b>`).join('') : '<span>No kind of account picked yet.</span><b></b>'}<span class="t">Most this setup covers</span><b class="t">${usd(c.all)}</b></div></div><hr>
      ${fd ? `<p class="txt">A <b>cash sweep</b> does the spreading for you: one account, with the cash placed at several banks in pieces of up to $250,000. An insured sweep may pay less than a money market fund, so compare the rate.</p><p class="lab"><a class="lnk p" href="https://edie.fdic.gov/" target="_blank" rel="noopener">Check real accounts with the FDIC’s own calculator</a></p>`
        : `<p class="txt">By rule, a brokerage keeps customers’ securities <b>apart from its own</b>. When a firm fails, accounts usually move to another firm.</p><p class="txt">Some firms buy more on top. One large brokerage lists <b>${FIG.excess.total}</b> in total, with no limit per customer on securities and ${FIG.excess.cash} per customer on cash. <a class="lnk p" href="https://www.fidelity.com/why-fidelity/safeguarding-your-accounts" target="_blank" rel="noopener">See the example</a></p>`}`;
    }
  };
})();
