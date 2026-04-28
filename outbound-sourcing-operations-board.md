# Outbound Sourcing Operations Board

Generated on: 2026-04-27

## Operations Snapshot

| Metric | Value |
|---|---:|
| Total prospects tracked | 12 |
| Active prospects | 6 |
| Converted to hiring funnel | 4 |
| Closed lost | 2 |
| SLA breaches (first touch >24h after research) | 1 |
| SLA breaches (next action overdue) | 4 |
| SLA breaches (replied >48h without intro) | 1 |

## Board Stage Distribution

| Stage | Prospects |
|---|---:|
| Target List | 1 |
| Research Ready | 1 |
| Contacted | 0 |
| Follow-up 1 Due | 1 |
| Follow-up 2 Due | 1 |
| Replied | 1 |
| Intro Booked | 1 |
| Converted To Funnel | 4 |
| Closed Lost | 2 |

## Campaign Instrumentation

| Campaign | Owner | Targeted | Contacted | Replies | Reply rate | Positive replies | Positive reply rate | Intros | Intro rate | Converted | Conversion rate | Disqualified |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| OB-APR-ENG-01 | CEO | 6 | 5 | 4 | 80.0% | 3 | 60.0% | 2 | 40.0% | 1 | 20.0% | 1 |
| OB-APR-FOUNDERS-02 | CTO | 6 | 5 | 4 | 80.0% | 3 | 60.0% | 3 | 60.0% | 3 | 60.0% | 1 |

## Funnel Outcome Instrumentation (Outbound Conversions)

| Metric | Value |
|---|---:|
| Converted prospects with candidate IDs | 4 |
| Converted candidates that reached offer | 1 |
| Converted candidates hired | 0 |
| Offer rate from converted prospects | 25.0% |
| Hire rate from converted prospects | 0.0% |

| Prospect | Campaign | Candidate ID | Funnel stage | Funnel status | Outcome |
|---|---|---|---|---|---|
| Leslie Grant | OB-APR-ENG-01 | C-002 | offer | active | offer |
| Nia Thomas | OB-APR-FOUNDERS-02 | C-005 | founder_intro | active | active |
| Caleb Wong | OB-APR-FOUNDERS-02 | C-008 | applied | active | active |
| Ethan Price | OB-APR-FOUNDERS-02 | C-011 | rejected | rejected | rejected |

## SLA Alerts

### Research Complete But No Outreach > 24h

| Prospect | Campaign | Owner | Days since research | Next action |
|---|---|---|---:|---|
| Ivan Petrov | OB-APR-ENG-01 | CEO | 3 | send_first_touch |

### Overdue Next Actions

| Prospect | Stage | Campaign | Owner | Due date | Next action |
|---|---|---|---|---|---|
| Noah Bennett | Follow-up 2 Due | OB-APR-ENG-01 | CEO | 2026-04-23 | send_final_followup |
| Mina Park | Replied | OB-APR-ENG-01 | CEO | 2026-04-25 | schedule_intro_call |
| Ivan Petrov | Research Ready | OB-APR-ENG-01 | CEO | 2026-04-26 | send_first_touch |
| Ava Sterling | Follow-up 1 Due | OB-APR-FOUNDERS-02 | CTO | 2026-04-24 | send_followup_1 |

### Replied > 48h Without Intro Booking

| Prospect | Campaign | Owner | Last response | Days since response | Next action |
|---|---|---|---|---:|---|
| Mina Park | OB-APR-ENG-01 | CEO | 2026-04-24 | 3 | schedule_intro_call |

## Priority Work Queue (Due In Next 48h Or Overdue)

| Due date | Prospect | Stage | Priority | Owner | Next action | Attempts |
|---|---|---|---|---|---|---:|
| 2026-04-23 | Noah Bennett | Follow-up 2 Due | P1 | CEO | send_final_followup | 2 |
| 2026-04-24 | Ava Sterling | Follow-up 1 Due | P1 | CTO | send_followup_1 | 1 |
| 2026-04-25 | Mina Park | Replied | P1 | CEO | schedule_intro_call | 2 |
| 2026-04-26 | Ivan Petrov | Research Ready | P2 | CEO | send_first_touch | 0 |
| 2026-04-28 | Arjun Rao | Intro Booked | P1 | CEO | prep_intro_packet | 1 |
| 2026-04-28 | Lucas Meyer | Target List | P3 | CTO | run_research | 0 |

## Notes

- Board source of truth: `outbound-sourcing-ops-board.csv`.
- Event instrumentation source: `outbound-campaign-events.csv`.
- Funnel outcomes are joined from `hiring-pipeline-tracker.csv` using `converted_candidate_id`.
- Refresh with: `node outbound_ops_dashboard.js`.

