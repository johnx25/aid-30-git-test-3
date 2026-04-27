# Founding Engineer Practical Exercise Prompt

## Candidate Metadata
- Candidate name:
- Candidate ID:
- Mode: `take_home_48h` or `live_2h`
- Exercise version: `v1-api-observability`
- Deadline (UTC):

## Context
You are joining a startup product team shipping a lightweight workflow platform. A core API endpoint has quality and observability gaps. Implement a pragmatic improvement set that balances speed and reliability.

## Task
Build a small service feature with the following requirements:
1. Add endpoint `POST /tasks` with validation and idempotency key support.
2. Persist tasks in a simple data store (in-memory for live mode, lightweight db accepted for take-home).
3. Add tests for core success + failure cases.
4. Add structured logs for request lifecycle and error cases.
5. Provide a short README with:
- Setup/run steps.
- Tradeoffs and assumptions.
- What you would do with 1 more day.

## Constraints
- Prioritize correctness and clear reasoning over framework complexity.
- Timebox your work to the mode limit.
- Keep dependencies minimal and justified.
- Do not use AI-generated code without understanding and validating it.

## Deliverables
- Source code.
- Test suite and output (or instructions to run).
- README with design notes.

## Evaluation Criteria
Reviewers will score 1-5 on:
- Implementation correctness
- Test quality
- Scoping and prioritization
- Code clarity and communication
- Product judgment
- Debugging approach

## Submission
Send either:
- Repository link with commit hash, or
- Zip archive with project files.

Include a short handoff note summarizing what is complete vs intentionally deferred.
