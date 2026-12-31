/* Present: one idea at a time, on his click. Everything he typed is put back when he leaves. */
window.PRESENT = (() => {
  const { S, $, usd, draw } = APP, K = APP.keep; let i = -1, kept = null, lock = 0;
  const keep = { view: 'keep', stage: 4, yrs: 1, math: true, alone: true, cost: 2 }, safe = { view: 'safe', side: 'fdic', own: false, joint: false, trust: false, ira: false, biz: false, banks: 1 }, place = { view: 'place', guard: false, joined: false, only: 'acts', upto: null };
  const at = (c, guard = false) => ({ ...place, case: c, upto: c, guard }), flip = () => kept.br >= 4 ? 3 : 6;
  /* a holding named the way it reads mid-sentence */
  const own = () => { const n = K.name(); return /^U\.S\./.test(n) ? 'a U.S. Treasury' : (/^[AEIO]/.test(n) ? 'an ' : 'a ') + (/^Bank CD/.test(n) ? 'bank CD' : n[0].toLowerCase() + n.slice(1)).replace(/^bank savings/, 'bank savings account'); };
  const solo = { joint: () => S.couple, own: () => !S.couple };
  const tax = () => K.mine().fed + K.mine().state;
  const STEPS = [
    [{ ...keep, cost: 1 }, () => tax() ? `Cash can cost you in two ways. The first is tax: ${usd(tax())} of the ${usd(K.mine().gross)} it earns.` : 'Cash can cost you in two ways. The first is tax, and this one owes none.'],
    [{ ...keep }, () => { const g = K.gap(); return !g ? 'The second is a lower rate. This amount is below what either fund asks for.' : g.less > 0 ? `The second is the gap to today’s ${g.name}: ${usd(g.less)} a year.` : `The second is a lower rate. This one keeps ${g.less ? 'more than' : 'the same as'} today’s ${g.name}.`; }],
    [{ ...keep, stage: 1 }, () => `${usd(S.amt)} in ${own()} at ${K.two(S.rate)} earns ${usd(K.mine().gross)} in a year.`],
    [{ ...keep, stage: 2 }, () => K.mine().fed ? `Federal tax takes ${usd(K.mine().fed)} of it.` : 'Federal tax skips this one.'],
    [{ ...keep, stage: 3 }, () => K.mine().state ? `The state takes ${usd(K.mine().state)}.` : S.sr ? 'The state leaves this one alone.' : 'This state has no income tax, so nothing more comes out.'],
    [{ ...keep }, () => `What’s left, ${usd(K.mine().kept)}, is what you keep.`],
    [{ ...keep, alone: false }, () => `These rates all keep the same ${usd(K.mine().kept)}. The less tax, the less it has to pay.`],
    [{ ...keep, alone: false, math: false }, () => 'And this is what two funds pay today, next to that.'],
    [{ ...keep, alone: false, math: false, br: flip, niit: null }, () => { const f = K.fund, a = f(K.FUND[0]).kept, b = f(K.FUND[1]).kept; return `In the ${K.P(S.br)} bracket, the ${b > a ? 'tax-exempt fund' : 'taxable fund'} keeps more of the two.`; }],
    [{ ...keep, alone: false, math: false, yrs: 5 }, () => 'Five years of the same rates, with the interest left in.'],
    [{ ...safe, ...solo }, () => S.couple ? 'Two people and one joint account: two boxes of $250,000.' : 'One person, one account: one box of $250,000.'],
    [{ ...safe, joint: solo.joint, own: true }, () => S.couple ? 'An account in each name opens two more at the same bank.' : 'Everything in that one name shares the one box.'],
    [{ ...safe, joint: solo.joint, own: true, trust: true }, () => 'Naming beneficiaries adds a box for each one, up to five for each owner.'],
    [{ ...safe, joint: solo.joint, own: true, trust: true, ira: true, biz: true }, () => 'IRA money and business money get boxes of their own.'],
    [{ ...safe, ...solo, banks: 5 }, () => 'Or keep the simple account and spread it over five banks. A sweep can do that for you.'],
    [{ ...safe, ...solo, side: 'sipc' }, () => 'A brokerage has a different backstop: $500,000 if the firm fails and assets are missing.'],
    [{ ...place, only: 'doors', joined: true, case: null }, () => `The same ${usd(S.amt)}, three times.`],
    [{ ...place, only: 'doors', case: null }, () => 'One door, two or five. The more doors, the less behind each one.'],
    [at(0), () => 'If a bank fails, the FDIC pays up to the limit.'], [at(0, true), () => 'Beneficiaries, a sweep or a second bank bring more of it under the limit.'],
    [at(1), () => 'If a brokerage fails, what you own is still yours.'],
    [at(2), () => 'If someone gets in, how fast you report it matters most.'], [at(2, true), () => 'The same good locks work on every door. More doors, more to lock.'],
    [at(3), () => 'If you send it yourself, there is usually no one to make it right.'], [at(3, true), () => 'So what helps comes first: hang up, and call a number you already have.'],
    [at(4), () => 'And no insurance covers a market loss, however many places you use.'],
    [{ ...place, only: 'doors', case: null }, () => 'One, two or several: each makes something easier and something harder.']];
  /* moving between tax steps recolors the same lines instead of drawing new ones */
  const paint = was => { const r = $('.rows'); if (r && S.view === 'keep' && was.view === 'keep' && document.body.dataset.view === 'keep' && was.yrs === S.yrs && was.br === S.br && was.niit === S.niit) { r.className = APP.views.keep.look(); $('#panel').innerHTML = APP.views.keep.panel(); document.body.classList.toggle('math', S.math); APP.views.keep.wire(); } else draw(); };
  const show = n => { const was = { ...S }; i = n; const [p, cap] = STEPS[n]; Object.assign(S, { br: kept.br, niit: kept.niit }); for (const k in p) S[k] = typeof p[k] === 'function' ? p[k]() : p[k]; paint(was); $('#cap').textContent = cap(); $('#back').setAttribute('aria-disabled', n === 0); $('#next').setAttribute('aria-disabled', n === STEPS.length - 1); lock = Date.now() + 900; };
  const step = d => { const n = i + d; if (Date.now() < lock || n < 0 || n >= STEPS.length) return; show(n); }, first = v => STEPS.findIndex(([p]) => p.view === v);
  function start() { kept = { ...S }; document.body.classList.add('presenting'); $('.ctl').hidden = false; const v = S.view; S.view = ''; show(first(v)); lock = 0; scrollTo(0, 0); document.activeElement.blur(); }
  function exit() { if (i < 0) return; const v = S.view; i = -1; Object.assign(S, kept, { view: v }); document.body.classList.remove('presenting'); $('.ctl').hidden = true; draw(); }
  /* the fully revealed view of the section he's in */
  const full = () => show({ keep: 7, safe: first('safe') + 3, place: STEPS.length - 1 }[S.view]);
  function wire() { $('#present').addEventListener('click', start); $('#next').addEventListener('click', () => step(1)); $('#back').addEventListener('click', () => step(-1)); $('#full').addEventListener('click', full); $('#exit').addEventListener('click', exit); $('.ctl').addEventListener('click', e => { if (e.detail) document.activeElement.blur(); });
    addEventListener('keydown', e => { if (i < 0 || e.metaKey || e.ctrlKey || e.altKey || /INPUT|SELECT|OPTION/.test(e.target.tagName)) return; const k = e.key; if (k === 'ArrowRight' || k === 'PageDown' || (k === ' ' && e.target.tagName !== 'BUTTON')) { e.preventDefault(); step(1); } else if (k === 'ArrowLeft' || k === 'PageUp') { e.preventDefault(); step(-1); } else if (k === 'f' || k === 'F') full(); else if (k === 'Escape') exit(); }); }
  return { wire, exit, show, STEPS, get at() { return i; } };
})();
