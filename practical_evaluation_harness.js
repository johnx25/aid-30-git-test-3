#!/usr/bin/env node

const fs = require('fs');

const DIMENSIONS = [
  ['implementation_correctness', 'Implementation correctness'],
  ['test_quality', 'Test quality'],
  ['scoping_prioritization', 'Scoping and prioritization'],
  ['code_communication', 'Code communication'],
  ['product_judgment', 'Product judgment'],
  ['debugging_method', 'Debugging method'],
];

const RECOMMENDATION_LABELS = {
  hire: 'Hire',
  lean_hire: 'Lean Hire',
  lean_no_hire: 'Lean No Hire',
  no_hire: 'No Hire',
};

const REQUIRED_COLUMNS = [
  'candidate_id',
  'candidate_name',
  'reviewer',
  'reviewer_role',
  'exercise_version',
  'mode',
  'submitted_at',
  'evaluated_at',
  'recommendation',
  ...DIMENSIONS.map(([key]) => key),
  'strengths',
  'risks',
  'must_discuss',
  'critical_issues',
  'timebox_adherence',
  'decision_confidence',
];

function parseCsvLine(line) {
  const cols = [];
  let cur = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];

    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (ch === ',' && !inQuotes) {
      cols.push(cur.trim());
      cur = '';
      continue;
    }

    cur += ch;
  }

  cols.push(cur.trim());
  return cols;
}

function parseCsv(content) {
  const lines = content.trim().split('\n').filter(Boolean);
  const headers = parseCsvLine(lines[0]);

  const rows = lines.slice(1).map((line) => {
    const cols = parseCsvLine(line);
    const row = {};
    headers.forEach((header, i) => {
      row[header] = (cols[i] || '').trim();
    });
    return row;
  });

  return { headers, rows };
}

function parseIntSafe(value) {
  const n = Number(value);
  return Number.isInteger(n) ? n : null;
}

function avg(values) {
  if (!values.length) return null;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

function fmt(value) {
  return value === null ? 'n/a' : value.toFixed(2);
}

function splitSemi(value) {
  if (!value) return [];
  return value
    .split(';')
    .map((item) => item.trim())
    .filter(Boolean);
}

function uniq(items) {
  return [...new Set(items)];
}

function validate(headers, rows) {
  const errors = [];
  const missingColumns = REQUIRED_COLUMNS.filter((col) => !headers.includes(col));

  if (missingColumns.length) {
    errors.push(`Missing required columns: ${missingColumns.join(', ')}`);
    return errors;
  }

  rows.forEach((row, index) => {
    const rowNum = index + 2;

    if (!row.candidate_id) errors.push(`Row ${rowNum}: candidate_id is required.`);
    if (!row.reviewer) errors.push(`Row ${rowNum}: reviewer is required.`);
    if (!RECOMMENDATION_LABELS[row.recommendation]) {
      errors.push(`Row ${rowNum}: invalid recommendation '${row.recommendation}'.`);
    }

    DIMENSIONS.forEach(([key]) => {
      const score = parseIntSafe(row[key]);
      if (score === null || score < 1 || score > 5) {
        errors.push(`Row ${rowNum}: ${key} must be an integer between 1 and 5.`);
      }
    });

    const confidence = parseIntSafe(row.decision_confidence);
    if (confidence === null || confidence < 1 || confidence > 5) {
      errors.push(`Row ${rowNum}: decision_confidence must be an integer between 1 and 5.`);
    }

    if (!['on_time', 'late'].includes(row.timebox_adherence)) {
      errors.push(`Row ${rowNum}: timebox_adherence must be 'on_time' or 'late'.`);
    }
  });

  return errors;
}

function evaluateCandidate(rows) {
  const dimensionAverages = {};
  const dimensionValues = {};

  DIMENSIONS.forEach(([key]) => {
    const vals = rows.map((row) => parseIntSafe(row[key])).filter((n) => n !== null);
    dimensionValues[key] = vals;
    dimensionAverages[key] = avg(vals);
  });

  const allScores = DIMENSIONS.flatMap(([key]) => dimensionValues[key]);
  const overallAverage = avg(allScores);

  const recommendationCounts = rows.reduce((acc, row) => {
    acc[row.recommendation] = (acc[row.recommendation] || 0) + 1;
    return acc;
  }, {});

  const strengths = uniq(rows.flatMap((row) => splitSemi(row.strengths)));
  const risks = uniq(rows.flatMap((row) => splitSemi(row.risks)));
  const mustDiscuss = uniq(rows.flatMap((row) => splitSemi(row.must_discuss)));
  const criticalIssues = uniq(rows.flatMap((row) => splitSemi(row.critical_issues)));

  const blockerByNoHire = rows.some((row) => row.recommendation === 'no_hire');
  const blockerByCriticalIssue = criticalIssues.length > 0;
  const hasBlocker = blockerByNoHire || blockerByCriticalIssue;

  const minDimension = Math.min(
    ...DIMENSIONS.map(([key]) => (dimensionAverages[key] === null ? 5 : dimensionAverages[key]))
  );

  let finalRecommendation = 'Lean No Hire';
  let rationale = 'Signal does not meet hire threshold across practical exercise competencies.';

  if (hasBlocker) {
    finalRecommendation = 'No Hire (Blocked)';
    rationale = 'At least one blocker was detected (explicit no_hire and/or critical issue).';
  } else if (overallAverage !== null && overallAverage >= 4.0 && minDimension >= 3.0) {
    finalRecommendation = 'Strong Hire';
    rationale = 'Strong signal across implementation quality with no competency below baseline.';
  } else if (overallAverage !== null && overallAverage >= 3.5 && minDimension >= 3.0) {
    finalRecommendation = 'Lean Hire';
    rationale = 'Positive practical signal with moderate risk to probe in debrief.';
  }

  const confidenceAvg = avg(rows.map((row) => parseIntSafe(row.decision_confidence)).filter((n) => n !== null));
  const lateCount = rows.filter((row) => row.timebox_adherence === 'late').length;

  return {
    candidateId: rows[0].candidate_id,
    candidateName: rows[0].candidate_name,
    exerciseVersion: rows[0].exercise_version,
    mode: rows[0].mode,
    reviewers: rows,
    dimensionAverages,
    overallAverage,
    recommendationCounts,
    strengths,
    risks,
    mustDiscuss,
    criticalIssues,
    confidenceAvg,
    lateCount,
    finalRecommendation,
    rationale,
    hasBlocker,
  };
}

function buildReport(rows) {
  const byCandidate = rows.reduce((acc, row) => {
    if (!acc[row.candidate_id]) acc[row.candidate_id] = [];
    acc[row.candidate_id].push(row);
    return acc;
  }, {});

  const evaluations = Object.keys(byCandidate)
    .sort()
    .map((candidateId) => evaluateCandidate(byCandidate[candidateId]));

  const lines = [];
  lines.push('# Practical Exercise Evaluation Report');
  lines.push('');
  lines.push(`Generated on: ${new Date().toISOString().slice(0, 10)}`);
  lines.push('');

  lines.push('## Candidate Outcomes');
  lines.push('');
  lines.push('| Candidate ID | Candidate | Version | Mode | Reviewers | Overall avg | Final recommendation | Blocker |');
  lines.push('|---|---|---|---|---:|---:|---|---|');
  evaluations.forEach((evaluation) => {
    lines.push(
      `| ${evaluation.candidateId} | ${evaluation.candidateName} | ${evaluation.exerciseVersion} | ${evaluation.mode} | ${evaluation.reviewers.length} | ${fmt(evaluation.overallAverage)} | ${evaluation.finalRecommendation} | ${evaluation.hasBlocker ? 'Yes' : 'No'} |`
    );
  });
  lines.push('');

  evaluations.forEach((evaluation) => {
    lines.push(`## Candidate: ${evaluation.candidateName} (${evaluation.candidateId})`);
    lines.push('');
    lines.push(`- Exercise version: ${evaluation.exerciseVersion}`);
    lines.push(`- Mode: ${evaluation.mode}`);
    lines.push(`- Reviewer count: ${evaluation.reviewers.length}`);
    lines.push(`- Overall average: ${fmt(evaluation.overallAverage)}`);
    lines.push(`- Average decision confidence: ${fmt(evaluation.confidenceAvg)} / 5.00`);
    lines.push(`- Late submissions/timebox breaches: ${evaluation.lateCount}`);
    lines.push(`- Final recommendation: **${evaluation.finalRecommendation}**`);
    lines.push(`- Decision rationale: ${evaluation.rationale}`);
    lines.push('');

    lines.push('### Dimension Summary');
    lines.push('');
    lines.push('| Dimension | Avg score |');
    lines.push('|---|---:|');
    DIMENSIONS.forEach(([key, label]) => {
      lines.push(`| ${label} | ${fmt(evaluation.dimensionAverages[key])} |`);
    });
    lines.push('');

    lines.push('### Recommendation Distribution');
    lines.push('');
    lines.push('| Recommendation | Count |');
    lines.push('|---|---:|');
    ['hire', 'lean_hire', 'lean_no_hire', 'no_hire'].forEach((key) => {
      lines.push(`| ${RECOMMENDATION_LABELS[key]} | ${evaluation.recommendationCounts[key] || 0} |`);
    });
    lines.push('');

    lines.push('### Consolidated Evidence');
    lines.push('');

    lines.push('Strengths:');
    if (evaluation.strengths.length) {
      evaluation.strengths.forEach((item) => lines.push(`- ${item}`));
    } else {
      lines.push('- None documented.');
    }
    lines.push('');

    lines.push('Risks:');
    if (evaluation.risks.length) {
      evaluation.risks.forEach((item) => lines.push(`- ${item}`));
    } else {
      lines.push('- None documented.');
    }
    lines.push('');

    lines.push('Must discuss:');
    if (evaluation.mustDiscuss.length) {
      evaluation.mustDiscuss.forEach((item) => lines.push(`- ${item}`));
    } else {
      lines.push('- None documented.');
    }
    lines.push('');

    lines.push('Critical issues:');
    if (evaluation.criticalIssues.length) {
      evaluation.criticalIssues.forEach((item) => lines.push(`- ${item}`));
    } else {
      lines.push('- None documented.');
    }
    lines.push('');
  });

  lines.push('## Rule Trace');
  lines.push('');
  lines.push('- Blocker if any reviewer recommendation is `no_hire` or any `critical_issues` entry is non-empty.');
  lines.push('- Strong hire requires overall average >= 4.0 and no competency average < 3.0 without blockers.');
  lines.push('- Lean hire requires overall average >= 3.5 and no competency average < 3.0 without blockers.');
  lines.push('- Remaining cases are Lean No Hire.');
  lines.push('');

  return lines.join('\n');
}

function main() {
  const inputPath = process.argv[2] || 'practical-exercise-evaluations.csv';
  const outputPath = process.argv[3] || 'practical-exercise-evaluation-report.md';

  const raw = fs.readFileSync(inputPath, 'utf8');
  const { headers, rows } = parseCsv(raw);

  if (!rows.length) {
    console.error('No evaluation rows found in CSV.');
    process.exit(1);
  }

  const errors = validate(headers, rows);
  if (errors.length) {
    console.error('Validation failed:');
    errors.forEach((error) => console.error(`- ${error}`));
    process.exit(1);
  }

  const report = buildReport(rows);
  fs.writeFileSync(outputPath, report, 'utf8');

  console.log(`Practical evaluation report written to ${outputPath}`);
}

module.exports = {
  DIMENSIONS,
  RECOMMENDATION_LABELS,
  REQUIRED_COLUMNS,
  parseCsvLine,
  parseCsv,
  validate,
  evaluateCandidate,
  buildReport,
};

if (require.main === module) {
  main();
}
