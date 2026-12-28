import test from 'node:test';
import assert from 'node:assert/strict';
import { filterResults, formatDuration, formatPercent, resultsToCsv, validateReport } from './reportUtils.js';

const validReport = () => ({
  summary: { tasks_defined: 2, attempts_received: 2, attempts_scored: 2, pass_rate: 0.5, mean_score: 0.75 },
  by_model: { modelA: { attempts: 2, pass_rate: 0.5, mean_score: 0.75, mean_duration_ms: 100 } },
  by_category: { python: { attempts: 2, pass_rate: 0.5, mean_score: 0.75, mean_duration_ms: 100 } },
  results: [
    { task_id: 't1', model: 'modelA', category: 'python', run_id: 'r1', passed: true, score: 1, duration_ms: 100, checks: [] },
    { task_id: 't2', model: 'modelB', category: 'python', run_id: 'r2', passed: false, score: 0.5, duration_ms: 200, checks: [] },
  ],
});

test('validates a report and fills optional diagnostic arrays', () => {
  const report = validateReport(validReport());
  assert.deepEqual(report.missing_tasks, []);
  assert.deepEqual(report.ambiguous_attempts, []);
});

test('rejects missing result arrays and out-of-range pass rates', () => {
  assert.throws(() => validateReport({ summary: {}, by_model: {}, by_category: {} }), /results/);
  const report = validReport();
  report.summary.pass_rate = 1.5;
  assert.throws(() => validateReport(report), /between 0 and 1/);
});

test('filters attempts by search, model, category and status', () => {
  const report = validateReport(validReport());
  assert.equal(filterResults(report.results, { status: 'failed' }).length, 1);
  assert.equal(filterResults(report.results, { model: 'modelA' }).length, 1);
  assert.equal(filterResults(report.results, { query: 't2' })[0].task_id, 't2');
});

test('formats metrics for display', () => {
  assert.equal(formatPercent(0.75), '75.0%');
  assert.equal(formatDuration(1200), '1.20 s');
  assert.equal(formatDuration(null), '—');
});

test('exports CSV with escaped commas and quotes', () => {
  const csv = resultsToCsv([{ task_id: 'task, one', model: 'model "x"', category: 'python', run_id: 'r1', passed: false, score: 0.5 }]);
  assert.match(csv, /"task, one"/);
  assert.match(csv, /"model ""x"""/);
});
