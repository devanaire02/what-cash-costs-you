/* What it costs: one rate goes in, and everything else follows from it. It opens with two costs, what goes to tax and the gap to today's better fund.
   Below them, Each bar is that holding's interest as engraved lines;
   the gold part is the same length in every row, because every row keeps the same dollars. The panel checks the rate against two funds' yields today. */
(() => {
  const { S, $, $$, usd, pct, day, year, tax, draw, soft, on, set, typed, money, rate } = APP;
  /* [name, how it's taxed, the rate it starts at, a shorter name for the menu] */
  const KIND = { bank: ['Bank money market', 'tax', 2.5], cd: ['Bank CD', 'tax', 4], sav: ['Bank savings', 'tax'], mmf: ['Taxable money market fund', 'tax', 0, 'Taxable money market'], corp: ['Corporate bond', 'tax'], tsy: ['U.S. Treasury', 'tsy'], tef: ['Tax-exempt money market fund', 'out', 0, 'Tax-exempt money market'], out: ['Out-of-state muni bond', 'out'], home: ['In-state muni bond', 'home'] };
  const WAY = { tax: 'Bank account, CD or taxable fund', tsy: 'U.S. Treasury', out: 'Out-of-state muni or tax-exempt fund', home: 'In-state muni bond' };
  const FUND = [['FZDXX', 'Premium money market fund', 'tax', 'https://fundresearch.fidelity.com/mutual-funds/summary/31617H805'], ['FZEXX', 'Premium tax-exempt fund', 'out', 'https://fundresearch.fidelity.com/mutual-funds/summary/316341403']], GRID = 'https://digital.fidelity.com/prgw/digital/finewexp/filanding';
  /* an in-state bond is free of state tax unless the state taxes most of its own */
  const R = (way, t = tax()) => way === 'tax' ? CALC.rates('taxable', t) : way === 'tsy' ? CALC.rates('treasury', t) : CALC.rates('muni', way === 'home' ? { ...t, muniTaxed: FIG.muni.ownTaxed.includes(S.st) } : t);
  const way = () => KIND[S.kind][1], W = n => Math.round(n + 1e-6);
  /* whole dollars that add up: kept is what's left after the rounded taxes */
  const whole = (y, r) => { const x = CALC.run(S.amt, y / 100, r, S.yrs), g = W(x.gross), f = W(x.fed), t = W(x.state); return { rate: y, gross: g, fed: f, state: t, kept: g - f - t }; };
  const mine = () => whole(S.rate, R(way()));
  /* what another holding has to pay to keep the same dollars */
  const row = w => { const m = mine(); if (w === way()) return m; const r = R(w), y = CALC.match(S.rate, R(way()), r), x = CALC.run(S.amt, y / 100, r, S.yrs), g = W(x.gross), t = r.s ? r.f ? W(x.state) : g - m.kept : 0; return { rate: y, gross: g, state: t, fed: g - m.kept - t, kept: m.kept }; };
  const fund = ([f, , w], t) => whole(APP.Y[f].d7, R(w, t));
  /* the second cost: next to whichever of the two funds keeps more, out of those this much cash can open */
  const gap = () => { const open = FUND.map(F => ({ id: F[0], name: F[2] === 'out' ? 'tax-exempt fund' : 'taxable fund', ...fund(F) })).filter(f => S.amt >= FIG.min[f.id]); if (!open.length) return null; const f = open.reduce((a, b) => b.kept > a.kept ? b : a); return { ...f, less: f.kept - mine().kept }; };
  const over = () => S.yrs === 1 ? 'a year' : `over ${S.yrs} years`, two = n => n.toFixed(2) + '%', state = () => FIG.states[S.st][0];
  const note = w => { const r = R(w); return w === 'home' && r.s ? `${state()} taxes most of its own` : r.f && r.s ? 'Federal and state tax' : r.f ? 'Federal tax only' : r.s ? 'State tax only' : 'No income tax'; };
  /* which fund keeps more in each federal bracket */
  const wins = () => year().rates.map((_, i) => { const t = tax(i, i === S.br); return fund(FUND[1], t).kept > fund(FUND[0], t).kept; });
  const P = i => Math.round(year().rates[i] * 100) + '%';
  APP.keep = { mine, row, fund, gap, over, wins, FUND, way, two, P, name: () => KIND[S.kind][0] };
  APP.views.keep = {
    page() {
      const y = year(), b = [0, ...y[S.file]], top = i => i === 6 ? `over ${usd(b[6])}` : i ? `from ${usd(b[i])}` : `up to ${usd(b[1])}`, m = mine(), all = CALC.rates('taxable', tax());
      return `<div class="kicker" data-live="when">What it costs you ${over()}</div>${this.costs()}
      <div class="ask"><div class="f"><label for="kind">Where the cash sits</label><select id="kind" class="${(KIND[S.kind][3] || KIND[S.kind][0]).length > 17 ? 'long' : ''}">${Object.entries(KIND).map(([k, [n, , , m]]) => `<option value="${k}"${k === S.kind ? ' selected' : ''}>${m || n}</option>`).join('')}</select></div>
        <div class="f"><label for="rate">Its rate</label><span class="rin"><input id="rate" inputmode="decimal" autocomplete="off" value="${S.rate.toFixed(2)}"><b>%</b></span></div>
        <div class="f"><label for="amt">Cash</label><input id="amt" inputmode="decimal" autocomplete="off" value="${usd(S.amt)}" size="${Math.max(10, usd(S.amt).length)}"></div>
        <div class="ans" data-live="ans"><span>You keep ${over()}</span><span class="num" style="${APP.fitRow(usd(m.kept))}">${usd(m.kept)}</span></div></div>
      <div class="fields"><div class="f"><span>Filing</span><div class="seg" role="group" aria-label="Filing">${[['MFJ', 'Married'], ['S', 'Single']].map(([k, n]) => `<button type="button" data-file="${k}" aria-pressed="${S.file === k}">${n}</button>`).join('')}</div></div>
        <div class="f"><label for="br">Federal bracket, by taxable income</label><select id="br">${y.rates.map((r, i) => `<option value="${i}"${i === S.br ? ' selected' : ''}>${P(i)}, ${top(i)}</option>`).join('')}</select></div>
        <div class="f st"><span>State, and its top rate</span><div><select id="st" aria-label="State">${Object.entries(FIG.states).sort((a, c) => a[1][0].localeCompare(c[1][0])).map(([k, [n]]) => `<option value="${k}"${k === S.st ? ' selected' : ''}>${n}</option>`).join('')}</select><input id="sr" class="pct" inputmode="decimal" autocomplete="off" aria-label="State rate, percent" value="${S.sr}"><span>%</span></div></div>
        <div class="chks"><label class="chk" title="Applies to investment income once income passes ${usd(FIG.niitOver[S.file])}"><input type="checkbox" id="niit"${APP.niit() ? ' checked' : ''}>3.8% investment income tax</label>
        ${S.sr ? `<label class="chk"><input type="checkbox" id="mt"${APP.out() ? ' checked' : ''}>State taxes out-of-state munis</label>` : ''}</div></div>
      <div class="key"><span style="--c:var(--goldline)"><i></i>You keep</span><span style="--c:var(--ink)"><i></i>State tax</span><span style="--c:var(--copper)"><i></i>Federal tax</span><span id="unit" data-live="unit"></span><span class="r">Tax on fully taxable interest: <b>${pct(all.f + all.s)}</b></span></div>
      <div class="${this.look()}" data-live="rows"><p class="same" aria-hidden="true"><span>Every one keeps <b>${usd(m.kept)}</b> ${over()}</span></p>${Object.keys(WAY).map(this.row).join('')}</div>
      <div class="yrs"><label for="yrs">Years at this rate</label><input type="range" id="yrs" min="1" max="10" value="${S.yrs}"><output for="yrs" data-live="yrs">${S.yrs} year${S.yrs > 1 ? 's' : ''}</output></div>
      <p class="fine" data-live="fine">You could lose money by investing in a money market fund. A fund seeks to keep its value at $1.00 a share but cannot guarantee it, and some funds may charge a fee when you sell. A fund is not a bank account and is not insured by the FDIC. Its sponsor is not required to cover losses. Fund yields change daily and past yields do not promise future ones. ${S.yrs > 1 ? 'Rates are held flat and after-tax interest stays invested; actual rates will move, and a CD renews at whatever rate is offered then.' : 'The comparison holds each yield flat for a year. A CD’s rate is fixed until it matures; a bank or fund rate can change any day.'}</p>`;
    },
    costs() {
      const m = mine(), g = gap(), tax = m.fed + m.state, big = n => `<span class="num" style="--sh:${usd(n).length <= 8 ? 1 : usd(n).length <= 10 ? .82 : .62}">${usd(n)}</span>`, parts = [m.fed && `<b class="fd">${usd(m.fed)} federal</b>`, m.state && `<b>${usd(m.state)} state</b>`].filter(Boolean).join(', ');
      const at = g && `${g.id} at ${two(g.rate)}, its 7-day yield on ${day(APP.Y.asOf)}. Not FDIC insured.`;
      return `<div class="costs" data-live="costs"><div class="cost"><h1>${big(tax)} <span>goes to tax</span></h1><p>${tax ? `Of the ${usd(m.gross)} it earns: ${parts}.` : `No income tax on the ${usd(m.gross)} it earns.`}</p></div>
      <div class="cost">${!g ? `<h2><span>Too small for either fund</span></h2><p>They start at ${usd(FIG.min.FZEXX)} and ${usd(FIG.min.FZDXX)}.</p>` : g.less > 0 ? `<h2>${big(g.less)} <span>less than the <i class="nb">${g.name}</i> would keep</span></h2><p>${at}</p>` : `<h2>${big(0)} <span>less than the <i class="nb">${g.name}</i> would keep</span></h2><p>It keeps ${g.less ? usd(-g.less) + ' more than' : 'the same as'} ${at}</p>`}</div></div>`;
    },
    look: () => `rows s${S.stage} m${Object.keys(WAY).indexOf(way()) + 1}${S.alone ? ' alone' : ''}`,
    row(w) {
      const r = row(w), me = w === way();
      return `<div class="row${me ? ' mine' : ''}" data-way="${w}"><div class="who"><h2>${me ? KIND[S.kind][0] : WAY[w]}${me ? '<span class="tagn">Yours</span>' : ''}</h2><p>${note(w)}</p></div><div class="rt"><small>${me ? 'pays' : 'has to pay'}</small><span class="num">${two(r.rate)}</span></div>
      <div class="bar"><svg aria-hidden="true"></svg><small>Earns ${usd(r.gross)}<span class="tf"> · Federal tax ${r.fed ? usd(r.fed) : 'none'}</span><span class="ts"> · State tax ${r.state ? usd(r.state) : 'none'}</span></small></div></div>`;
    },
    wire() {
      $('.costs').dataset.show = S.cost;
      /* the engraving */
      const max = Math.max(...Object.keys(WAY).map(w => row(w).gross), 1), svgs = $$('.bar svg'), w = svgs[0].clientWidth, unit = CALC.unit(max, Math.max(20, w / 4.4)), step = APP.even((w - 12) / (max / unit)), kept = Math.round(mine().kept / unit);
      $('#unit').textContent = `Each line is ${unit < 1 ? '$' + unit : usd(unit)} of interest`;
      svgs.forEach(s => { const r = row(s.closest('.row').dataset.way), h = 100, f = Math.round(r.fed / unit), n = Math.max(kept, Math.round(r.gross / unit)), sw = Math.min(2.3, Math.max(1, step * .4)), cut = !r.state ? kept : !r.fed ? n : Math.max(kept, n - f);
        /* a clear gap before each tax, so the parts read apart even without color */
        const line = i => { const x = (i + .5) * step + (i >= kept ? 5 : 0) + (i >= cut && cut > kept ? 5 : 0); return `M${x.toFixed(2)} 0V${h}`; }, seg = (a, b, c) => { let d = ''; for (let i = a; i < b; i++) d += line(i); return `<path class="${c}" d="${d}" stroke-width="${sw}"/>`; };
        s.setAttribute('viewBox', `0 0 ${w} ${h}`); s.setAttribute('preserveAspectRatio', 'none'); s.innerHTML = seg(0, kept, 'kep') + seg(kept, cut, 'sta') + seg(cut, n, 'fed'); });
      /* the rule that shows every row keeps the same */
      const same = $('.same'), from = svgs[0].getBoundingClientRect().left - same.getBoundingClientRect().left, x = kept * step + 2; $('.rows').style.setProperty('--k', (x / w).toFixed(4)); same.classList.toggle('left', $('span', same).offsetWidth > from + x);
      typed('#amt', money, v => { if (v > 0) S.amt = v; }); typed('#sr', rate, v => { if (v !== '') S.sr = v; }); typed('#rate', rate, v => { if (v !== '') { S.rate = v; S.typed = true; } });
      const sel = (q, use) => { const e = $(q); on(e, 'change', () => { use(e.type === 'checkbox' ? e.checked : e.value); draw(); }); };
      sel('#kind', v => { S.kind = v; if (!S.typed && KIND[v][2]) S.rate = KIND[v][2]; }); sel('#br', v => { S.br = +v; S.niit = null; }); sel('#niit', v => S.niit = v); sel('#mt', v => S.muniTax = v); sel('#st', v => { S.st = v; S.sr = FIG.states[v][1]; S.muniTax = null; });
      on($('#yrs'), 'input', e => { S.yrs = +e.target.value; soft(); }); $$('[data-file]').forEach(b => on(b, 'click', () => set('file', b.dataset.file))); $$('[data-br]').forEach(b => on(b, 'click', () => { S.niit = null; set('br', +b.dataset.br); const e = $(`[data-br="${b.dataset.br}"]`); e && e.focus({ preventScroll: true }); }));
    },
    panel() {
      const m = mine(); if (S.math) { const k = Math.min(S.stage, 4) - 1, v = [m.gross, m.gross - m.fed, m.kept, m.kept][k]; return `<div><p class="lab">${['Interest before tax', 'After federal tax', 'After federal and state tax', 'What you keep'][k]}</p><div class="num big" style="${APP.fit(usd(v))}">${usd(v)}</div><p class="lab">${k ? `of the ${usd(m.gross)} it earned` : `from ${usd(S.amt)} at ${two(S.rate)}`}</p></div>`; }
      const win = wins(), f = win.indexOf(true), all = win.every(Boolean), none = !win.some(Boolean), clean = f >= 0 && win.slice(f).every(Boolean);
      const say = all ? '<b>FZEXX</b> keeps more in every bracket.' : none ? '<b>FZDXX</b> keeps more in every bracket.' : clean ? `<b>FZDXX</b> keeps more through the ${P(f - 1)} bracket, <b>FZEXX</b> from ${P(f)} up.` : 'It depends on the bracket.';
      return `<div class="today"><h2>Today’s rates, for reference</h2><p class="lab">7-day yields as of ${day(APP.Y.asOf, 1)}</p></div>
      ${FUND.map(F => { const [id, n, , url] = F, r = fund(F), d = r.kept - m.kept, low = S.amt < FIG.min[id]; return `<div class="fund"><p class="lab"><b>${n}</b> <a class="lnk" href="${url}" target="_blank" rel="noopener">${id}</a></p><div class="pair"><span><span class="num">${two(APP.Y[id].d7)}</span><small>7-day yield</small></span><span><span class="num g" style="${APP.fitRow(usd(r.kept))}">${usd(r.kept)}</span><small>kept ${over()}</small></span></div>
        <p class="lab">${d ? `<b>${usd(Math.abs(d))} ${d > 0 ? 'more' : 'less'}</b> than your ${two(S.rate)}.` : `The same as your ${two(S.rate)}.`} 30-day yield ${two(APP.Y[id].d30)}; ${low ? `<b>below its ${usd(FIG.min[id])} minimum</b>` : `${usd(FIG.min[id])} minimum`}.</p></div>`; }).join('<hr>')}<hr>
      <div><p class="lab"><b>Which fund keeps more, by federal bracket</b></p><div class="trade" role="group" aria-label="Federal bracket">${win.map((w, i) => `<button type="button" data-br="${i}" class="${w ? 'y' : ''}${i === S.br ? ' me' : ''}" aria-pressed="${i === S.br}" aria-label="${P(i)} bracket: ${w ? 'FZEXX' : 'FZDXX'} keeps more">${P(i)}</button>`).join('')}</div><p class="lab">${say} Gold is FZEXX. <span class="noprint">Click a bracket to see the page at that rate.</span></p></div>
      <p class="lab"><a class="lnk p" href="${GRID}" target="_blank" rel="noopener">See today’s bond yields</a></p>`;
    }
  };
})();
