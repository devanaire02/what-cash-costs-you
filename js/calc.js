/* The math, with no page in it, so the tests can check it. */
(function (g) {
  const C = {
    /* share of the interest that goes to federal and state tax. kind: taxable, treasury, muni */
    rates(kind, { fed, niit, st, muniTaxed }) {
      if (kind === 'muni') return { f: 0, s: muniTaxed ? st : 0 };
      return { f: fed + niit, s: kind === 'treasury' ? 0 : st };
    },
    /* what a rate earns, loses to tax and keeps; after-tax interest stays in and earns the same rate */
    run(amt, y, r, yrs) {
      const left = 1 - r.f - r.s, kept = amt * (Math.pow(1 + y * left, yrs) - 1), gross = left > 0 ? kept / left : 0;
      return { gross, fed: gross * r.f, state: gross * r.s, kept };
    },
    /* the rate of kind B that keeps as much as rate y of kind A */
    match: (y, a, b) => y * (1 - a.f - a.s) / (1 - b.f - b.s),
    /* insured boxes at one bank: [group, how many, whose money] */
    fdic(o, F) {
      const n = o.couple ? 2 : 1, b = Math.min(o.ben, F.maxBen);
      return [['own', o.own ? n : 0], ['joint', o.joint && o.couple ? 2 : 0], ['trust', o.trust ? n * b : 0], ['ira', o.ira ? n : 0], ['biz', o.biz ? 1 : 0]];
    },
    sipc(o) {
      const n = o.couple ? 2 : 1;
      return [['own', o.own ? n : 0], ['joint', o.joint && o.couple ? 1 : 0], ['trust', o.trust ? 1 : 0], ['ira', o.ira ? n : 0], ['biz', o.biz ? 1 : 0]];
    },
    /* personal money fills personal boxes; IRA and business boxes only hold their own */
    cover(groups, box, places, cash) {
      const sum = f => groups.filter(f).reduce((a, [, n]) => a + n, 0) * box * places, own = sum(([k]) => k !== 'ira' && k !== 'biz');
      return { personal: own, all: sum(() => true), covered: Math.min(cash, own), over: Math.max(0, cash - own) };
    },
    /* a round number of dollars for each engraved line, so the longest bar has at most `lines` of them */
    unit(max, lines) { const raw = max / lines, p = Math.pow(10, Math.floor(Math.log10(raw))); return [1, 2, 2.5, 5, 10].map(k => k * p).find(v => v >= raw - 1e-9); }
  };
  g.CALC = C;
})(typeof window !== 'undefined' ? window : globalThis);
