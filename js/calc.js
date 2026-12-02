// Pure budget variance math for the Budget Variance Report. No DOM access: unit-tested in Node.
import { sum } from './fin.js';

/**
 * Variance for each budget line, signed so that favourable is positive and unfavourable is negative.
 * Revenue: actual - budget. Expense: budget - actual. So an expense 20 over budget is -20, unfavourable.
 * @param {{rows:{line:string, type:string, budget:number, actual:number}[], threshold:number}} o
 *   threshold in percent: a line is material when its variance is at least this share of budget.
 */
export function variance({ rows = [], threshold = 10 } = {}) {
  const lines = rows
    .filter((r) => (r.line || '').trim() || Number(r.budget) || Number(r.actual))
    .map((r) => {
      const type = r.type === 'revenue' ? 'revenue' : 'expense';
      const budget = Number(r.budget) || 0;
      const actual = Number(r.actual) || 0;
      const v = type === 'revenue' ? actual - budget : budget - actual;
      const pct = budget ? v / Math.abs(budget) : null; // null when there is no budget to divide by
      return {
        line: (r.line || '').trim() || 'Untitled',
        type,
        budget,
        actual,
        variance: v,
        pct,
        favourable: v > 0 ? true : v < 0 ? false : null,
        material: pct === null ? v !== 0 : Math.abs(pct) * 100 >= threshold,
      };
    });
  const of = (type, key) => sum(lines.filter((x) => x.type === type).map((x) => x[key]));
  const revBudget = of('revenue', 'budget');
  const revActual = of('revenue', 'actual');
  const expBudget = of('expense', 'budget');
  const expActual = of('expense', 'actual');
  const netBudget = revBudget - expBudget;
  const netActual = revActual - expActual;
  return {
    rows: lines,
    flagged: lines.filter((x) => x.material).length,
    revenue: { budget: revBudget, actual: revActual, variance: revActual - revBudget },
    expense: { budget: expBudget, actual: expActual, variance: expBudget - expActual },
    netBudget,
    netActual,
    netVariance: netActual - netBudget,
  };
}
