// UI wiring for the Budget Variance Report.
import { $, money, pct, num, readForm, onInput, kpis, table, rowEditor, store, ready, parseCSV, toNumber, toCSV, download } from './ui.js';
import { barChart } from './chart.js';
import { variance } from './calc.js';

const saved = store('budget-variance-report');
const DEFAULTS = [
  { line: 'Service calls', type: 'revenue', budget: 96000, actual: 104350 },
  { line: 'Installations and renovations', type: 'revenue', budget: 84000, actual: 71200 },
  { line: 'Technician wages', type: 'expense', budget: 52000, actual: 55640 },
  { line: 'Vehicles and fuel', type: 'expense', budget: 9600, actual: 11285.4 },
  { line: 'Parts and materials', type: 'expense', budget: 38400, actual: 36912.75 },
  { line: 'Insurance', type: 'expense', budget: 6300, actual: 6300 },
  { line: 'Software and phones', type: 'expense', budget: 2150, actual: 2486.1 },
  { line: 'Rent and utilities', type: 'expense', budget: 7800, actual: 7950 },
];

const form = $('#inputs');
const editor = rowEditor($('#lines'), {
  columns: [
    { key: 'line', label: 'Budget line', type: 'text', placeholder: 'e.g. Parts and materials' },
    { key: 'type', label: 'Type', type: 'select', options: [['revenue', 'Revenue'], ['expense', 'Expense']] },
    { key: 'budget', label: 'Budget ($)', type: 'number', min: 0 },
    { key: 'actual', label: 'Actual ($)', type: 'number', min: 0 },
  ],
  rows: saved.get(DEFAULTS),
  blank: { line: '', type: 'expense', budget: 0, actual: 0 },
  addLabel: '+ Add line',
  onChange: () => render(),
});

// Signed for display: + is favourable, - is unfavourable.
const signed = (v) => `${v > 0 ? '+' : ''}${money(v)}`;
const result = (x) => (x.favourable === null ? 'On budget' : x.favourable ? 'Favourable' : 'Unfavourable') + (x.material ? ', material' : '');

function render() {
  const rows = editor.get();
  saved.set(rows);
  const f = readForm(form);
  const r = variance({ rows, threshold: f.threshold });

  kpis($('#kpis'), [
    { label: 'Net income, budget', value: money(r.netBudget) },
    { label: 'Net income, actual', value: money(r.netActual) },
    { label: 'Net variance', value: signed(r.netVariance), tone: r.netVariance >= 0 ? 'good' : 'bad' },
    { label: 'Lines material', value: num(r.flagged) },
  ]);

  const ahead = r.netVariance >= 0;
  $('#verdict').textContent = !rows.length
    ? 'Add budget lines to see the variance.'
    : `Net income is ${money(Math.abs(r.netVariance))} ${ahead ? 'ahead of' : 'behind'} budget, which is ${ahead ? 'favourable' : 'unfavourable'}. ${r.flagged} ${r.flagged === 1 ? 'line is' : 'lines are'} at or beyond ${num(f.threshold, 1)}% of budget.`;

  table($('#table'), ['Line', 'Type', 'Budget', 'Actual', 'Variance', '% of budget', 'Result'],
    r.rows.map((x) => [x.line, x.type === 'revenue' ? 'Revenue' : 'Expense', money(x.budget), money(x.actual), signed(x.variance),
      x.pct === null ? 'n/a' : `${x.pct > 0 ? '+' : ''}${pct(x.pct, 1)}`, result(x)]),
    { num: [2, 3, 4, 5], highlight: r.rows.flatMap((x, i) => (x.material ? [i] : [])) });

  table($('#totals'), ['', 'Budget', 'Actual', 'Variance'], [
    ['Revenue', money(r.revenue.budget), money(r.revenue.actual), signed(r.revenue.variance)],
    ['Expenses', money(r.expense.budget), money(r.expense.actual), signed(r.expense.variance)],
    ['Net income', money(r.netBudget), money(r.netActual), signed(r.netVariance)],
  ], { num: [1, 2, 3] });

  barChart($('#chart'), {
    labels: r.rows.map((x) => x.line),
    series: [{ name: 'Budget', data: r.rows.map((x) => x.budget) }, { name: 'Actual', data: r.rows.map((x) => x.actual) }],
    y: (v) => money(v, 0),
  });
}

onInput(form, render);

// Pasted rows: line, revenue or expense, budget, actual. Rows whose type is not revenue or expense (the header) are skipped.
$('#import').addEventListener('click', () => {
  const added = parseCSV($('#paste').value)
    .filter((c) => (c[0] || '').trim() && ['revenue', 'expense'].includes((c[1] || '').trim().toLowerCase()))
    .map((c) => ({ line: c[0].trim(), type: c[1].trim().toLowerCase(), budget: toNumber(c[2]) || 0, actual: toNumber(c[3]) || 0 }));
  editor.set([...editor.get(), ...added]);
  $('#paste').value = '';
});

$('#export').addEventListener('click', () => {
  const r = variance({ rows: editor.get(), threshold: readForm(form).threshold });
  download('budget-variance.csv', toCSV([
    ['Line', 'Type', 'Budget', 'Actual', 'Variance (favourable positive)', '% of budget', 'Result'],
    ...r.rows.map((x) => [x.line, x.type, x.budget.toFixed(2), x.actual.toFixed(2), x.variance.toFixed(2),
      x.pct === null ? '' : (x.pct * 100).toFixed(1), result(x)]),
  ]));
});

$('#reset').addEventListener('click', () => { saved.clear(); editor.set(DEFAULTS); });

render();
ready();
