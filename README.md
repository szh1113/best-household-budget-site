# Hearth & Ledger

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/szh1113/best-household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/szh1113/best-household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

A household budget site for the Rivera family — Maya, Daniel, Sofia & Leo.
One place for the month's income and spending, per-category budgets,
savings goals and recurring bills, on desktop and on a phone.

## What it does

- **Dashboard** — income vs spending with a line showing the change
  since last month, balance, a spending-by-category donut, the budgets
  closest to their limits, upcoming bills and savings goals at a glance.
- **Transactions** — the full list with search, category, type and sort
  controls, a month picker, and add / edit / delete. Every edit updates
  the dashboard, the charts and the budgets immediately.
- **Budgets** — a monthly limit per category with a progress bar, an
  over-budget flag and an editable limit.
- **Goals** — savings goals with progress and an add-funds form; start a
  new goal whenever the household takes on a new one.
- **Bills** — recurring bills with due dates, autopay marks and a paid
  checkbox, including overdue flags for bills past their due day; adding
  a bill works too.

Everything runs from static files (`app/`) with no network request and no
framework. Data is stored in the browser's local storage (with an
in-memory fallback), and a "Reset demo data" button in the footer restores
the original figures.

## Run it

```sh
node serve.mjs        # http://localhost:8080
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory and
writes `dossier.json` with the vendored make.fun library.
