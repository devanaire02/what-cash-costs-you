/* One place or several: who makes it right when something goes wrong, then the same cash behind one, two or five doors.
   Picking a row plays it out on all three sets of doors at once, and the switch shows what protection changes. */
(() => {
  const { S, $, $$, usd, on, set } = APP, PICS = { 1: STAGE('d1'), 2: STAGE('d2'), 5: STAGE('d5') }, WORD = { 1: 'One', 2: 'Two', 5: 'Five' };
  const share = n => S.amt / n, cov = () => APP.insured({ ...S, side: 'fdic', banks: 1 }).c.personal || FIG.fdic.box, most = () => 20 * cov(), over = n => Math.max(0, share(n) - cov());
  const short = v => { const t = (x, u) => '$' + String(+x.toFixed(x < 10 ? 2 : x < 100 ? 1 : 0)) + u; return v >= 999500 ? t(v / 1e6, 'M') : v >= 1000 ? t(v / 1e3, 'K') : '$' + Math.round(v); };
  /* id, name, at a bank, at a brokerage, headline, text, links, what helps, the outcome for n places (as it is, then protected) */
  const CASES = [
    { id: 'bank', n: 'The bank fails', a: ['FDIC insurance', 'pays up to the limit, usually the next business day'], b: ['Not affected', 'unless cash was swept to that bank; then FDIC'], h: 'The FDIC pays.', t: 'Insured deposits usually move to a healthy bank, or a check goes out. Money over the limit becomes a claim on whatever the failed bank’s assets bring in.', l: [['https://www.fdic.gov/resources/deposit-insurance/faq', 'FDIC questions and answers']],
      help: ['Accounts titled to add coverage, such as naming beneficiaries', 'A sweep that spreads cash across banks', 'A second bank, if the cash has to stay in deposits'],
      out: (n, g) => !over(n) ? n === 1 ? `All ${usd(share(n))} is insured.` : `${usd(share(n))} was there, all insured.` : !g ? `${usd(cov())} is insured. ${usd(over(n))} isn’t.` : share(n) <= most() ? `All ${usd(share(n))} can be insured.` : `Up to ${usd(most())} insured, across 20 banks.` },
    { id: 'firm', n: 'The brokerage fails', a: ['Not affected', 'a bank account is separate'], b: ['SIPC protection', 'replaces missing cash and securities, up to the limit'], h: 'You still own what you own.', t: 'Customers’ securities are kept apart from the firm’s own. Accounts usually move to another brokerage, and SIPC fills in only what’s missing, up to <b>$500,000</b>.', l: [['https://www.finra.org/investors/insights/if-brokerage-firm-closes-its-doors', 'FINRA on a brokerage closing']],
      help: ['A firm that belongs to SIPC', 'Statements saved, so you can show what you own', 'Any coverage the firm carries above SIPC'],
      out: (n, g) => g ? `${WORD[n]} set${n > 1 ? 's' : ''} of statements to save.` : n === 1 ? 'It’s still yours. All of it has to move.' : `It’s still yours. ${usd(share(n))} has to move.` },
    { id: 'login', n: 'Someone gets into your account', a: ['Federal law limits your loss', 'on personal accounts, if you report it quickly'], b: ['The firm’s own guarantee', 'read its terms; they differ by firm'], h: 'Speed matters most.', t: `Neither FDIC nor SIPC covers hacking. At a bank, federal law caps a personal loss at <b>$${FIG.regE.early}</b> if a lost card or login is reported within two business days, then <b>$${FIG.regE.late}</b>. Past ${FIG.regE.days} days from the statement, later losses can be yours. Many brokerages promise to repay unauthorized activity; read the terms.`, l: [['https://www.consumerfinance.gov/rules-policy/regulations/1005/6', 'The federal rule'], ['https://www.fidelity.com/security/customer-protection-guarantee', 'An example of a brokerage guarantee']],
      help: ['A password used nowhere else', 'A passkey or an app code, not a text', 'Alerts on every transfer', 'A trusted contact on file'],
      out: (n, g) => g ? `${WORD[n]} door${n > 1 ? 's' : ''} to lock well.` : n === 1 ? `All ${usd(share(n))} is behind that door.` : `${usd(share(n))} is behind that door.` },
    { id: 'trick', n: 'You’re tricked into sending money', a: ['Usually no one', 'you approved the transfer'], b: ['Usually no one', 'guarantees cover activity you didn’t approve'], h: 'This is the gap.', t: 'If you send the money yourself, the law generally treats it as approved, and a wire is very hard to pull back. What helps comes first.', l: [['https://www.consumerfinance.gov/compliance/compliance-resources/deposit-accounts-resources/electronic-fund-transfers/electronic-fund-transfers-faqs', 'CFPB on unauthorized transfers']],
      help: ['Hang up, then call a number you already have', 'A trusted contact on file', 'A lock on transfers, where the firm offers one'],
      out: (n, g) => g ? n === 1 ? 'A trusted contact at one firm.' : `A trusted contact at ${n === 2 ? 'both' : 'all five'} firms.` : `Up to ${usd(share(n))} could be sent.` },
    { id: 'drop', n: 'The investment drops', a: ['Deposits don’t', 'a CD or savings balance holds its value'], b: ['No one', 'insurance never covers a market loss'], h: 'Insurance isn’t for this.', t: 'A money market fund seeks to hold at $1.00 a share but can’t guarantee it. A muni bond’s price moves until it matures, and its issuer could fail to pay. A higher after-tax rate comes with those trade-offs.', l: [['https://www.sipc.org/for-investors/what-sipc-protects', 'SIPC on what it protects']],
      help: ['Bill money kept in deposits or a CD', 'Shorter maturities, which move less', 'Bonds held until they mature, if the issuer can pay'],
      out: (n, g) => g ? 'Kept in deposits, it holds its value.' : n === 1 ? 'The whole drop, in one place.' : `The same drop, split ${n === 2 ? 'two' : 'five'} ways.` }];
  const PL = [['One place', 1, 'One login to guard well, one statement to read, and one call for a spouse if something happens to you.', 'One firm’s outage or a frozen account can stop everything for a few days.'],
    ['Two places', 2, 'A bank for bills and a brokerage for the rest. If one is locked, the other still pays the mortgage.', 'Two logins and two sets of beneficiary forms to keep current.'],
    ['Several places', 5, 'More FDIC boxes when the cash has to stay in deposits.', 'Every door is another login to steal, another statement to miss and another form to update. A sweep can open the same boxes behind one door.']];
  const cur = () => S.case == null ? null : CASES[S.case];

  /* 60 lines of cash in every column, at the same spacing. More places only puts more walls and doors around the same lines. */
  function picture(n, joined, jump) {
    const slot = $('#pl' + n); if (slot === null && !PICS[n].el.isConnected) return; const pic = PICS[n], [W, H] = pic.mount(slot || pic.el), r = pic.px(), c = cur(), id = c && c.id, g = S.guard, out = [], put = (...a) => out.push(a), f1 = v => v.toFixed(1), at = (x, y, more = '') => ({ transform: `translate(${f1(x)}px,${f1(y)}px)${more}` });
    const q = 60 / n, pad = .5 * r, gap = (n === 5 ? .6 : 1.3) * r, sp = (W - 10 * pad - 4 * .6 * r) / 60, foot = 1.75 * r, vh = Math.min(H - foot - 1.3 * r, 21 * r), top = H - foot - vh, lh = vh - 2 * pad, all = 60 * sp + 2 * pad, w = q * sp + 2 * pad;
    const V = Array.from({ length: n }, (_, k) => joined ? { x: 0, w: all, c: all / 2 } : { x: k * (w + gap), w, c: k * (w + gap) + w / 2 });
    const hit = id === 'bank' ? 0 : id === 'firm' ? n - 1 : Math.floor(n / 2), all5 = id === 'drop', open = (id === 'login' || id === 'trick') && !g, ok = id === 'bank' ? Math.min(share(n), g ? most() : cov()) / share(n) : 1;
    V.forEach((v, k) => put('v' + k, 'rect', { class: 'vault' + (k === hit && (id === 'bank' || id === 'firm' || open) ? ' hit' : ''), rx: 3 }, { x: f1(v.x + .8) + 'px', y: f1(top) + 'px', width: f1(v.w - 1.6) + 'px', height: f1(vh) + 'px' }));
    for (let i = 0; i < 60; i++) { const k = Math.floor(i / q), m = i % q, mine = k === hit && !joined, X = joined ? pad + (i + .5) * sp : V[k].x + pad + (m + .5) * sp, away = mine && id === 'trick' && !g, off = mine && ((id === 'login' && !g) || (id === 'bank' && m >= q * ok - 1e-9)), s = all5 && !g ? .88 : 1;
      put('m' + i, 'path', { class: 'cash' + (away ? ' gone' : off ? ' off' : ''), d: `M0 0V${f1(lh)}` }, at(X, top + pad + lh * (1 - s) - (away ? 1.5 * r : 0), ` scale(1,${s})`)); }
    /* more insurance at the same bank: the cash sits in boxes of $250,000 */
    if (id === 'bank' && g && over(n)) { const p = Math.min(20, Math.ceil(share(n) / FIG.fdic.box)); for (let j = 1; j < p; j++) put('d' + j, 'path', { class: 'part', d: `M0 0V${f1(vh)}` }, at(V[hit].x + pad + q * sp * j / p, top)); }
    /* the doors: every one the same size, whatever is behind it */
    const dw = Math.min((12 * sp + 2 * pad) * .66, vh * .62 / 1.87), z = dw / 60;
    V.forEach((v, k) => { const o = open && k === hit, X = v.c - dw / 2, Y = top + vh - 112 * z, turn = (x, y) => { const u = (x - 7) / 46; return o ? [7 + 46 * u * .4, 59.5 + (y - 59.5) * (1 + u * .1)] : [x, y]; }, poly = pts => 'M' + pts.map(p => turn(...p).map(e => (e * z).toFixed(2)).join(' ')).join('L') + 'Z', shape = (key, cls, pts) => { const d = poly(pts); put(key + k, 'path', { class: cls, d }, { ...at(X, Y), d: `path("${d}")` }); }, box = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], e = t => (t * z).toFixed(2);
      put('g' + k, 'path', { class: 'jamb', d: `M0 ${e(112)}V${e(8)}Q0 0 ${e(8)} 0H${e(52)}Q${e(60)} 0 ${e(60)} ${e(8)}V${e(112)}Z` }, at(X, Y)); put('h' + k, 'path', { class: 'hole', d: `M${e(7)} ${e(7)}H${e(53)}V${e(112)}H${e(7)}Z` }, at(X, Y));
      shape('l', 'leaf', box(7, 7, 53, 112)); shape('p', 'pane', box(15, 18, 45, 52)); shape('r', 'pane', box(15, 66, 45, 100)); const kn = turn(48.5, 59); put('o' + k, 'circle', { class: 'knob', r: f1(Math.max(1.6, 2.7 * z)) }, at(X + kn[0] * z, Y + kn[1] * z));
      const st = (id === 'bank' || id === 'firm') && k === hit && !g ? 'stuck' : g && (id === 'login' || id === 'trick' || id === 'firm' || (id === 'bank' && k === hit && over(n))) ? 'set' : ''; if (st && !joined) { const y = Y + 59 * z; put('i' + k, 'circle', { class: 'lk ' + st, r: f1(.85 * r) }, at(v.c, y)); put('j' + k, 'path', { class: 'lkk ' + st, d: 'M-4.5 -1H4.5V6H-4.5ZM-2.8 -1V-3.6A2.8 2.8 0 0 1 2.8 -3.6V-1' }, at(v.c, y, ` scale(${(r / 19).toFixed(3)})`)); } });
    const fs = Math.max(12, 1.02 * r), amt = short(joined ? S.amt : share(n)), tight = !joined && n > 1 && amt.length * fs * .6 + 4 > w + gap, end = V[n - 1];
    (joined ? [V[0]] : tight ? [{ c: (end.x + end.w) / 2 }] : V).forEach((v, k) => put('a' + k, 'text', { class: 'amtk', 'text-anchor': 'middle', 'font-size': f1(fs) }, at(v.c, top + vh + 1.35 * r), amt + (tight ? ' each' : '')));
    pic.draw(W, H, out, `${WORD[n]} place${n > 1 ? 's' : ''}, ${usd(share(n))} behind ${n > 1 ? 'each door' : 'the door'}.${c ? ' ' + c.out(n, g) : ''}`, jump);
  }
  const seg = () => `<div class="seg" role="group" aria-label="Protection"><button type="button" data-guard="" aria-pressed="${!S.guard}">As it is</button><button type="button" data-guard="1" aria-pressed="${S.guard}">With protection</button></div>`;
  APP.views.place = {
    page: () => { const c = cur(), doors = S.only === 'doors'; return `<div class="kicker">One place or several</div><h1>${doors ? 'Every place you add is another door to guard.' : 'What can go wrong, and who makes it right.'}</h1>
      ${doors ? '' : `<div class="cases"><div class="case hd"><span>If this happens</span><span>Money at a bank</span><span>Money at a brokerage</span></div>${CASES.map((k, i) => `<button type="button" class="case${S.upto != null && i > S.upto ? ' later' : ''}" data-case="${i}" aria-pressed="${S.case === i}"><strong>${k.n}</strong>${[k.a, k.b].map(([h, t]) => `<span class="${/^(Usually no|No one)/.test(h) ? 'no' : ''}"><b>${h}</b>${t}</span>`).join('')}</button>`).join('')}</div>
      <div class="tie"><p>${c.n}. ${S.guard ? 'Here’s what protection changes.' : `Here’s what that does to ${usd(S.amt)}.`}</p>${seg()}</div>`}
      <div class="doors${S.only === 'doors' ? ' solo' : S.only ? ' ' + S.only : ''}">${PL.map(([name, n, w, t]) => `<div class="door"><div id="pl${n}" class="stage"></div><h2>${name}</h2><p class="res">${c ? c.out(n, S.guard) : ''}</p><p class="why"><b>What it makes easier.</b> ${w}</p><p class="why"><b>The trade-off.</b> ${t}</p></div>`).join('')}</div>`; },
    wire(arrived) {
      /* coming in from another section, the same cash starts as one block and the walls slide in */
      if (arrived && !S.joined && !document.body.classList.contains('presenting')) for (const n of [1, 2, 5]) picture(n, true, true);
      for (const n of [1, 2, 5]) picture(n, S.joined);
      const keep = (a, fn) => $$(`[${a}]`).forEach(b => on(b, 'click', () => { const v = b.getAttribute(a); fn(v); const e = $(`[${a}="${v}"]`); e && e.focus({ preventScroll: true }); }));
      keep('data-case', v => { S.guard = false; set('case', +v); }); keep('data-guard', v => set('guard', !!v));
    },
    panel() {
      const c = cur(); if (!c) return `<div><p class="lab">In every column</p><div class="num big" style="${APP.fit(usd(S.amt))}">${usd(S.amt)}</div><p class="lab">the same cash</p></div><hr><div class="tally"><span>One place</span><b>${usd(share(1))} behind 1 door</b><span>Two places</span><b>${usd(share(2))} behind each</b><span>Five places</span><b>${usd(share(5))} behind each</b></div>`;
      return `<div><p class="lab">${c.n}</p><h2 style="margin-top:.5rem;color:var(--bright)">${c.h}</h2></div><p class="txt">${c.t}</p><p class="lab lks" style="margin-top:0">${c.l.map(([u, l]) => `<a class="lnk p" href="${u}" target="_blank" rel="noopener">${l}</a>`).join('')}</p><hr><div class="helps${S.guard ? ' on' : ''}"><p class="lab"><b>What helps</b></p><ul>${c.help.map(h => `<li>${h}</li>`).join('')}</ul></div>`;
    }
  };
})();
