#!/usr/bin/env node

const fs = require('fs');

const DIMENSIONS = [
  ['technical_depth', 'Technical depth'],
  ['execution_quality', 'Execution quality'],
  ['product_judgment', 'Product judgment'],
  ['ownership_autonomy', 'Ownership/autonomy'],
  ['communication_collaboration', 'Communication/collaboration'],
  ['startup_resilience', 'Startup resilience'],
];

const RECOMMENDATION_LABELS = {
  hire: 'Hire',
  lean_hire: 'Lean Hire',
  lean_no_hire: 'Lean No Hire',
  no_hire: 'No Hire',
};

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
  return lines.slice(1).map((line) => {
    const cols = parseCsvLine(line);
    const row = {};
    headers.forEach((h, i) => {
      row[h] = (cols[i] || '').trim();
    });
    return row;
  });
}

function toInt(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function parseScore(value) {
  const n = toInt(value);
  if (n === null) return null;
  if (n < 1 || n > 5) return null;
  return n;
}

function avg(values) {
  if (!values.length) return null;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

function fmt(n) {
  return n === null ? 'n/a' : n.toFixed(2);
}

function parseBullets(value) {
  if (!value) return [];
  return value
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean);
}

function uniq(items) {
  return [...new Set(items)];
}

function parseDate(value) {
  if (!value || !value.trim()) return null;
  const parsed = new Date(`${value.trim()}T00:00:00Z`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function dayDiff(start, end) {
  if (!start || !end) return null;
  const msPerDay = 1000 * 60 * 60 * 24;
  return Math.floor((end.getTime() - start.getTime()) / msPerDay);
}

function evaluateDecision(overallAvg, dimensionAverages, scorecards) {
  const blockerCards = scorecards.filter((s) => s.recommendation === 'no_hire');
  const minDimension = Math.min(
    ...DIMENSIONS.map(([key]) => (dimensionAverages[key] === null ? 5 : dimensionAverages[key]))
  );

  if (blockerCards.length > 0) {
    return {
      finalRecommendation: 'No Hire (Blocked)',
      rationale:
        'At least one interviewer submitted an explicit no_hire recommendation. Override rationale is required to proceed.',
      blocker: true,
    };
  }

  if (overallAvg !== null && overallAvg >= 4.0 && minDimension >= 3.0) {
    return {
      finalRecommendation: 'Strong Hire',
      rationale: 'Overall rubric signal is strong with no competency average below 3.0.',
      blocker: false,
    };
  }

  if (overallAvg !== null && overallAvg >= 3.5 && minDimension >= 3.0) {
    return {
      finalRecommendation: 'Lean Hire',
      rationale: 'Signal is positive but below strong-hire threshold.',
      blocker: false,
    };
  }

  return {
    finalRecommendation: 'Lean No Hire',
    rationale: 'Signal does not meet hire threshold across rubric dimensions.',
    blocker: false,
  };
}

function generatePacket(pipelineRows, scorecardRows, candidateId) {
  const pipeline = pipelineRows.find((r) => r.candidate_id === candidateId);
  if (!pipeline) {
    throw new Error(`Candidate ${candidateId} not found in pipeline CSV.`);
  }

  const scorecards = scorecardRows.filter((r) => r.candidate_id === candidateId);
  if (!scorecards.length) {
    throw new Error(`No scorecards found for candidate ${candidateId}.`);
  }

  const dimensionAverages = {};
  const dimensionScores = {};
  DIMENSIONS.forEach(([key]) => {
    const vals = scorecards.map((s) => parseScore(s[key])).filter((v) => v !== null);
    dimensionScores[key] = vals;
    dimensionAverages[key] = avg(vals);
  });

  const allScores = DIMENSIONS.flatMap(([key]) => dimensionScores[key]);
  const overallAvg = avg(allScores);

  const recommendationCounts = scorecards.reduce((acc, s) => {
    acc[s.recommendation] = (acc[s.recommendation] || 0) + 1;
    return acc;
  }, {});

  const strengths = uniq(scorecards.flatMap((s) => parseBullets(s.strengths)));
  const risks = uniq(scorecards.flatMap((s) => parseBullets(s.risks)));
  const mustDiscuss = uniq(scorecards.flatMap((s) => parseBullets(s.must_discuss)));
  const followUps = uniq(scorecards.flatMap((s) => parseBullets(s.follow_up_questions)));

  const stageCoverage = uniq(scorecards.map((s) => s.stage));
  const confidenceAvg = avg(scorecards.map((s) => toInt(s.decision_confidence)).filter((n) => n !== null));
  const scorecardsWithMissingRubric = scorecards.filter((s) =>
    DIMENSIONS.some(([key]) => parseScore(s[key]) === null)
  );
  const lateScorecards = scorecards.filter((s) => {
    const interviewDate = parseDate(s.interview_date);
    const submittedDate = parseDate(s.submitted_at);
    const lagDays = dayDiff(interviewDate, submittedDate);
    return lagDays !== null && lagDays > 1;
  });

  const decision = evaluateDecision(overallAvg, dimensionAverages, scorecards);

  const lines = [];
  lines.push(`# Debrief Packet: ${pipeline.name} (${candidateId})`);
  lines.push('');
  lines.push(`Generated on: ${new Date().toISOString().slice(0, 10)}`);
  lines.push('');

  lines.push('## Candidate Snapshot');
  lines.push('');
  lines.push(`- Candidate: ${pipeline.name}`);
  lines.push(`- Candidate ID: ${candidateId}`);
  lines.push(`- Source: ${pipeline.source}`);
  lines.push(`- Current stage: ${pipeline.current_stage}`);
  lines.push(`- Status: ${pipeline.status}`);
  lines.push(`- Stage entered at: ${pipeline.stage_entered_at || 'n/a'}`);
  lines.push(`- Last interaction at: ${pipeline.last_interaction_at || 'n/a'}`);
  lines.push('');

  lines.push('## Interview Coverage');
  lines.push('');
  lines.push(`- Scorecards submitted: ${scorecards.length}`);
  lines.push(`- Stages represented: ${stageCoverage.join(', ')}`);
  lines.push(`- Average decision confidence: ${fmt(confidenceAvg)} / 5.00`);
  lines.push('');

  lines.push('| Interviewer | Role | Stage | Date | Submitted | Recommendation |');
  lines.push('|---|---|---|---|---|---|');
  scorecards.forEach((s) => {
    lines.push(
      `| ${s.interviewer} | ${s.interviewer_role} | ${s.stage} | ${s.interview_date} | ${s.submitted_at} | ${RECOMMENDATION_LABELS[s.recommendation] || s.recommendation} |`
    );
  });
  lines.push('');

  lines.push('## Rubric Summary');
  lines.push('');
  lines.push('| Dimension | Avg score |');
  lines.push('|---|---:|');
  DIMENSIONS.forEach(([key, label]) => {
    lines.push(`| ${label} | ${fmt(dimensionAverages[key])} |`);
  });
  lines.push(`| Overall average | ${fmt(overallAvg)} |`);
  lines.push('');

  lines.push('## Workflow QA Checks');
  lines.push('');
  lines.push(
    `- Scorecards with missing/invalid rubric values (must be 1-5 in every dimension): ${scorecardsWithMissingRubric.length}`
  );
  lines.push(
    `- Scorecards submitted > 1 day after interview date (day-level SLA proxy): ${lateScorecards.length}`
  );
  lines.push('');

  lines.push('## Recommendation Distribution');
  lines.push('');
  lines.push('| Recommendation | Count |');
  lines.push('|---|---:|');
  ['hire', 'lean_hire', 'lean_no_hire', 'no_hire'].forEach((key) => {
    lines.push(`| ${RECOMMENDATION_LABELS[key]} | ${recommendationCounts[key] || 0} |`);
  });
  lines.push('');

  lines.push('## Consolidated Evidence');
  lines.push('');

  lines.push('### Strengths');
  if (!strengths.length) {
    lines.push('- None documented.');
  } else {
    strengths.forEach((s) => lines.push(`- ${s}`));
  }
  lines.push('');

  lines.push('### Risks');
  if (!risks.length) {
    lines.push('- None documented.');
  } else {
    risks.forEach((r) => lines.push(`- ${r}`));
  }
  lines.push('');

  lines.push('### Must-Discuss in Debrief');
  if (!mustDiscuss.length) {
    lines.push('- None documented.');
  } else {
    mustDiscuss.forEach((m) => lines.push(`- ${m}`));
  }
  lines.push('');

  lines.push('## Follow-up Questions (if advancing)');
  lines.push('');
  if (!followUps.length) {
    lines.push('- None documented.');
  } else {
    followUps.forEach((q) => lines.push(`- ${q}`));
  }
  lines.push('');

  lines.push('## Final Decision Synthesis');
  lines.push('');
  lines.push(`- Final recommendation: **${decision.finalRecommendation}**`);
  lines.push(`- Blocker present: ${decision.blocker ? 'Yes' : 'No'}`);
  lines.push(`- Decision rationale: ${decision.rationale}`);
  lines.push('');

  lines.push('## Decision Rule Trace');
  lines.push('');
  lines.push('- Strong hire requires overall avg >= 4.0, no competency avg < 3.0, and no no_hire scorecards.');
  lines.push('- Any no_hire scorecard creates a blocker state requiring override rationale.');
  lines.push('- Lean hire requires overall avg >= 3.5 and no competency avg < 3.0 without blockers.');
  lines.push('');

  return lines.join('\n');
}

function main() {
  const pipelinePath = process.argv[2] || 'hiring-pipeline-tracker.csv';
  const scorecardPath = process.argv[3] || 'interview-scorecards.csv';
  const target = process.argv[4];

  if (!target) {
    console.error(
      'Usage: node debrief_packet_generator.js <pipeline.csv> <scorecards.csv> <candidate_id|--all> [output.md|output_dir]'
    );
    process.exit(1);
  }

  const pipelineRows = parseCsv(fs.readFileSync(pipelinePath, 'utf8'));
  const scorecardRows = parseCsv(fs.readFileSync(scorecardPath, 'utf8'));

  if (target === '--all') {
    const outputDir = process.argv[5] || '.';
    fs.mkdirSync(outputDir, { recursive: true });
    const candidateIds = uniq(scorecardRows.map((r) => r.candidate_id).filter(Boolean)).sort();
    const failures = [];

    candidateIds.forEach((candidateId) => {
      try {
        const packet = generatePacket(pipelineRows, scorecardRows, candidateId);
        const outputPath = `${outputDir}/debrief-packet-${candidateId.toLowerCase()}.md`;
        fs.writeFileSync(outputPath, packet, 'utf8');
      } catch (err) {
        failures.push(`${candidateId}: ${err.message}`);
      }
    });

    if (failures.length > 0) {
      console.error(`Generated with ${failures.length} failures:`);
      failures.forEach((f) => console.error(`- ${f}`));
      process.exit(1);
    }

    console.log(`Debrief packets written for ${candidateIds.length} candidates in ${outputDir}`);
    return;
  }

  const candidateId = target;
  const outputPath = process.argv[5] || `debrief-packet-${candidateId.toLowerCase()}.md`;
  const packet = generatePacket(pipelineRows, scorecardRows, candidateId);
  fs.writeFileSync(outputPath, packet, 'utf8');
  console.log(`Debrief packet written to ${outputPath}`);
}

main();
