# Business Plan Section: Build Plan + Engineering Effort

## Objective
Deliver a production-ready, web-first dating product in 12 months with a lean engineering team, while preserving speed of iteration, safety quality, and unit economics discipline.

## Delivery Strategy
### Build posture
- Ship in phased increments tied to measurable business outcomes, not feature volume.
- Optimize for time-to-learning in the first 6 months and time-to-scale in months 7-12.
- Keep architecture simple early (modular monolith), then extract only proven bottlenecks.

### Delivery principles
1. Every phase must have explicit success metrics and rollback criteria.
2. Safety and moderation capabilities are launch-critical, not post-launch backlog.
3. Reliability investment should track user growth and incident patterns.
4. Hiring should follow throughput constraints, not org-chart preferences.

## 12-Month Build Plan
| Phase | Timeline | Primary Outcomes | Engineering Focus | Exit Criteria |
| --- | --- | --- | --- | --- |
| Phase 0: Foundation | Month 0-1 | Team baseline and delivery system ready | Repo standards, CI/CD, environments, telemetry baseline, auth skeleton | Daily deploy path, test pipeline stability >= 95%, core coding standards enforced |
| Phase 1: MVP Core | Month 2-4 | Usable end-to-end dating loop live | Onboarding, profile, discovery, match, basic chat, moderation queue | Closed beta users complete core funnel; P95 API < 350ms on core reads |
| Phase 2: Quality + Safety | Month 5-6 | Product trust and retention improve | Report/block hardening, anti-abuse controls, chat reliability, analytics funnels | D7 activation/retention baselines met; moderation SLA in place |
| Phase 3: Monetization + Growth Readiness | Month 7-9 | Paid conversion and growth loops turned on | Paywall logic, subscriptions, referral mechanics, lifecycle triggers | Paid conversion and paywall guardrails validated in experiments |
| Phase 4: Scale Hardening | Month 10-12 | Operational stability for growth | DB performance tuning, selective service extraction, incident automation, cost controls | 99.9% monthly uptime target achieved for stabilized stack |

## Workstream Breakdown
### 1) Product Engineering (User-facing)
- Onboarding and profile quality workflows.
- Discovery ranking surfaces and match lifecycle.
- Chat UX and conversation continuity mechanics.
- Premium surfaces and experiment infrastructure.

### 2) Platform and Reliability
- Environment provisioning and release automation.
- Observability stack (logs, metrics, alerts, traces).
- Performance and reliability engineering for high-traffic paths.
- Backups, disaster-recovery drills, and rollback mechanics.

### 3) Trust and Safety Engineering
- Abuse detection primitives, rate limits, and risk scoring.
- Moderation queue tooling and internal action audit logs.
- Report/block workflows integrated across profile and chat.
- Compliance workflows for deletion, appeals, and retention policies.

### 4) Data and Experimentation
- Event instrumentation and data quality controls.
- KPI dashboards by cohort/channel/plan type.
- Experiment measurement for onboarding, matching, and paywall placement.
- Revenue and retention analysis foundations.

## Engineering Effort Model (Person-Months)
### Headcount assumptions
- Early team: 1 Tech Lead, 2 Full-Stack Engineers, 1 Product Engineer, 1 Platform/SRE Engineer (shared), 1 Data/Analytics Engineer (shared), 1 QA/Automation Engineer (shared).
- Team scales selectively when delivery constraints are observed for 2+ sprints.

### Estimated effort by capability
| Capability | Total Person-Months | Peak Staffing Window | Notes |
| --- | ---: | --- | --- |
| Core product (onboarding, profiles, discovery, matching, chat) | 22 | Months 2-6 | Largest delivery surface; drives activation and retention |
| Trust and safety systems | 10 | Months 3-8 | Mandatory for brand risk control and quality experience |
| Monetization systems (plans, entitlements, experiments) | 8 | Months 6-10 | Depends on stable activation and messaging flows |
| Platform, DevEx, reliability | 12 | Months 1-12 | Continuous investment to protect delivery velocity |
| Data instrumentation + analytics | 7 | Months 1-9 | Enables metric-driven product and monetization decisions |
| QA automation + release hardening | 6 | Months 2-12 | Reduces regression risk during fast iteration |
| **Total** | **65** | **Months 1-12** | Equivalent to ~5.4 average full-time contributors over year |

### Capacity view by phase
| Phase | Estimated Person-Months | Main Roles Needed |
| --- | ---: | --- |
| Phase 0 | 6 | Tech Lead, Platform, 1 Full-Stack |
| Phase 1 | 16 | 3-4 Product Engineers, QA, Platform |
| Phase 2 | 12 | Product Engineers, Safety Engineer, Data |
| Phase 3 | 15 | Product + Billing focus, Data, QA |
| Phase 4 | 16 | Platform/SRE, Senior Backend, Data |

## Engineering Org Plan
### Initial org (Months 0-3)
- 1 Tech Lead / Engineering Manager (hands-on).
- 3 Engineers (full-stack/product weighted).
- 0.5 FTE Platform support.
- 0.5 FTE QA support.

### Expansion org (Months 4-9)
- Add 1 backend engineer focused on chat/performance.
- Add 1 trust-and-safety focused engineer.
- Increase QA automation to 1.0 FTE equivalent.
- Increase data engineering support to 1.0 FTE equivalent.

### Stabilization org (Months 10-12)
- Add 1 SRE/platform engineer if incident volume or on-call load crosses threshold.
- Optionally add 1 senior full-stack engineer for growth experiments backlog.

## Hiring Triggers (When to Add Engineers)
1. Sprint spillover exceeds 30% for 2 consecutive sprints on committed roadmap items.
2. P1/P2 incident recovery load consumes > 20% of engineering capacity in a month.
3. Experiment backlog wait time exceeds 4 weeks for growth/monetization tests.
4. Moderation/safety backlog breaches SLA more than twice in a quarter.

## Delivery Risks and Mitigations
| Risk | Impact | Probability | Mitigation |
| --- | --- | --- | --- |
| Underestimating trust/safety complexity | High | Medium-High | Allocate dedicated safety ownership by month 4; launch with stricter default controls |
| Chat reliability regressions under load | High | Medium | Add synthetic load tests by phase 2; prioritize message queue observability |
| Platform debt slows feature output | Medium-High | Medium | Reserve 20-25% recurring capacity for platform and quality work |
| Hiring lag for critical roles | Medium | Medium | Use contract specialists for short-term bridge in safety/platform roles |
| Analytics gaps delay decisions | Medium | Medium | Enforce event contract reviews in PR process and data QA gates |

## Cost Envelope for Engineering Execution (Year 1)
### Fully loaded team cost bands (USD)
| Scenario | Average FTE Equivalent | Estimated Annual Engineering Cost | Notes |
| --- | ---: | ---: | --- |
| Lean | 5.0 | $1.05M-$1.35M | Slower experiment throughput, tighter scope discipline required |
| Base plan | 6.5 | $1.40M-$1.90M | Balanced speed and risk management (recommended) |
| Accelerated | 8.0 | $1.85M-$2.55M | Faster roadmap depth, higher burn, requires clear growth efficiency signals |

### Budget guardrails
- Keep engineering payroll + infra within operating plan tied to CAC payback targets.
- Approve expansion hiring only when retention and monetization milestones trend positive.
- Maintain contractor reserve for burst work (security review, performance tuning, QA hardening).

## Governance and Decision Gates
1. **Gate A (end of month 1):** delivery system readiness (CI/CD, observability, release routine).
2. **Gate B (end of month 4):** MVP funnel viability (activation, first match, first conversation thresholds).
3. **Gate C (end of month 6):** trust and retention readiness before scaling paid acquisition.
4. **Gate D (end of month 9):** monetization efficiency check before major headcount expansion.
5. **Gate E (end of month 12):** scale readiness review for year-2 architecture and org adjustments.

## KPI Commitments for Engineering Leadership
- Deployment frequency: >= 3 production deploys/week by month 4.
- Change failure rate: <= 15% by month 6, <= 10% by month 12.
- Mean time to recovery (MTTR): <= 60 minutes for P1 incidents by month 9.
- Escaped defect rate: declining quarter-over-quarter with QA automation coverage increase.
- Roadmap predictability: >= 80% of committed quarterly milestones delivered.

## Summary Recommendation
Execute the base plan with phased hiring tied to objective throughput and reliability triggers. This creates enough engineering capacity to ship core product and monetization on schedule while controlling technical and operational risk during early growth.
