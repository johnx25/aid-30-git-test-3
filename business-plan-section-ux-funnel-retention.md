# Business Plan Section: UX Funnel + Retention Strategy

## Objective
Design an intentional-dating UX journey that moves users from account creation to a sustained conversation while preserving safety perception and creating natural premium conversion moments.

## End-to-End Funnel (Onboarding -> Match -> Conversation)
| Stage | Primary User Intent | Core UX Surface | Exit Event | Friction / Drop-Off Risk |
| --- | --- | --- | --- | --- |
| 1. Install + Account Start | "See quality singles quickly" | Sign-up entry + value proposition | Phone/email verified | Early trust gap, too many required fields |
| 2. Identity + Safety Setup | "Feel safe and real" | Photo upload, verification prompt, safety consent | Profile reaches minimum trust threshold | Verification fatigue, unclear value of steps |
| 3. Intentional Profile Build | "Represent myself accurately" | Guided prompts, values, relationship goals | Profile completion >= 80% | Cognitive load, writing anxiety |
| 4. Preference Calibration | "Find compatible people" | Preference cards + hard/soft filters | Recommendations feed unlocked | Over-filtering, no immediate feedback |
| 5. First Discovery Session | "See promising matches now" | Swipe/list hybrid with compatibility rationale | First like sent | Low relevance in first 10 profiles |
| 6. Match Moment | "Confirm mutual interest" | Match reveal + suggested opener | First message sent within 15 min | Decision paralysis after match |
| 7. Conversation Activation | "Start meaningful chat" | Guided opener chips + conversation starters | 2-way exchange (both users sent >=1) | Empty chat state, generic openers |
| 8. Conversation Continuity | "Keep momentum" | Turn-taking nudges, shared prompt cards | Sustained conversation (>= 6 alternating turns in 72h) | Thread decay after first 1-2 messages |

## Wireframe-Level UX / Interaction Requirements
### Onboarding Flow
1. `Welcome` screen with two CTA branches: `Create Account` and `Preview Quality`.
2. Identity collection split into max 4 short steps (no step > 30 seconds expected completion).
3. Real-time progress bar with "why this matters" microcopy for each required input.
4. Safety trust module before discovery unlock:
   - Face/photo authenticity check prompt.
   - Community standards acknowledgement.
   - Optional but prominent "Verify now for better visibility" CTA.
5. Profile prompt composer:
   - 3 required prompts, 2 optional prompts.
   - AI-assisted rewrite toggle for clarity (non-deceptive phrasing only).
6. Completion gate: discovery opens at 80% profile completion, with persistent nudge to 100%.

### Matching Flow
1. Discovery card anatomy:
   - Photo stack.
   - Intent badge (e.g., "Long-term", "Exploring").
   - Top 3 compatibility reasons.
   - One profile prompt preview.
2. Decision actions:
   - `Pass`, `Like`, `Super Like` (premium-gated).
   - Long-press opens detailed profile without losing queue position.
3. Match reveal modal:
   - Immediate positive reinforcement.
   - 3 contextual opener suggestions pulled from profile prompts.
   - Countdown nudge: "Higher reply rates when you message in first 15 minutes."

### Chat + Continuity Flow
1. Chat composer defaults to prompt-driven chips on first message only.
2. If no reply in 24h, show one non-spammy re-engagement suggestion.
3. If conversation reaches 6 alternating turns, trigger `Healthy Conversation` marker and optional date-planning card.
4. Safety controls always visible in chat header: `Block`, `Report`, `Safety Tips`.

### Premium Conversion Surfaces (Non-Disruptive)
1. Post-like soft paywall: reveal incremental value (`See who liked you`, `Priority visibility`, `Advanced filters`).
2. Chat continuity booster upsell shown only after demonstrated intent:
   - User has at least 1 active conversation.
   - User experienced at least 1 stalled thread.
3. Premium prompts never interrupt an active message composition state.

## UX Principles
1. Intentionality over volume: reward thoughtful profiles and high-quality replies, not infinite swiping.
2. Safety as product value: verification and reporting must feel proactive, not hidden.
3. Time-to-meaningful-interaction first: optimize for first reciprocal conversation, not only first match.
4. Progressive complexity: advanced controls and monetization appear only after baseline activation.
5. Respectful monetization: premium prompts should align with user frustration moments, not random impressions.

## Retention Loops (Intentional Dating Behavior)
### Loop A: Profile Quality Loop
1. Better prompts -> stronger profile relevance signals.
2. Higher relevance signals -> better match quality.
3. Better match quality -> higher reply rate.
4. Higher reply rate -> motivation to improve profile further.

### Loop B: Conversation Momentum Loop
1. Guided opener -> faster first message sent.
2. Faster first message -> higher probability of response.
3. Two-way exchange -> continuity nudges and shared prompts.
4. Sustained conversation -> greater emotional investment and D7 return.

### Loop C: Trust Loop
1. Verification and visible safety affordances -> higher safety perception.
2. Higher safety perception -> more authentic engagement and photo sharing confidence.
3. Authentic engagement -> fewer low-effort interactions and lower churn.

## Retention / Monetization Hypotheses
1. If first-message suggestions are contextual (profile-derived), first 24h reply rate will increase by >= 15%.
2. If discovery unlock requires 80% profile completion, match-to-conversation conversion will increase by >= 10%.
3. If stalled-thread premium booster appears only after demonstrated chat intent, upgrade conversion will improve while complaint rate stays flat.
4. If safety actions are always one tap away, perceived trust score and week-1 retention will both increase.

## KPI Framework (Definitions + Targets for MVP)
| KPI | Definition | Baseline Target (MVP) | Why It Matters |
| --- | --- | --- | --- |
| Activation Rate | % new users who complete profile >= 80% within 24h | >= 55% | Predicts discovery relevance and first-match velocity |
| First Match Rate | % activated users receiving >= 1 match within 48h | >= 45% | Measures recommendation quality and liquidity |
| Conversation Start Rate | % matches where either party sends first message in 24h | >= 60% | Validates match reveal and opener UX |
| Conversation Continuity | % matched pairs reaching >= 6 alternating turns in 72h | >= 30% | Core signal for meaningful interactions |
| D7 Retention | % activated users returning on day 7 | >= 28% | Primary early retention health metric |
| Safety Perception Proxy | % users rating "I feel safe here" >= 4/5 after first week | >= 70% | Correlates with engagement depth and brand trust |
| Premium Conversion | % D7-retained users converting to paid in 30 days | >= 6% | Monetization efficiency without harming UX |

## Instrumentation Requirements for Engineering
1. Emit event schema with `user_id`, `session_id`, `cohort_date`, `verification_state`, `plan_type`.
2. Mandatory events:
   - `signup_started`, `signup_completed`
   - `profile_completion_progressed`, `profile_completed_80`
   - `discovery_viewed`, `like_sent`, `match_created`
   - `chat_opened`, `first_message_sent`, `message_received`
   - `conversation_turn_count_reached` (with `turn_count` param)
   - `premium_impression`, `premium_click`, `premium_subscribed`
   - `report_submitted`, `block_executed`
3. Build funnel dashboard views by cohort week and acquisition channel.
4. Define guardrail metrics: report rate, block rate, unmatch rate, paywall-dismiss rate.

## Escalations / Tradeoffs for Cross-Functional Review
1. CEO decision needed: prioritize "intentional dating" positioning over broader casual-use TAM in launch messaging.
2. CTO decision needed: level of identity verification strictness at MVP (hard gate vs soft gate) due to friction vs trust tradeoff.
3. Developer decision needed: chat nudges architecture (real-time trigger service vs batched notification jobs) impacts iteration speed and infra cost.
4. Joint alignment needed: premium features that improve outcomes vs features that only increase scarcity pressure.

## Recommended Phase Order
1. Phase 1 (Core activation): onboarding, profile quality gate, basic discovery.
2. Phase 2 (Conversation quality): match reveal suggestions, continuity nudges, safety visibility upgrades.
3. Phase 3 (Monetization optimization): contextual premium surfaces and experiment-driven upsell tuning.
