# Practical Exercise Delivery Kit

## Objective
Deliver a consistent practical exercise experience and produce repeatable, evidence-based hiring decisions within 24 hours of submission review.

## Kit Contents
- `practical-exercise-prompt.md`: candidate-facing assignment and constraints.
- `practical-evaluation-scorecard-template.md`: reviewer template aligned to rubric fields.
- `practical-exercise-evaluations.csv`: structured scorecard dataset.
- `practical_evaluation_harness.js`: repeatable aggregation and recommendation harness.

## Delivery Workflow
1. Select exercise mode:
- `take_home_48h`: candidate has 48 hours from send time.
- `live_2h`: candidate completes a scoped subset in a 2-hour session.
2. Copy prompt from `practical-exercise-prompt.md` and set:
- Candidate name and ID.
- Submission deadline (UTC).
- Repo or zip submission instructions.
3. Send prompt and confirm receipt in writing.
4. On submission, log metadata:
- `candidate_id`
- `exercise_version`
- `mode`
- `submitted_at`
5. Assign at least two reviewers (recommended: CTO + engineer).
6. Each reviewer submits one row in `practical-exercise-evaluations.csv` within 12 hours.
7. Run harness and generate decision packet within 24 hours.

## Review Rubric (1-5)
- `implementation_correctness`
- `test_quality`
- `scoping_prioritization`
- `code_communication`
- `product_judgment`
- `debugging_method`

## Decision Rules (Harness)
- Blocked no-hire:
- Any reviewer recommendation is `no_hire`, or
- Any `critical_issues` field is non-empty.
- Strong hire:
- Overall average >= 4.0
- No competency average < 3.0
- No blocker.
- Lean hire:
- Overall average >= 3.5
- No competency average < 3.0
- No blocker.
- Lean no-hire:
- All remaining cases.

## SLA
- Reviewer submission: <= 12h after review assignment.
- Final packet generation: <= 24h after final review.

## Runbook Commands
```bash
node practical_evaluation_harness.js practical-exercise-evaluations.csv
```

Optional output path:
```bash
node practical_evaluation_harness.js practical-exercise-evaluations.csv practical-exercise-evaluation-report.md
```

Regression test:
```bash
node practical_evaluation_harness_test.js
```
