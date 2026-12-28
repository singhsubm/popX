const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const isFiniteNumber = (value) => typeof value === 'number' && Number.isFinite(value);

export function validateReport(report) {
  if (!isObject(report)) throw new Error('Report must be a JSON object.');
  if (!isObject(report.summary)) throw new Error('Report is missing summary metrics.');
  if (!isObject(report.by_model)) throw new Error('Report is missing by_model metrics.');
  if (!isObject(report.by_category)) throw new Error('Report is missing by_category metrics.');
  if (!Array.isArray(report.results)) throw new Error('Report results must be an array.');

  const requiredSummary = ['tasks_defined', 'attempts_received', 'attempts_scored', 'pass_rate', 'mean_score'];
  for (const key of requiredSummary) {
    if (!isFiniteNumber(report.summary[key]) || report.summary[key] < 0) {
      throw new Error(`summary.${key} must be a non-negative number.`);
    }
  }
  if (report.summary.pass_rate > 1 || report.summary.mean_score > 1) {
    throw new Error('Pass rate and mean score must be between 0 and 1.');
  }

  report.results.forEach((result, index) => {
    if (!isObject(result)) throw new Error(`results[${index}] must be an object.`);
    for (const key of ['task_id', 'model', 'category', 'run_id']) {
      if (typeof result[key] !== 'string' || !result[key].trim()) {
        throw new Error(`results[${index}].${key} must be a non-empty string.`);
      }
    }
    if (typeof result.passed !== 'boolean' || !isFiniteNumber(result.score) || result.score < 0 || result.score > 1) {
      throw new Error(`results[${index}] has an invalid pass flag or score.`);
    }
    if (!Array.isArray(result.checks)) throw new Error(`results[${index}].checks must be an array.`);
  });

  return {
    ...report,
    missing_tasks: Array.isArray(report.missing_tasks) ? report.missing_tasks : [],
    unknown_attempts: Array.isArray(report.unknown_attempts) ? report.unknown_attempts : [],
    ambiguous_attempts: Array.isArray(report.ambiguous_attempts) ? report.ambiguous_attempts : [],
  };
}

export function filterResults(results, filters = {}) {
  const query = (filters.query || '').trim().toLowerCase();
  return results.filter((result) => {
    const matchesQuery = !query || [result.task_id, result.model, result.category, result.run_id]
      .some((value) => value.toLowerCase().includes(query));
    const matchesModel = !filters.model || filters.model === 'all' || result.model === filters.model;
    const matchesCategory = !filters.category || filters.category === 'all' || result.category === filters.category;
    const matchesStatus = !filters.status || filters.status === 'all' ||
      (filters.status === 'passed' ? result.passed : !result.passed);
    return matchesQuery && matchesModel && matchesCategory && matchesStatus;
  });
}

export function formatPercent(value) {
  return `${(value * 100).toFixed(1)}%`;
}

export function formatDuration(value) {
  if (!isFiniteNumber(value)) return '—';
  return value >= 1000 ? `${(value / 1000).toFixed(2)} s` : `${value.toFixed(0)} ms`;
}

export function resultsToCsv(results) {
  const columns = ['task_id', 'model', 'category', 'run_id', 'passed', 'score', 'duration_ms', 'input_tokens', 'output_tokens'];
  const escape = (value) => {
    const text = value === null || value === undefined ? '' : String(value);
    return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
  };
  return [columns.join(','), ...results.map((result) => columns.map((key) => escape(result[key])).join(','))].join('\n');
}
