/* ── FIGURES ── the only place this page keeps yearly or legal figures. Brackets and state rates are read from the shared
   files at devanaire02.github.io/figures when the page opens; these are the built-in copies it falls back to.
   Fund yields come from data/yields.js, which the daily job rewrites. */
(function (g) {
  const FIG = {
    /* taxable income where the 12, 22, 24, 32, 35 and 37 percent brackets start */
    years: {"2026": {"MFJ": [24800, 100800, 211400, 403550, 512450, 768700], "S": [12400, 50400, 105700, 201775, 256225, 640600], "rates": [0.1, 0.12, 0.22, 0.24, 0.32, 0.35, 0.37], "niit": 0.038, "source": "IRS, by way of the shared planning figures (limits.json)", "lastVerified": "2026-12-17"}, "2027": {"MFJ": [25600, 104050, 218250, 416650, 529100, 793650], "S": [12800, 52025, 109125, 208325, 264550, 661375], "rates": [0.1, 0.12, 0.22, 0.24, 0.32, 0.35, 0.37], "niit": 0.038, "source": "IRS, by way of the shared planning figures (limits.json)", "lastVerified": "2026-12-17"}},
    /* top state rate on interest, percent */
    states: {"AL": ["Alabama", 5], "AK": ["Alaska", 0], "AZ": ["Arizona", 2.5], "AR": ["Arkansas", 3.7], "CA": ["California", 13.3], "CO": ["Colorado", 4.4], "CT": ["Connecticut", 6.99], "DE": ["Delaware", 6.6], "DC": ["Washington, D.C.", 10.75], "FL": ["Florida", 0], "GA": ["Georgia", 4.99], "HI": ["Hawaii", 11], "ID": ["Idaho", 5.3], "IL": ["Illinois", 4.95], "IN": ["Indiana", 2.95], "IA": ["Iowa", 3.8], "KS": ["Kansas", 5.58], "KY": ["Kentucky", 3.5], "LA": ["Louisiana", 3], "ME": ["Maine", 9.15], "MD": ["Maryland", 6.5], "MA": ["Massachusetts", 9], "MI": ["Michigan", 4.25], "MN": ["Minnesota", 9.85], "MS": ["Mississippi", 4], "MO": ["Missouri", 4.7], "MT": ["Montana", 5.65], "NE": ["Nebraska", 4.55], "NV": ["Nevada", 0], "NH": ["New Hampshire", 0], "NJ": ["New Jersey", 10.75], "NM": ["New Mexico", 5.9], "NY": ["New York", 10.9], "NC": ["North Carolina", 3.99], "ND": ["North Dakota", 2.5], "OH": ["Ohio", 2.75], "OK": ["Oklahoma", 4.5], "OR": ["Oregon", 9.9], "PA": ["Pennsylvania", 3.07], "RI": ["Rhode Island", 5.99], "SC": ["South Carolina", 5.21], "SD": ["South Dakota", 0], "TN": ["Tennessee", 0], "TX": ["Texas", 0], "UT": ["Utah", 4.45], "VT": ["Vermont", 8.75], "VA": ["Virginia", 5.75], "WA": ["Washington", 0], "WV": ["West Virginia", 4.58], "WI": ["Wisconsin", 7.65], "WY": ["Wyoming", 0]},
    statesVerified: '2026-12-15',
    niitOver: { MFJ: 250000, S: 200000, source: 'IRC §1411 (not indexed)', lastVerified: '2026-12-30' },
    /* states that leave other states' bonds alone, and states that tax most of their own */
    muni: { outFree: ['ND', 'DC'], ownTaxed: ['IL', 'IA', 'WI'], source: 'Investment Company Institute state survey, December 2025; Illinois Publication 101; Wisconsin DOR', lastVerified: '2026-12-30' },
    fdic: { box: 250000, maxBen: 5, source: 'FDIC, Your Insured Deposits; 12 CFR 330', lastVerified: '2026-12-30' },
    sipc: { box: 500000, cash: 250000, source: 'SIPC, What SIPC Protects', lastVerified: '2026-12-30' },
    regE: { early: 50, late: 500, days: 60, source: '12 CFR 1005.6', lastVerified: '2026-12-30' },
    excess: { total: '$1 billion', cash: '$1.9 million', lastVerified: '2026-12-30' },
    yields: { asOf: '2026-12-29', FZDXX: { d7: 4.06, d30: 3.96 }, FZEXX: { d7: 2.88, d30: 2.74 } },
    min: { FZDXX: 100000, FZEXX: 25000 }
  };
  g.FIG = FIG;
})(typeof window !== 'undefined' ? window : globalThis);
