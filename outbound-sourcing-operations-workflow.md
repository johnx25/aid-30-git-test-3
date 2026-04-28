# Outbound Sourcing Operations Workflow

## Objective
Operate outbound sourcing as a measurable system with clear ownership, stage movement, and conversion accountability into the hiring funnel.

## Source Files
- `outbound-sourcing-ops-board.csv`: prospect-level operating board.
- `outbound-campaign-events.csv`: immutable event log for campaign instrumentation.
- `hiring-pipeline-tracker.csv`: downstream funnel outcomes for converted prospects.
- `outbound_ops_dashboard.js`: generator for the operations board report.

## Stage Definitions
- `target_list`: lead captured, not researched.
- `research_ready`: profile researched, first touch pending.
- `contacted`: first touch sent, no follow-up due yet.
- `followup_1_due`: first follow-up action required.
- `followup_2_due`: second follow-up action required.
- `replied`: candidate replied, intro not booked.
- `intro_booked`: intro call scheduled.
- `converted`: candidate created in hiring funnel.
- `closed_lost`: disqualified, no active outbound action.

## Operating SLAs
- Research to first touch: <= 24 hours.
- Reply to intro booking action: <= 48 hours.
- All active prospects must have `next_action_due_at` and `next_action`.

## Weekly Cadence
- Monday: campaign planning, fresh target list, owner assignment.
- Wednesday: SLA cleanup and follow-up execution review.
- Friday: campaign instrumentation review and funnel conversion readout.

## Update Protocol
1. Update `outbound-sourcing-ops-board.csv` whenever a prospect stage changes.
2. Append the matching event to `outbound-campaign-events.csv`.
3. If moved to funnel, populate `converted_candidate_id` on the board row.
4. Run `node outbound_ops_dashboard.js` to refresh `outbound-sourcing-operations-board.md`.

## Review Metrics
- Campaign reply rate and positive reply rate.
- Intro booking rate per contacted prospect.
- Conversion rate from contacted to funnel.
- Offer/hire rates of converted prospects.
- Count and age of SLA breaches.
