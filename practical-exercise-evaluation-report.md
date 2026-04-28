# Practical Exercise Evaluation Report

Generated on: 2026-04-27

## Candidate Outcomes

| Candidate ID | Candidate | Version | Mode | Reviewers | Overall avg | Final recommendation | Blocker |
|---|---|---|---|---:|---:|---|---|
| C-002 | Sam Rivera | v1-api-observability | take_home_48h | 2 | 4.17 | Strong Hire | No |
| C-010 | Drew Foster | v1-api-observability | live_2h | 2 | 2.58 | No Hire (Blocked) | Yes |

## Candidate: Sam Rivera (C-002)

- Exercise version: v1-api-observability
- Mode: take_home_48h
- Reviewer count: 2
- Overall average: 4.17
- Average decision confidence: 4.00 / 5.00
- Late submissions/timebox breaches: 0
- Final recommendation: **Strong Hire**
- Decision rationale: Strong signal across implementation quality with no competency below baseline.

### Dimension Summary

| Dimension | Avg score |
|---|---:|
| Implementation correctness | 4.50 |
| Test quality | 4.00 |
| Scoping and prioritization | 4.00 |
| Code communication | 4.50 |
| Product judgment | 4.00 |
| Debugging method | 4.00 |

### Recommendation Distribution

| Recommendation | Count |
|---|---:|
| Hire | 1 |
| Lean Hire | 1 |
| Lean No Hire | 0 |
| No Hire | 0 |

### Consolidated Evidence

Strengths:
- Clear idempotency handling
- Strong API error mapping
- Readable tests
- Good logging structure

Risks:
- One missing long-tail validation case
- Could tighten test fixture reuse

Must discuss:
- Discuss production data store migration path
- Discuss rollback strategy for partial failures

Critical issues:
- None documented.

## Candidate: Drew Foster (C-010)

- Exercise version: v1-api-observability
- Mode: live_2h
- Reviewer count: 2
- Overall average: 2.58
- Average decision confidence: 2.50 / 5.00
- Late submissions/timebox breaches: 0
- Final recommendation: **No Hire (Blocked)**
- Decision rationale: At least one blocker was detected (explicit no_hire and/or critical issue).

### Dimension Summary

| Dimension | Avg score |
|---|---:|
| Implementation correctness | 2.50 |
| Test quality | 2.50 |
| Scoping and prioritization | 2.50 |
| Code communication | 3.00 |
| Product judgment | 2.50 |
| Debugging method | 2.50 |

### Recommendation Distribution

| Recommendation | Count |
|---|---:|
| Hire | 0 |
| Lean Hire | 0 |
| Lean No Hire | 1 |
| No Hire | 1 |

### Consolidated Evidence

Strengths:
- Stayed calm under time pressure
- Communication was clear

Risks:
- Limited edge-case coverage
- Several required behaviors missing

Must discuss:
- Discuss prioritization under changing requirements
- Discuss ownership in ambiguous specs

Critical issues:
- Missing idempotency behavior
- Critical test failures

## Rule Trace

- Blocker if any reviewer recommendation is `no_hire` or any `critical_issues` entry is non-empty.
- Strong hire requires overall average >= 4.0 and no competency average < 3.0 without blockers.
- Lean hire requires overall average >= 3.5 and no competency average < 3.0 without blockers.
- Remaining cases are Lean No Hire.
