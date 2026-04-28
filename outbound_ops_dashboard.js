#!/usr/bin/env node

const fs = require('fs');

const TODAY = new Date().toISOString().slice(0, 10);
const BOARD_FILE = 'outbound-sourcing-ops-board.csv';
const EVENTS_FILE = 'outbound-campaign-events.csv';
const HIRING_FILE = 'hiring-pipeline-tracker.csv';
const OUTPUT_FILE = 'outbound-sourcing-operations-board.md';

const STAGE_ORDER = [
  'target_list',
  'research_ready',
  'contacted',
  'followup_1_due',
  'followup_2_due',
  'replied',
  'intro_booked',
  'converted',
  'closed_lost',
];

const STAGE_LABELS = {
  target_list: 'Target List',
  research_ready: 'Research Ready',
  contacted: 'Contacted',
  followup_1_due: 'Follow-up 1 Due',
  followup_2_due: 'Follow-up 2 Due',
  replied: 'Replied',
  intro_booked: 'Intro Booked',
  converted: 'Converted To Funnel',
  closed_lost: 'Closed Lost',
};

function parseDate(value) {
  if (!value || !value.trim()) return null;
  return new Date(`${value.trim()}T00:00:00Z`);
}

function daysSince(dateObj) {
  if (!dateObj) return null;
  const now = new Date(`${TODAY}T00:00:00Z`);
  const diffMs = now.getTime() - dateObj.getTime();
  return Math.floor(diffMs / (1000 * 60 * 60 * 24));
}

function percent(num, den) {
  if (!den) return 'n/a';
  return `${((num / den) * 100).toFixed(1)}%`;
}

function parseCsvLine(line) {
  const out = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];

    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (ch === ',' && !inQuotes) {
      out.push(current);
      current = '';
      continue;
    }

    current += ch;
  }

  out.push(current);
  return out;
}

function parseCsv(content) {
  const lines = content
    .trim()
    .split('\n')
    .filter((line) => line.trim().length > 0);

  const headers = parseCsvLine(lines[0]).map((h) => h.trim());

  return lines.slice(1).map((line) => {
    const cols = parseCsvLine(line);
    const row = {};
    headers.forEach((header, i) => {
      row[header] = (cols[i] || '').trim();
    });
    return row;
  });
}

function uniqueCount(rows, field, filterFn = null) {
  const set = new Set();
  rows.forEach((row) => {
    if (filterFn && !filterFn(row)) return;
    if (row[field]) set.add(row[field]);
  });
  return set.size;
}

function computeCampaignMetrics(boardRows, eventRows) {
  const campaigns = {};

  boardRows.forEach((row) => {
    if (!campaigns[row.campaign_id]) {
      campaigns[row.campaign_id] = {
        campaignId: row.campaign_id,
        owner: row.owner,
      };
    }
  });

  Object.keys(campaigns).forEach((campaignId) => {
    const campaignEvents = eventRows.filter((event) => event.campaign_id === campaignId);
    const convertedProspects = new Set(
      boardRows
        .filter((row) => row.campaign_id === campaignId && row.stage === 'converted' && row.converted_candidate_id)
        .map((row) => row.prospect_id)
    );

    campaigns[campaignId] = {
      ...campaigns[campaignId],
      targeted: uniqueCount(campaignEvents, 'prospect_id', (event) => event.event_type === 'added_to_campaign'),
      researched: uniqueCount(campaignEvents, 'prospect_id', (event) => event.event_type === 'research_completed'),
      contacted: uniqueCount(campaignEvents, 'prospect_id', (event) => event.event_type === 'first_touch_sent'),
      followupsSent: campaignEvents.filter((event) => event.event_type === 'followup_sent').length,
      replies: uniqueCount(campaignEvents, 'prospect_id', (event) => event.event_type === 'response_received'),
      positiveReplies: uniqueCount(
        campaignEvents,
        'prospect_id',
        (event) => event.event_type === 'response_received' && event.outcome === 'positive'
      ),
      introsBooked: uniqueCount(campaignEvents, 'prospect_id', (event) => event.event_type === 'intro_booked'),
      converted: convertedProspects.size,
      disqualified: uniqueCount(campaignEvents, 'prospect_id', (event) => event.event_type === 'disqualified'),
    };
  });

  return Object.values(campaigns).sort((a, b) => a.campaignId.localeCompare(b.campaignId));
}

function mapOutboundCandidateOutcomes(hiringRows) {
  const byCandidateId = {};
  hiringRows.forEach((row) => {
    byCandidateId[row.candidate_id] = {
      candidateId: row.candidate_id,
      name: row.name,
      source: row.source,
      status: row.status,
      currentStage: row.current_stage,
      offerAt: row.offer_at,
      hiredAt: row.hired_at,
      rejectedAt: row.rejected_at,
      withdrawnAt: row.withdrawn_at,
    };
  });
  return byCandidateId;
}

function buildBoardReport(boardRows, eventRows, hiringRows) {
  const lines = [];
  const activeRows = boardRows.filter((row) => row.status === 'active');

  const stageCounts = {};
  STAGE_ORDER.forEach((stage) => {
    stageCounts[stage] = boardRows.filter((row) => row.stage === stage).length;
  });

  const firstTouchSlaBreaches = boardRows.filter(
    (row) => row.stage === 'research_ready' && row.last_research_at && daysSince(parseDate(row.last_research_at)) > 1
  );

  const followupOverdue = boardRows.filter((row) => {
    if (!row.next_action_due_at) return false;
    const dueAt = parseDate(row.next_action_due_at);
    if (!dueAt) return false;
    return dueAt < parseDate(TODAY) && row.status === 'active' && row.stage !== 'converted';
  });

  const repliedNoIntro = boardRows.filter(
    (row) => row.stage === 'replied' && row.last_response_at && daysSince(parseDate(row.last_response_at)) > 2
  );

  const next48hQueue = boardRows
    .filter((row) => {
      if (!row.next_action_due_at || row.status !== 'active' || row.stage === 'converted') return false;
      const dueInDays = daysSince(parseDate(row.next_action_due_at));
      return dueInDays >= -2;
    })
    .sort((a, b) => {
      const aDate = parseDate(a.next_action_due_at);
      const bDate = parseDate(b.next_action_due_at);
      return aDate.getTime() - bDate.getTime();
    });

  const campaignMetrics = computeCampaignMetrics(boardRows, eventRows);

  const outboundOutcomes = mapOutboundCandidateOutcomes(hiringRows);
  const convertedRows = boardRows.filter((row) => row.converted_candidate_id);

  const convertedWithOffers = convertedRows.filter((row) => {
    const candidate = outboundOutcomes[row.converted_candidate_id];
    return Boolean(candidate && candidate.offerAt);
  });

  const convertedHired = convertedRows.filter((row) => {
    const candidate = outboundOutcomes[row.converted_candidate_id];
    return Boolean(candidate && candidate.hiredAt);
  });

  lines.push('# Outbound Sourcing Operations Board');
  lines.push('');
  lines.push(`Generated on: ${TODAY}`);
  lines.push('');

  lines.push('## Operations Snapshot');
  lines.push('');
  lines.push('| Metric | Value |');
  lines.push('|---|---:|');
  lines.push(`| Total prospects tracked | ${boardRows.length} |`);
  lines.push(`| Active prospects | ${activeRows.length} |`);
  lines.push(`| Converted to hiring funnel | ${stageCounts.converted} |`);
  lines.push(`| Closed lost | ${stageCounts.closed_lost} |`);
  lines.push(`| SLA breaches (first touch >24h after research) | ${firstTouchSlaBreaches.length} |`);
  lines.push(`| SLA breaches (next action overdue) | ${followupOverdue.length} |`);
  lines.push(`| SLA breaches (replied >48h without intro) | ${repliedNoIntro.length} |`);
  lines.push('');

  lines.push('## Board Stage Distribution');
  lines.push('');
  lines.push('| Stage | Prospects |');
  lines.push('|---|---:|');
  STAGE_ORDER.forEach((stage) => {
    lines.push(`| ${STAGE_LABELS[stage]} | ${stageCounts[stage]} |`);
  });
  lines.push('');

  lines.push('## Campaign Instrumentation');
  lines.push('');
  lines.push('| Campaign | Owner | Targeted | Contacted | Replies | Reply rate | Positive replies | Positive reply rate | Intros | Intro rate | Converted | Conversion rate | Disqualified |');
  lines.push('|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|');
  campaignMetrics.forEach((campaign) => {
    lines.push(
      `| ${campaign.campaignId} | ${campaign.owner.toUpperCase()} | ${campaign.targeted} | ${campaign.contacted} | ${campaign.replies} | ${percent(campaign.replies, campaign.contacted)} | ${campaign.positiveReplies} | ${percent(campaign.positiveReplies, campaign.contacted)} | ${campaign.introsBooked} | ${percent(campaign.introsBooked, campaign.contacted)} | ${campaign.converted} | ${percent(campaign.converted, campaign.contacted)} | ${campaign.disqualified} |`
    );
  });
  lines.push('');

  lines.push('## Funnel Outcome Instrumentation (Outbound Conversions)');
  lines.push('');
  lines.push('| Metric | Value |');
  lines.push('|---|---:|');
  lines.push(`| Converted prospects with candidate IDs | ${convertedRows.length} |`);
  lines.push(`| Converted candidates that reached offer | ${convertedWithOffers.length} |`);
  lines.push(`| Converted candidates hired | ${convertedHired.length} |`);
  lines.push(`| Offer rate from converted prospects | ${percent(convertedWithOffers.length, convertedRows.length)} |`);
  lines.push(`| Hire rate from converted prospects | ${percent(convertedHired.length, convertedRows.length)} |`);
  lines.push('');

  lines.push('| Prospect | Campaign | Candidate ID | Funnel stage | Funnel status | Outcome |');
  lines.push('|---|---|---|---|---|---|');
  convertedRows.forEach((row) => {
    const candidate = outboundOutcomes[row.converted_candidate_id];
    const outcome = candidate
      ? candidate.hiredAt
        ? 'hired'
        : candidate.offerAt
          ? 'offer'
          : candidate.rejectedAt
            ? 'rejected'
            : candidate.withdrawnAt
              ? 'withdrawn'
              : 'active'
      : 'unknown';
    lines.push(
      `| ${row.name} | ${row.campaign_id} | ${row.converted_candidate_id} | ${candidate ? candidate.currentStage : '-'} | ${candidate ? candidate.status : '-'} | ${outcome} |`
    );
  });
  lines.push('');

  lines.push('## SLA Alerts');
  lines.push('');

  if (firstTouchSlaBreaches.length) {
    lines.push('### Research Complete But No Outreach > 24h');
    lines.push('');
    lines.push('| Prospect | Campaign | Owner | Days since research | Next action |');
    lines.push('|---|---|---|---:|---|');
    firstTouchSlaBreaches.forEach((row) => {
      lines.push(
        `| ${row.name} | ${row.campaign_id} | ${row.owner.toUpperCase()} | ${daysSince(parseDate(row.last_research_at))} | ${row.next_action} |`
      );
    });
    lines.push('');
  }

  if (followupOverdue.length) {
    lines.push('### Overdue Next Actions');
    lines.push('');
    lines.push('| Prospect | Stage | Campaign | Owner | Due date | Next action |');
    lines.push('|---|---|---|---|---|---|');
    followupOverdue.forEach((row) => {
      lines.push(
        `| ${row.name} | ${STAGE_LABELS[row.stage] || row.stage} | ${row.campaign_id} | ${row.owner.toUpperCase()} | ${row.next_action_due_at} | ${row.next_action} |`
      );
    });
    lines.push('');
  }

  if (repliedNoIntro.length) {
    lines.push('### Replied > 48h Without Intro Booking');
    lines.push('');
    lines.push('| Prospect | Campaign | Owner | Last response | Days since response | Next action |');
    lines.push('|---|---|---|---|---:|---|');
    repliedNoIntro.forEach((row) => {
      lines.push(
        `| ${row.name} | ${row.campaign_id} | ${row.owner.toUpperCase()} | ${row.last_response_at} | ${daysSince(parseDate(row.last_response_at))} | ${row.next_action} |`
      );
    });
    lines.push('');
  }

  lines.push('## Priority Work Queue (Due In Next 48h Or Overdue)');
  lines.push('');
  lines.push('| Due date | Prospect | Stage | Priority | Owner | Next action | Attempts |');
  lines.push('|---|---|---|---|---|---|---:|');
  next48hQueue.forEach((row) => {
    lines.push(
      `| ${row.next_action_due_at} | ${row.name} | ${STAGE_LABELS[row.stage] || row.stage} | ${row.priority.toUpperCase()} | ${row.owner.toUpperCase()} | ${row.next_action} | ${row.attempt_count} |`
    );
  });
  lines.push('');

  lines.push('## Notes');
  lines.push('');
  lines.push('- Board source of truth: `outbound-sourcing-ops-board.csv`.');
  lines.push('- Event instrumentation source: `outbound-campaign-events.csv`.');
  lines.push('- Funnel outcomes are joined from `hiring-pipeline-tracker.csv` using `converted_candidate_id`.');
  lines.push('- Refresh with: `node outbound_ops_dashboard.js`.');
  lines.push('');

  return lines.join('\n');
}

function main() {
  const boardRows = parseCsv(fs.readFileSync(BOARD_FILE, 'utf8'));
  const eventRows = parseCsv(fs.readFileSync(EVENTS_FILE, 'utf8'));
  const hiringRows = parseCsv(fs.readFileSync(HIRING_FILE, 'utf8'));

  const output = buildBoardReport(boardRows, eventRows, hiringRows);
  fs.writeFileSync(OUTPUT_FILE, `${output}\n`, 'utf8');
  console.log(`Wrote ${OUTPUT_FILE}`);
}

main();
