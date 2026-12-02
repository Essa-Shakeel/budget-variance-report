import { test } from 'node:test';
import assert from 'node:assert/strict';
import { variance } from '../js/calc.js';

const near = (a, b, tol = 0.01) => assert.ok(a !== null && Math.abs(a - b) <= tol, `expected ${b}, got ${a}`);

// Hand-worked: an expense budgeted at 100 that cost 120 is 20 over. Budget minus actual = -20, unfavourable.
test('expense 20 over budget is -20, unfavourable', () => {
  const r = variance({ rows: [{ line: 'Parts', type: 'expense', budget: 100, actual: 120 }] });
  near(r.rows[0].variance, -20);
  assert.equal(r.rows[0].favourable, false);
  near(r.rows[0].pct, -0.2, 0.0001);
});

// Hand-worked: revenue budgeted at 100 that came in at 120 is 20 over. Actual minus budget = +20, favourable.
test('revenue 20 over budget is +20, favourable', () => {
  const r = variance({ rows: [{ line: 'Service calls', type: 'revenue', budget: 100, actual: 120 }] });
  near(r.rows[0].variance, 20);
  assert.equal(r.rows[0].favourable, true);
});

// Hand-worked: expense budget 100, actual 90. Budget minus actual = +10, favourable (under budget).
test('expense under budget is favourable', () => {
  const r = variance({ rows: [{ line: 'Rent', type: 'expense', budget: 100, actual: 90 }] });
  near(r.rows[0].variance, 10);
  assert.equal(r.rows[0].favourable, true);
});

// Hand-worked, Lakeshore Plumbing Q3:
// Revenue budget 96,000 + 84,000 = 180,000; actual 104,350 + 71,200 = 175,550. Variance -4,450.
// Expenses budget 52,000 + 9,600 + 38,400 + 6,300 + 2,150 + 7,800 = 116,250.
// Actual 55,640 + 11,285.40 + 36,912.75 + 6,300 + 2,486.10 + 7,950 = 120,574.25. Variance -4,324.25.
// Net budget 180,000 - 116,250 = 63,750. Net actual 175,550 - 120,574.25 = 54,975.75. Net variance -8,774.25.
const lakeshore = [
  { line: 'Service calls', type: 'revenue', budget: 96000, actual: 104350 },
  { line: 'Installations and renovations', type: 'revenue', budget: 84000, actual: 71200 },
  { line: 'Technician wages', type: 'expense', budget: 52000, actual: 55640 },
  { line: 'Vehicles and fuel', type: 'expense', budget: 9600, actual: 11285.4 },
  { line: 'Parts and materials', type: 'expense', budget: 38400, actual: 36912.75 },
  { line: 'Insurance', type: 'expense', budget: 6300, actual: 6300 },
  { line: 'Software and phones', type: 'expense', budget: 2150, actual: 2486.1 },
  { line: 'Rent and utilities', type: 'expense', budget: 7800, actual: 7950 },
];

test('Lakeshore Plumbing quarter: totals by type and net income budget vs actual', () => {
  const r = variance({ rows: lakeshore, threshold: 10 });
  near(r.revenue.variance, -4450);
  near(r.expense.actual, 120574.25);
  near(r.expense.variance, -4324.25);
  near(r.netBudget, 63750);
  near(r.netActual, 54975.75);
  near(r.netVariance, -8774.25);
});

// Hand-worked % of budget: installations -12,800 / 84,000 = -15.2%. Vehicles -1,685.40 / 9,600 = -17.6%.
// Software -336.10 / 2,150 = -15.6%. Wages -3,640 / 52,000 = -7.0%, so not material at 10%.
test('material lines are flagged at the threshold: three of eight here', () => {
  const r = variance({ rows: lakeshore, threshold: 10 });
  near(r.rows[1].pct, -0.15238, 0.00001);
  assert.equal(r.flagged, 3);
  assert.equal(r.rows[2].material, false);
});

test('a line with no budget has no percentage, and blank rows are ignored', () => {
  const r = variance({ rows: [{ line: 'Grant', type: 'revenue', budget: 0, actual: 500 }, { line: '', budget: 0, actual: 0 }] });
  assert.equal(r.rows.length, 1);
  assert.equal(r.rows[0].pct, null);
  assert.equal(r.rows[0].material, true);
  near(r.netVariance, 500);
});

test('no rows gives zeros and no NaN', () => {
  const r = variance({ rows: [] });
  assert.equal(r.netBudget, 0);
  assert.equal(r.netVariance, 0);
  assert.equal(r.flagged, 0);
});
