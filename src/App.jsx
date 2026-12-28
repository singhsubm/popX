import { useMemo, useRef, useState } from 'react';
import demoReport from '../examples/sample-report.json';
import {
  filterResults,
  formatDuration,
  formatPercent,
  resultsToCsv,
  validateReport,
} from './reportUtils';
import './App.css';

const initialReport = validateReport(demoReport);

function MetricCard({ label, value, note, icon, tone = 'blue' }) {
  return (
    <article className={`metric-card tone-${tone}`}>
      <div className="metric-top"><span>{label}</span><span className="metric-icon">{icon}</span></div>
      <strong>{value}</strong>
      <small>{note}</small>
    </article>
  );
}

function App() {
  const [report, setReport] = useState(initialReport);
  const [reportName, setReportName] = useState('Illustrative sample report');
  const [activeTab, setActiveTab] = useState('overview');
  const [query, setQuery] = useState('');
  const [modelFilter, setModelFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [uploadError, setUploadError] = useState('');
  const fileInputRef = useRef(null);

  const results = report.results;
  const filteredResults = useMemo(() => filterResults(results, {
    query, model: modelFilter, category: categoryFilter, status: statusFilter,
  }), [results, query, modelFilter, categoryFilter, statusFilter]);
  const models = Object.keys(report.by_model);
  const categories = Object.keys(report.by_category);
  const summary = report.summary;

  async function handleUpload(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadError('');
    try {
      const parsed = validateReport(JSON.parse(await file.text()));
      setReport(parsed);
      setReportName(file.name);
      setQuery('');
      setModelFilter('all');
      setCategoryFilter('all');
      setStatusFilter('all');
      setActiveTab('overview');
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'Could not read this report.');
    } finally {
      event.target.value = '';
    }
  }

  function exportCsv() {
    const blob = new Blob([resultsToCsv(filteredResults)], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'agent-evaluation-results.csv';
    anchor.click();
    URL.revokeObjectURL(url);
  }

  const navItems = [
    { id: 'overview', label: 'Overview', icon: '◫' },
    { id: 'attempts', label: 'Attempts', icon: '≡' },
    { id: 'diagnostics', label: 'Diagnostics', icon: '⌁' },
  ];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-lockup"><div className="brand-mark">E</div><div><strong>eval<span>space</span></strong><small>RESEARCH CONSOLE</small></div></div>
        <div className="workspace-label">WORKSPACE</div>
        <div className="workspace-switch"><span className="workspace-dot" /> Benchmark analysis <span className="chevron">⌄</span></div>
        <nav className="side-nav" aria-label="Main navigation">
          {navItems.map((item) => (
            <button key={item.id} className={activeTab === item.id ? 'nav-item active' : 'nav-item'} onClick={() => setActiveTab(item.id)}>
              <span className="nav-icon">{item.icon}</span>{item.label}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-note"><span className="note-spark">✳</span><strong>Measure what matters.</strong><p>Inspect outcomes, not just plausible-looking outputs.</p></div>
          <div className="user-chip"><div className="avatar">SS</div><div><strong>Shubham Singh</strong><small>Evaluation workspace</small></div><span className="dots">···</span></div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumbs"><span>Workspace</span><b>/</b><strong>Evaluation</strong></div>
          <div className="top-actions"><span className="report-indicator"><i /> {reportName}</span><button className="button button-quiet" onClick={() => fileInputRef.current?.click()}>↑ Upload report</button><input ref={fileInputRef} className="visually-hidden" type="file" accept="application/json,.json" onChange={handleUpload} /></div>
        </header>

        <div className="content-wrap">
          <section className="page-heading">
            <div><div className="eyebrow">MODEL RELIABILITY / ANALYTICS</div><h1>{activeTab === 'overview' ? 'Evaluation overview' : activeTab === 'attempts' ? 'Attempt explorer' : 'Data diagnostics'}</h1><p>Inspect benchmark outcomes, compare model runs, and trace where evaluation data needs attention.</p></div>
            <div className="heading-actions"><span className="data-tag"><i /> {reportName.toLowerCase().includes('sample') ? 'SAMPLE DATA' : 'LOADED REPORT'}</span><button className="button button-primary" onClick={exportCsv}>↓ Export CSV</button></div>
          </section>

          {uploadError && <div className="alert-error" role="alert">{uploadError}</div>}

          <section className="metric-grid">
            <MetricCard label="Tasks defined" value={summary.tasks_defined} note="Unique benchmark scope" icon="▦" tone="blue" />
            <MetricCard label="Attempts scored" value={summary.attempts_scored} note={`${summary.attempts_received} received`} icon="↗" tone="violet" />
            <MetricCard label="Full-pass rate" value={formatPercent(summary.pass_rate)} note="All declared checks passed" icon="✓" tone="green" />
            <MetricCard label="Mean latency" value={formatDuration(summary.mean_duration_ms)} note="Across measured attempts" icon="◷" tone="amber" />
          </section>

          {activeTab === 'overview' && (
            <div className="overview-grid">
              <section className="panel model-panel">
                <div className="panel-heading"><div><h2>Model comparison</h2><p>Pass rate and weighted score by model</p></div><span className="panel-kicker">{models.length} MODELS</span></div>
                <div className="model-list">
                  {Object.entries(report.by_model).map(([model, metrics], index) => (
                    <div className="model-row" key={model}>
                      <div className="model-identity"><span className={`model-avatar model-${index % 3}`}>{model.slice(0, 1).toUpperCase()}</span><div><strong>{model}</strong><small>{metrics.attempts} attempts</small></div></div>
                      <div className="model-progress"><div className="progress-label"><span>Pass rate</span><strong>{formatPercent(metrics.pass_rate)}</strong></div><div className="track"><div className="fill" style={{ width: formatPercent(metrics.pass_rate) }} /></div></div>
                      <div className="model-score"><small>Mean score</small><strong>{metrics.mean_score.toFixed(3)}</strong></div>
                    </div>
                  ))}
                </div>
                <div className="panel-footnote">A full pass requires every declared check to pass. Partial scores remain visible for diagnosis.</div>
              </section>

              <section className="panel category-panel">
                <div className="panel-heading"><div><h2>Category performance</h2><p>Where attempts succeed or fail</p></div><span className="panel-kicker">{categories.length} CATEGORIES</span></div>
                <div className="category-list">
                  {Object.entries(report.by_category).map(([category, metrics]) => (
                    <div className="category-row" key={category}><div className="category-meta"><strong>{category}</strong><span>{formatPercent(metrics.pass_rate)}</span></div><div className="track"><div className="fill category-fill" style={{ width: formatPercent(metrics.pass_rate) }} /></div><small>{metrics.attempts} attempts · mean score {metrics.mean_score.toFixed(3)}</small></div>
                  ))}
                </div>
              </section>

              <section className="panel recent-panel">
                <div className="panel-heading"><div><h2>Recent attempts</h2><p>Latest scored records in this report</p></div><button className="text-button" onClick={() => setActiveTab('attempts')}>View all →</button></div>
                <AttemptTable results={results.slice(0, 5)} compact />
              </section>
              <section className="panel quality-panel">
                <div className="panel-heading"><div><h2>Data quality</h2><p>Evaluation input integrity checks</p></div><button className="text-button" onClick={() => setActiveTab('diagnostics')}>Inspect →</button></div>
                <div className="quality-grid">
                  <QualityItem label="Missing tasks" value={report.missing_tasks.length} />
                  <QualityItem label="Unknown attempts" value={report.unknown_attempts.length} />
                  <QualityItem label="Ambiguous attempts" value={report.ambiguous_attempts.length} />
                  <QualityItem label="Duplicate task IDs" value={(summary.duplicate_task_ids || []).length} />
                </div>
              </section>
            </div>
          )}

          {activeTab === 'attempts' && (
            <section className="panel attempts-panel">
              <div className="panel-heading"><div><h2>Scored attempts</h2><p>Search and filter individual benchmark results.</p></div><span className="panel-kicker">{filteredResults.length} / {results.length} ROWS</span></div>
              <div className="filters">
                <label className="search-box"><span>⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search task, model, category…" /></label>
                <select value={modelFilter} onChange={(event) => setModelFilter(event.target.value)}><option value="all">All models</option>{models.map((model) => <option key={model}>{model}</option>)}</select>
                <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}><option value="all">All categories</option>{categories.map((category) => <option key={category}>{category}</option>)}</select>
                <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option value="all">All outcomes</option><option value="passed">Passed</option><option value="failed">Failed</option></select>
              </div>
              <AttemptTable results={filteredResults} />
            </section>
          )}

          {activeTab === 'diagnostics' && (
            <section className="diagnostics-grid">
              <DiagnosticPanel title="Missing tasks" description="Task definitions without a matching attempt." items={report.missing_tasks.map((taskId) => ({ key: taskId, label: taskId }))} />
              <DiagnosticPanel title="Unknown attempts" description="Attempts reference task IDs absent from the task file." items={report.unknown_attempts.map((item, index) => ({ key: `${item.task_id}-${index}`, label: `${item.task_id} · ${item.model}` }))} />
              <DiagnosticPanel title="Ambiguous attempts" description="Attempts skipped because multiple task definitions share an ID." items={report.ambiguous_attempts.map((item, index) => ({ key: `${item.task_id}-${index}`, label: `${item.task_id} · ${item.model}` }))} />
              <DiagnosticPanel title="Duplicate task IDs" description="Resolve duplicate definitions before trusting scores." items={(summary.duplicate_task_ids || []).map((taskId) => ({ key: taskId, label: taskId }))} />
            </section>
          )}
          <footer className="page-footer"><span>Evalspace · local report viewer</span><span>Scores describe declared checks, not semantic truth.</span></footer>
        </div>
      </main>
    </div>
  );
}

function QualityItem({ label, value }) {
  return <div className="quality-item"><strong className={value > 0 ? 'has-issue' : ''}>{value}</strong><span>{label}</span></div>;
}

function DiagnosticPanel({ title, description, items }) {
  return <section className="panel diagnostic-panel"><div className="panel-heading"><div><h2>{title}</h2><p>{description}</p></div><span className={items.length ? 'count-pill issue' : 'count-pill'}>{items.length}</span></div>{items.length ? <ul>{items.map((item) => <li key={item.key}>{item.label}</li>)}</ul> : <div className="empty-state"><span>✓</span><strong>No issues found</strong><small>This diagnostic list is empty for the loaded report.</small></div>}</section>;
}

function AttemptTable({ results, compact = false }) {
  if (!results.length) return <div className="empty-state table-empty"><span>⌕</span><strong>No matching attempts</strong><small>Change the filters or load another report.</small></div>;
  return <div className="table-scroll"><table className={compact ? 'attempt-table compact' : 'attempt-table'}><thead><tr><th>Task</th><th>Model</th><th>Category</th><th>Outcome</th><th>Score</th><th>Latency</th><th>Checks</th></tr></thead><tbody>{results.map((result, index) => <tr key={`${result.task_id}-${result.model}-${result.run_id}-${index}`}><td><strong>{result.task_id}</strong><small>{result.run_id}</small></td><td>{result.model}</td><td><span className="category-chip">{result.category}</span></td><td><span className={result.passed ? 'status-pill passed' : 'status-pill failed'}>{result.passed ? 'Passed' : 'Failed'}</span></td><td className="score-cell">{result.score.toFixed(3)}</td><td>{formatDuration(result.duration_ms)}</td><td><details className="check-details"><summary>{result.checks.filter((check) => check.passed).length}/{result.checks.length} passed</summary><div className="check-popover">{result.checks.map((check) => <div key={check.name}><span className={check.passed ? 'check-ok' : 'check-fail'}>{check.passed ? '✓' : '×'}</span>{check.name}</div>)}</div></details></td></tr>)}</tbody></table></div>;
}

export default App;
