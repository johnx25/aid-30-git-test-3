#!/usr/bin/env node

const fs = require('fs');
const assert = require('assert');

const harness = require('./practical_evaluation_harness');

function run() {
  const csv = fs.readFileSync('practical-exercise-evaluations.csv', 'utf8');
  const { headers, rows } = harness.parseCsv(csv);

  const errors = harness.validate(headers, rows);
  assert.strictEqual(errors.length, 0, `Expected no validation errors, got: ${errors.join(' | ')}`);

  const report = harness.buildReport(rows);

  assert.ok(report.includes('# Practical Exercise Evaluation Report'));
  assert.ok(report.includes('| C-002 | Sam Rivera | v1-api-observability | take_home_48h | 2 | 4.17 | Strong Hire | No |'));
  assert.ok(report.includes('| C-010 | Drew Foster | v1-api-observability | live_2h | 2 | 2.58 | No Hire (Blocked) | Yes |'));
  assert.ok(report.includes('Missing idempotency behavior'));
  assert.ok(report.includes('Strong signal across implementation quality with no competency below baseline.'));

  console.log('practical_evaluation_harness_test: PASS');
}

run();
