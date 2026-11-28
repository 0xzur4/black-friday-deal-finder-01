# FridayFinder — Black Friday 2026 deal board

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/0xzur4/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/0xzur4/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

A static Black Friday deal finder: 48 real deals from Amazon, Walmart, Best Buy, Target and B&H Photo, each checked at its store on 28 Nov 2026, with an honest verdict on whether each one is really a deal. Search, filter by category, store and discount, and sort by biggest discount, most dollars saved, or price. Every deal page shows the sale price, the usual price, when the price was checked, where it was read, and the evidence behind its verdict. No network requests, no tracking, no build step: plain HTML, CSS and JavaScript that open in any browser, on desktop and on a phone.

## Try it

Serve `app/` with any static server, for example from this folder:

```sh
node serve.ts
```

then open http://localhost:8080. Or open `app/index.html` directly in a browser.

## What is inside

- `app/index.html` — the page shell
- `app/style.css` — the dark board with an amber deal light
- `app/data.js` — the 48 deals: product, store, category, sale price, usual price, store link, check time, source, verdict
- `app/views.js` — the board, the cards and the deal pages
- `app/main.js` — the hash router, search, filters and sorting
- `screenshots/` — four renders of the site running: the board, a deal page, the board on a phone, and the board filtered to TVs
- `DEALS.md` — how every deal was verified, source by source
- `main.ts` — the hand-in program: copies `app/` and `screenshots/` to the output directory and writes `dossier.json`

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## The verdicts

- **New low** — the lowest price the sources have tracked for the product (7 deals)
- **Strong deal** — 40% or more off the usual price
- **Good deal** — a real cut of 20–39%
- **Modest cut** — under 20% off; worth it only if you need it now

Prices move fast on Black Friday. The store page is the final word; if it shows a different price, the deal has ended or sold out.

<sub>Entered on [make.fun](https://make.fun/?ref=qmvvr0pk&utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>
