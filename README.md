# Budget Variance Report

Budget vs actual with favourable/unfavourable flags that understand revenue vs expense.

**Live demo: [essa-shakeel.github.io/budget-variance-report/](https://essa-shakeel.github.io/budget-variance-report/)**

[![Budget Variance Report screenshot](assets/preview.png)](https://essa-shakeel.github.io/budget-variance-report/)

[![tests](https://github.com/Essa-Shakeel/budget-variance-report/actions/workflows/test.yml/badge.svg)](https://github.com/Essa-Shakeel/budget-variance-report/actions/workflows/test.yml) ![license: MIT](https://img.shields.io/badge/license-MIT-blue) ![dependencies: 0](https://img.shields.io/badge/dependencies-0-brightgreen)

Tool #80 of **[Finance 100](https://github.com/Essa-Shakeel/finance-100)**: 100 free, open-source money tools by [Essa Shakeel](https://www.essashakeel.com). Category: Business & Freelance.

## Features

- Budget and actual for each line, typed as revenue or expense
- Favourable and unfavourable flags that read revenue and expenses the right way round
- Variance and percentage of budget for every line
- Material lines highlighted at a threshold you set
- Totals by type and net income, budget against actual
- Bar chart of budget against actual, and CSV export

## How it works

Revenue variance is `actual - budget`. Expense variance is `budget - actual`, so both are positive when favourable. `% of budget` is `variance / budget`. Net income variance is revenue variance plus expense variance.

The full method, assumptions and limits are on the page under **How it works**.

## Run it locally

No build step and no dependencies. It is plain HTML, CSS and JavaScript modules.

```bash
git clone https://github.com/Essa-Shakeel/budget-variance-report.git
cd budget-variance-report
npx serve .            # or: python -m http.server 8000
```

Then open the URL it prints. Browsers block JavaScript modules on `file://`, so you need a local server rather than double-clicking `index.html`.

## Tests

```bash
node --test "test/*.test.mjs"
```

All the math lives in `js/calc.js` as pure functions with unit tests in `test/`. `js/app.js` connects them to the page, and GitHub Actions runs the tests on every push.

```
index.html        page and inputs
js/calc.js        the finance math (pure, tested)
js/app.js         UI wiring
js/fin.js         shared finance helpers (PMT, NPV, IRR, ...)
js/ui.js          formatting, forms, CSV, local storage
js/chart.js       tiny canvas charts, no libraries
test/             node:test unit tests
```

## Privacy

Everything runs in your browser. No accounts, no tracking, no server: nothing you type leaves your device.

## Disclaimer

This is an educational tool, not financial, tax, legal or investment advice. Check the results against official sources or a qualified professional before you make decisions.

## Contributing

Issues and pull requests are welcome. Keep the zero-dependency approach and add a test for any change to `js/calc.js`.

## License

[MIT](LICENSE) © 2026 [Essa Shakeel](https://www.essashakeel.com)
