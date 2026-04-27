#!/usr/bin/env node

const fs = require('fs');

const TODAY = new Date().toISOString().slice(0, 10);

const FUNNEL_STAGES = [
  ['applied', 'Applied'],
  ['screen', 'Screen'],
  ['founder_intro', 'Founder Intro'],
  ['deep_dive', 'Technical Deep Dive'],
  ['practical_pairing', 'Practical/Pairing'],
  ['final_panel', 'Final Panel'],
  ['references', 'References'],
  ['offer', 'Offer'],
  ['hired', 'Hired'],
];

const INTERVIEW_STAGES = new Set([
  'screen',
  'founder_intro',
  'deep_dive',
  'practical_pairing',
  'final_panel',
  'references',
  'offer',
]);

function parseDate(value) {
  if (!value || !value.trim()) return null;
  return new Date(value.trim() + 'T00:00:00Z');
}

function daysSince(dateObj) {
  if (!dateObj) return null;
  const now = new Date(TODAY + 'T00:00:00Z');
  const diffMs = now.getTime() - dateObj.getTime();
  return Math.floor(diffMs / (1000 * 60 * 60 * 24));
}

function pct(num, den) {
  if (!den) return 'n/a';
  return `${((num / den) * 100).toFixed(1)}%`;
}

function pctValue(num, den) {
  if (!den) return null;
  return (num / den) * 100;
}

function statusForTarget(actual, target) {
  if (actual === null) return 'n/a';
  return actual >= target ? 'on-track' : 'off-track';
}

function parseCsvLine(line) {
  const out = [];
  let value = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    const next = line[i + 1];

    if (ch === '"') {
      if (inQuotes && next === '"') {
        value += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (ch === ',' && !inQuotes) {
      out.push(value);
      value = '';
      continue;
    }

    value += ch;
  }

  out.push(value);
  return out;
}

function parseCsv(content) {
  const lines = content.trim().split(/\r?\n/);
  const headers = parseCsvLine(lines[0]).map((v) => v.trim());
  return lines.slice(1).map((line) => {
    const cols = parseCsvLine(line);
    const row = {};
    headers.forEach((h, i) => {
      row[h] = (cols[i] || '').trim();
    });
    return row;
  });
}

function buildDashboard(rows) {
  const candidates = rows.map((row) => {
    const stageDates = {
      applied: parseDate(row.applied_at),
      screen: parseDate(row.screen_at),
      founder_intro: parseDate(row.founder_intro_at),
      deep_dive: parseDate(row.deep_dive_at),
      practical_pairing: parseDate(row.practical_pairing_at),
      final_panel: parseDate(row.final_panel_at),
      references: parseDate(row.references_at),
      offer: parseDate(row.offer_at),
      hired: parseDate(row.hired_at),
      rejected: parseDate(row.rejected_at),
      withdrawn: parseDate(row.withdrawn_at),
    };

    return {
      candidateId: row.candidate_id,
      name: row.name,
      source: row.source,
      currentStage: row.current_stage,
      status: row.status,
      stageEnteredAt: parseDate(row.stage_entered_at),
      lastInteractionAt: parseDate(row.last_interaction_at),
      stageDates,
    };
  });

  const total = candidates.length;
  const active = candidates.filter((c) => c.status === 'active');
  const hired = candidates.filter((c) => c.status === 'hired');
  const rejected = candidates.filter((c) => c.status === 'rejected');
  const withdrawn = candidates.filter((c) => c.status === 'withdrawn');

  const reachedCounts = {};
  for (const [key] of FUNNEL_STAGES) {
    reachedCounts[key] = candidates.filter((c) => c.stageDates[key]).length;
  }

  const currentStageCounts = {};
  for (const c of active) {
    currentStageCounts[c.currentStage] = (currentStageCounts[c.currentStage] || 0) + 1;
  }

  const stageAgeDays = {};
  for (const c of active) {
    if (!c.stageEnteredAt) continue;
    const age = daysSince(c.stageEnteredAt);
    if (!stageAgeDays[c.currentStage]) stageAgeDays[c.currentStage] = [];
    stageAgeDays[c.currentStage].push(age);
  }

  const staleStageOver5Days = active.filter((c) => c.stageEnteredAt && daysSince(c.stageEnteredAt) > 5);

  const appliedReviewOver48h = active.filter(
    (c) => c.currentStage === 'applied' && c.stageDates.applied && daysSince(c.stageDates.applied) > 2
  );

  const interviewFollowupOver48h = active.filter(
    (c) => INTERVIEW_STAGES.has(c.currentStage) && c.lastInteractionAt && daysSince(c.lastInteractionAt) > 2
  );

  const bySource = {};
  for (const c of candidates) {
    if (!bySource[c.source]) bySource[c.source] = { total: 0, offer: 0, hired: 0 };
    bySource[c.source].total += 1;
    if (c.stageDates.offer) bySource[c.source].offer += 1;
    if (c.stageDates.hired) bySource[c.source].hired += 1;
  }

  const lines = [];
  lines.push('# Hiring Funnel Dashboard');
  lines.push('');
  lines.push(`Generated on: ${TODAY}`);
  lines.push('');

  lines.push('## Pipeline Snapshot');
  lines.push('');
  lines.push('| Metric | Value |');
  lines.push('|---|---:|');
  lines.push(`| Total candidates | ${total} |`);
  lines.push(`| Active candidates | ${active.length} |`);
  lines.push(`| Hired | ${hired.length} |`);
  lines.push(`| Rejected | ${rejected.length} |`);
  lines.push(`| Withdrawn | ${withdrawn.length} |`);
  lines.push('');

  lines.push('## Stage Reach And Conversion');
  lines.push('');
  lines.push('| Stage | Reached |');
  lines.push('|---|---:|');
  for (const [key, label] of FUNNEL_STAGES) {
    lines.push(`| ${label} | ${reachedCounts[key]} |`);
  }
  lines.push('');

  lines.push('| Conversion | Rate |');
  lines.push('|---|---:|');
  for (let i = 0; i < FUNNEL_STAGES.length - 1; i += 1) {
    const [fromKey, fromLabel] = FUNNEL_STAGES[i];
    const [toKey, toLabel] = FUNNEL_STAGES[i + 1];
    lines.push(`| ${fromLabel} -> ${toLabel} | ${pct(reachedCounts[toKey], reachedCounts[fromKey])} |`);
  }
  lines.push('');

  const targetRows = [
    {
      metric: 'Intro -> Technical Deep Dive',
      actual: pctValue(reachedCounts.deep_dive, reachedCounts.founder_intro),
      target: 40,
    },
    {
      metric: 'Technical Deep Dive -> Practical/Pairing',
      actual: pctValue(reachedCounts.practical_pairing, reachedCounts.deep_dive),
      target: 50,
    },
    {
      metric: 'Practical/Pairing -> Final Panel',
      actual: pctValue(reachedCounts.final_panel, reachedCounts.practical_pairing),
      target: 35,
    },
    {
      metric: 'Final Panel -> Offer',
      actual: pctValue(reachedCounts.offer, reachedCounts.final_panel),
      target: 50,
    },
    {
      metric: 'Offer -> Hired',
      actual: pctValue(reachedCounts.hired, reachedCounts.offer),
      target: 60,
    },
  ];

  lines.push('## Target vs Actual');
  lines.push('');
  lines.push('| Metric | Actual | Target | Status |');
  lines.push('|---|---:|---:|---|');
  for (const row of targetRows) {
    const actualPct = row.actual === null ? 'n/a' : `${row.actual.toFixed(1)}%`;
    lines.push(
      `| ${row.metric} | ${actualPct} | >= ${row.target.toFixed(1)}% | ${statusForTarget(row.actual, row.target)} |`
    );
  }
  lines.push('');

  lines.push('## Active Pipeline Distribution');
  lines.push('');
  lines.push('| Current stage | Active candidates | Avg days in stage |');
  lines.push('|---|---:|---:|');
  for (const [key, label] of FUNNEL_STAGES) {
    if (key === 'hired') continue;
    const count = currentStageCounts[key] || 0;
    const ages = stageAgeDays[key] || [];
    const avgAge = ages.length ? (ages.reduce((a, b) => a + b, 0) / ages.length).toFixed(1) : '-';
    lines.push(`| ${label} | ${count} | ${avgAge} |`);
  }
  lines.push('');

  lines.push('## SLA Flags');
  lines.push('');
  lines.push('| SLA check | Violations |');
  lines.push('|---|---:|');
  lines.push(`| New profile review > 48h (applied stage) | ${appliedReviewOver48h.length} |`);
  lines.push(`| Candidate follow-up > 48h in interview stages | ${interviewFollowupOver48h.length} |`);
  lines.push(`| Time in current stage > 5 days | ${staleStageOver5Days.length} |`);
  lines.push('');

  if (staleStageOver5Days.length) {
    lines.push('### Candidates Stuck > 5 Days');
    lines.push('');
    lines.push('| Candidate ID | Name | Stage | Days in stage |');
    lines.push('|---|---|---|---:|');
    for (const c of staleStageOver5Days) {
      lines.push(`| ${c.candidateId} | ${c.name} | ${c.currentStage} | ${daysSince(c.stageEnteredAt)} |`);
    }
    lines.push('');
  }

  lines.push('## Source Performance');
  lines.push('');
  lines.push('| Source | Candidates | Reached offer | Offer rate | Hired | Hire rate |');
  lines.push('|---|---:|---:|---:|---:|---:|');
  Object.keys(bySource)
    .sort()
    .forEach((source) => {
      const row = bySource[source];
      lines.push(
        `| ${source} | ${row.total} | ${row.offer} | ${pct(row.offer, row.total)} | ${row.hired} | ${pct(row.hired, row.total)} |`
      );
    });
  lines.push('');

  lines.push('## Notes');
  lines.push('');
  lines.push('- Conversions are calculated from cumulative stage reach dates (not only current stage snapshots).');
  lines.push('- SLA checks follow hiring plan thresholds: 48h response SLAs and 5-day time-in-stage target.');
  lines.push('- Update `hiring-pipeline-tracker.csv` and rerun this script to refresh dashboard metrics.');
  lines.push('');

  return lines.join('\n');
}

function main() {
  const inputPath = process.argv[2] || 'hiring-pipeline-tracker.csv';
  const outputPath = process.argv[3] || 'hiring-funnel-dashboard.md';

  const input = fs.readFileSync(inputPath, 'utf8');
  const rows = parseCsv(input);
  const dashboard = buildDashboard(rows);
  fs.writeFileSync(outputPath, dashboard, 'utf8');
}

main();
