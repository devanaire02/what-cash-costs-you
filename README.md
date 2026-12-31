# What Cash Costs You

What cash loses to tax, what today's money market funds would keep, how much of it is insured, and what protects it. Three sections, plus Present.

Live: https://devanaire02.github.io/what-cash-costs-you/

- **What it costs:** opens with two costs, what goes to tax and the gap to today's better fund. Below them is the calculator: pick where the cash sits, type one rate and the cash, set the filing, bracket and state; everything else follows. Four rows show what a taxable account, a Treasury, an out-of-state muni or tax-exempt fund, and an in-state muni have to pay to keep the same dollars. The panel is a reference: FZDXX and FZEXX today, with their date, what each keeps, and which one keeps more in each federal bracket (click a bracket to move the page to it).
- **What's insured:** a line runs from each person to each insured box ($250,000 FDIC, $500,000 SIPC). Cash fills the boxes in gold; cash with no box is grey. Adding a kind of account, a beneficiary or a bank adds boxes and the grey cash moves in.
- **One place or several:** a table of five things that can go wrong and who makes it right, at a bank and at a brokerage. Below it, the same cash sits behind one, two or five doors, with what each choice makes easier and its trade-off. Click a row and it plays out on all three sets of doors at once; "With protection" shows what changes. The panel explains the row and lists what helps.

No build step: edit the files and push to `main`.

## How the pictures work
`js/stage.js` keeps each part of a picture and moves it, so the same line or box glides to its new place. `js/safe.js` and `js/place.js` say where every part goes. Parts only move after a click.

## Where the numbers come from
- `data/yields.js`: the two funds' 7-day and 30-day yields. `node pipeline/yields.mjs` refreshes it from the fund company's daily table. `.github/workflows/yields.yml` does this Monday to Saturday mornings. If the table looks wrong, the script stops and the last good file stays.
- Tax brackets and state rates: read from `devanaire02/figures` (`limits.json`, `states.json`) when the page opens. `js/figures.js` holds the built-in copies and the FDIC, SIPC and Regulation E limits.
- Bond yields: pick the bond under "Where the cash sits" and type its rate; the panel links to the yield table. The table refuses automated reads, so don't script it.

## How it decides
- One rate drives everything; the two funds are only a reference. The page starts on a 4.00% CD, and picking a bank money market starts at 2.50%. Once a rate is typed, changing the kind keeps it.
- The second cost compares with whichever fund keeps more after tax, out of the funds whose minimum this much cash meets. If the typed rate already keeps as much, it shows $0.
- The state rate starts at the state's top rate and can be typed over. The whole balance is taxed in one bracket, rates are held flat, and after-tax interest stays in.
- In Illinois the tax-exempt fund is fully taxed by the state. A fund holding many states' bonds is treated as out-of-state.
- IRA and business boxes never absorb personal cash. With protection, coverage stops at 20 banks.
- Shown dollars add up: kept = earned − federal − state, each rounded first.
- Gold lines are kept, black is state tax, copper is federal tax.
- "The investment drops" draws a small dip only to show the idea; it isn't a figure.

## Checks
- Math: `node --test tests/calc.test.mjs`
- Screens (about five minutes; needs Playwright installed globally): `python3 tests/sizes.py <folder for screenshots>`. At 1366×768 zoomed to 150%, Present scrolls; everywhere else it should report no problems.
