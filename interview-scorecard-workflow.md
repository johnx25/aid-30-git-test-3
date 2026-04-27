# Structured Interview Scorecard Workflow

## Objective
Standardize interviewer signal capture and produce a decision-ready debrief packet within 24 hours of final interview.

## Inputs
- `hiring-pipeline-tracker.csv`: pipeline status and stage progression.
- `interview-scorecards.csv`: one row per interviewer submission.
- `interview-scorecard-template.md`: interviewer-facing note template.

## Scorecard Submission Rules
1. Every interviewer submits within 12 hours of their interview.
2. Numeric rubric is mandatory (1-5) for all six competencies:
   - Technical depth
   - Execution quality
   - Product judgment
   - Ownership/autonomy
   - Communication/collaboration
   - Startup resilience
3. Evidence fields are mandatory:
   - Strengths
   - Risks
   - Must-discuss in debrief
4. Recommendation is required and must be one of:
   - `hire`
   - `lean_hire`
   - `lean_no_hire`
   - `no_hire`
5. Any `no_hire` requires explicit written evidence in `risks` and is treated as a blocker pending override rationale.

## CSV Schema (`interview-scorecards.csv`)
| Column | Type | Notes |
|---|---|---|
| candidate_id | string | Must match `hiring-pipeline-tracker.csv` |
| candidate_name | string | Human-readable name |
| interviewer | string | Interviewer full name |
| interviewer_role | string | e.g. CTO, CEO, Engineer |
| stage | string | e.g. `deep_dive`, `practical_pairing`, `final_panel` |
| interview_date | YYYY-MM-DD | Interview date |
| submitted_at | YYYY-MM-DD | Scorecard submission date |
| recommendation | enum | `hire`, `lean_hire`, `lean_no_hire`, `no_hire` |
| technical_depth | int 1-5 | required |
| execution_quality | int 1-5 | required |
| product_judgment | int 1-5 | required |
| ownership_autonomy | int 1-5 | required |
| communication_collaboration | int 1-5 | required |
| startup_resilience | int 1-5 | required |
| strengths | string | semicolon-separated bullets |
| risks | string | semicolon-separated bullets |
| must_discuss | string | semicolon-separated bullets |
| follow_up_questions | string | semicolon-separated bullets |
| decision_confidence | int 1-5 | confidence in recommendation |

## Debrief Packet Generation
Use the generator to compile all submitted scorecards for one candidate.

```bash
node debrief_packet_generator.js hiring-pipeline-tracker.csv interview-scorecards.csv C-002
```

Optional custom output path:

```bash
node debrief_packet_generator.js hiring-pipeline-tracker.csv interview-scorecards.csv C-002 debrief-packet-custom.md
```

Batch generation for all candidates with submitted scorecards:

```bash
node debrief_packet_generator.js hiring-pipeline-tracker.csv interview-scorecards.csv --all ./debrief-packets
```

## Debrief Packet Contents
- Candidate profile and current pipeline state.
- Stage/interviewer coverage and submission timeliness.
- Workflow QA checks (missing rubric fields and delayed submissions).
- Rubric averages per competency and overall signal.
- Recommendation distribution and blocker flags.
- Consolidated strengths, risks, and must-discuss items.
- Follow-up questions (if advancing).
- Final synthesized recommendation with explicit decision-rule trace.

## Decision Rules (Applied by Generator)
- Strong hire: overall avg >= 4.0, no competency avg < 3.0, and no `no_hire` scorecards.
- Blocked no-hire: any `no_hire` scorecard triggers blocker state requiring explicit override rationale.
- Lean hire: overall avg >= 3.5, no competency avg < 3.0, and no blockers.
- Lean no-hire: all other cases.

## Operating SLA
- Final debrief packet must be generated and reviewed within 24 hours after final interview stage.
- Generator validates a day-level proxy (`submitted_at` more than 1 day after `interview_date`) to catch likely SLA misses in CSV workflows.
