# Agent Evaluation Console

A React dashboard for inspecting JSON reports produced by the [Agent Evaluation Toolkit](https://github.com/singhsubm/new-one). Import an evaluation JSON file and inspect pass rates, per-model/category metrics, individual check outcomes, and data-quality diagnostics.

## Features

- Upload and validate the toolkit's JSON report format.
- Overview cards for task count, scored attempts, pass rate, and mean latency.
- Model and category comparison with performance bars.
- Search/filter individual attempts by task, model, category, and outcome.
- Inspect check-level pass/fail outcomes for each attempt.
- Diagnostics for missing tasks, unknown attempts, ambiguous attempts, and duplicate task IDs.
- Export the filtered attempt table as CSV.
- Illustrative sample report available on first load.

## Run locally

Node.js 20+ is recommended.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. To build for production:

```bash
npm run build
npm run preview
```

## Load a real report

1. Run the Agent Evaluation Toolkit against your task and attempt JSONL files.
2. Open the generated `report.json` from the toolkit.
3. Use **Upload report** in this dashboard.

The sample data shown on first load is illustrative only; it is not a real model benchmark or a claim about any model's performance.

## Tests

The report validation, filtering, formatting, and CSV export helpers have dependency-free Node tests:

```bash
npm test
```

## Privacy

The dashboard reads the report file in the browser and does not send it to an API. Avoid committing private client evaluations, hidden grader results, or confidential benchmark data.

## Limitations

- This project visualizes supplied metrics; it does not execute benchmarks or independently validate scorer correctness.
- A full-pass rate reflects the checks defined by the report, not necessarily semantic task correctness.
- The dashboard trusts aggregate values in the report summary after basic schema validation; it does not recompute scores.

## Provenance

An independent dashboard prototype built to consume the Agent Evaluation Toolkit JSON report format. Created and first published on 2026-12-28.
