# Business Plan Section: Product + Technical Architecture

## Product Scope and MVP Boundaries

### Target product outcome
Build a web-first dating app that can safely support launch traction while validating matching quality, retention, and monetization signals before heavy platform expansion.

### MVP includes (first 6 months)
- Email/phone authentication and age-gated onboarding.
- Profile creation, photo upload, and profile moderation queue.
- Preference filters and candidate ranking.
- Swipe/like actions, mutual match creation, and basic chat.
- Safety primitives: report/block, abuse triage queue, rate limits.
- Admin console for moderation, user support actions, and basic analytics.
- Payment-ready feature flags (for premium experiments), even if monetization remains off at initial launch.

### MVP excludes (deferred post-PMF)
- Native iOS/Android apps (mobile web first).
- Video chat, live streaming, social feed mechanics.
- Advanced AI features beyond lightweight ranking heuristics.
- Multi-region active-active architecture.
- Complex data science platform and event lakehouse.

## Architecture Strategy

### System design posture
Use a modular monolith for speed of delivery and operational simplicity, with clear domain boundaries to allow selective extraction later.

### Proposed stack
- Frontend: React + Next.js (TypeScript), server-side rendering for SEO and performance.
- Backend/API: Node.js (TypeScript) with domain modules (auth, profiles, matching, chat, safety, billing).
- Data: PostgreSQL (primary relational store), Redis (cache, session/rate-limit, ephemeral queues).
- Async workloads: managed queue workers for notifications, moderation pipelines, and digest jobs.
- Media: object storage + CDN for profile assets.
- Observability: structured logs, metrics, tracing, and error alerting from day one.
- CI/CD: trunk-based development, automated tests, staged deploys, rollback support.

### Why this strategy fits the plan
- Fast iteration at low headcount.
- Lower ops complexity and cost than early microservices.
- Preserves path to scale by isolating high-growth domains (match generation, chat fanout, notifications) for future extraction.

## Scalability Plan (Year 1-2)

### Assumptions
- Year 1 focus: product iteration and retention, not maximum throughput.
- Year 2 focus: optimization and selective service decomposition based on measured bottlenecks.

### Scaling milestones
- Stage 1 (0-50k MAU): single-region deployment, read replicas optional, Redis-backed caching and queueing.
- Stage 2 (50k-250k MAU): DB read replicas, partitioning for high-volume interaction tables, worker autoscaling, stronger CDN strategy.
- Stage 3 (250k-1M MAU): split hot-path services (matching/chat/notifications), dedicated search/index tier if needed, regional failover preparation.

### Performance targets
- P95 API latency under 300ms for core read paths.
- P95 chat delivery under 1 second for active sessions.
- 99.9% monthly uptime target after initial stabilization window.

## Security Baseline and Risk Assumptions

### Security baseline (launch requirement)
- Encryption in transit (TLS) and at rest for managed data stores.
- Password hashing with modern adaptive hashing (where password auth is used).
- Least-privilege IAM roles and segregated production credentials.
- Secrets in managed secret storage, never in source control.
- Audit logs for admin and moderation actions.
- Input validation, output encoding, and dependency vulnerability scanning in CI.
- Abuse controls: rate limiting, suspicious-behavior detection, report/block workflows.
- Incident response runbook with on-call ownership and defined severity process.

### Risk assumptions
- Highest early risk is trust/safety operations, not raw compute scale.
- Fraud/spam pressure will grow faster than organic user support load.
- Compliance footprint starts moderate (privacy, data retention, deletion flows) and grows with geography.

## Infrastructure Cost Model (Monthly, by growth scenario)

### Cost bands
| Scenario | MAU Range | Monthly Infra Cost (USD) | Primary Cost Drivers |
|---|---:|---:|---|
| Early validation | 5k-25k | $1.5k-$4k | App hosting, managed Postgres, Redis, storage/CDN, monitoring |
| Early scale | 25k-100k | $4k-$15k | DB scaling, queue workers, media egress, observability |
| Growth scale | 100k-500k | $15k-$55k | High-volume DB load, chat throughput, moderation tooling, redundancy |

### Financial planning assumptions
- Third-party SaaS (auth, messaging, moderation support tools) is included only where it replaces engineering headcount.
- Reserve 20-30% infra buffer for abuse events, traffic spikes, and incident response.
- Re-forecast quarterly based on MAU, DAU/MAU ratio, message volume, and media egress trends.

## Decision Gates
- Move from modular monolith toward service extraction only when one domain is a recurring bottleneck for velocity or reliability.
- Introduce multi-region active-active only when business expansion or availability requirements justify the extra cost/complexity.
- Keep infra spend below target gross margin thresholds by enforcing cost observability at feature launch.
