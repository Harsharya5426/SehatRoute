# 07 — Antigravity Master Build Prompt

You are the lead full-stack engineer implementing **SehatRoute**, an AWS-deployed hackathon MVP. Read every file in the `docs/` folder before coding, especially `10_ANTIGRAVITY_END_TO_END_PLAYBOOK.md`. Follow its workstation, GitHub, AWS, Bedrock, build, deployment, safety and human-approval gates. Do not stop after a plan: execute all non-gated tasks end-to-end. Treat `01_PRODUCT_REQUIREMENTS.md` as the product source of truth and the other specifications as implementation contracts.

## Mission
Build a polished, responsive, working web application for patient, healthcare provider and administrator roles. It must run locally, use seeded simulated data, connect to AWS services, and be deployable within a 1–2 day solo hackathon window.

## Mandatory engineering rules
1. Start by inspecting the repository and writing a concise implementation plan. Then implement in vertical slices; do not stop after generating a plan.
2. Build the smallest complete P0 feature set first. Do not spend time on optional maps, PWA/offline, complex analytics or file upload until P0 acceptance tests pass.
3. Use React + Vite + TypeScript + Tailwind CSS in `frontend/`.
4. Use Python FastAPI + Mangum in `backend/`, packaged for AWS Lambda.
5. Use API Gateway HTTP API, DynamoDB, Cognito, Bedrock Runtime, S3 only where required, and Amplify Hosting.
6. Keep all AWS credentials and Bedrock calls server-side. Use IAM roles.
7. Never hardcode credentials, tokens, passwords, account IDs or secrets.
8. Never represent seeded demo availability as real. Show a persistent “Simulated demo data” disclosure.
9. Confidence scores must be calculated by deterministic backend code using `04_AVAILABILITY_AND_AI_SPEC.md`.
10. Bedrock must only explain supplied structured results and translate non-clinical UI/help content. It must not invent availability or provide medical advice.
11. Search must work when Bedrock is disabled or unavailable.
12. Enforce Cognito role authorization on the backend. Patient, provider and admin routes must be protected.
13. Provider can update only the facility assigned to that authenticated provider.
14. Use synthetic user and referral data only.
15. Add tests for confidence calculation, stale/unknown/unavailable status, ranking, role permissions and Bedrock fallback.
16. Keep code readable, typed, modular and documented. Avoid unnecessary abstractions.
17. If a requested AWS service/model is unavailable in the selected region/account, report the exact blocker and implement a configurable fallback rather than silently pretending it works.
18. Do not claim deployment succeeded until the CLI/console output confirms it.

## Required end-to-end setup and execution
Before or alongside implementation, follow `10_ANTIGRAVITY_END_TO_END_PLAYBOOK.md`:
- Inspect Windows developer tools and install missing prerequisites only where permitted.
- Prepare Git safely, create `.gitignore` and `.env.example`, and use GitHub authorization without handling secrets.
- Verify AWS authentication using the `sehatroute` profile; prefer SSO temporary credentials.
- Verify Bedrock model/profile access and keep a deterministic fallback.
- Maintain `IMPLEMENTATION_STATUS.md` and execute local build/tests.
- Prepare SAM infrastructure, inspect change sets, deploy only after human approval, seed, smoke-test, then connect Amplify and verify the live site.
- Surface and wait at human-only gates (MFA, UAC, OAuth, account/role choice, billing/security approvals). Continue all other work while a gate is pending.

## Build sequence (execute in order)
### Phase 1 — project scaffold
- Create frontend/backend/infra/seed/docs folders.
- Add `.gitignore`, `.env.example`, root README and local run instructions.
- Build a consistent design system and responsive application shell.
- Create synthetic seed dataset with fictional facilities across multiple Indian states.

### Phase 2 — vertical slice: patient search
- Implement service search and location filters.
- Return facilities and latest availability reports.
- Implement confidence score and ranking on backend.
- Build polished result cards and facility detail view.
- Add evidence labels, timestamps and call-before-travel disclaimer.

### Phase 3 — provider updates
- Implement provider dashboard.
- Implement provider report submission.
- Verify provider-to-facility assignment on backend.
- Ensure patient search reflects new reports.

### Phase 4 — admin and journey
- Implement admin KPI cards, stale/unverified report lists and aggregate service-gap analytics.
- Implement patient journey checklist create/list/update.
- Implement Referral Relay only after core flow works.

### Phase 5 — Bedrock
- Implement configurable Bedrock client using boto3.
- Add constrained prompt and strict JSON parsing/schema validation.
- Add timeout, bounded retry and deterministic fallback.
- Add `BEDROCK_ENABLED` feature flag.
- Test actual invocation from deployed Lambda role.

### Phase 6 — authentication
- Configure Cognito User Pool and groups.
- Implement frontend login and backend JWT validation.
- Protect endpoints by role.
- Create demo accounts without committing their passwords.
- If time is tight, do not fake Cognito: document what remains and ensure deployed protected routes are not open.

### Phase 7 — deploy
- Deploy backend with AWS SAM.
- Seed DynamoDB.
- Deploy frontend through Amplify Hosting.
- Configure CORS and environment variables.
- Run all smoke tests against deployed URLs.
- Record final frontend URL, API URL, AWS region, stack name and actual services used.

## UI quality bar
The result should look like a credible modern healthcare SaaS product, not a default generated template:
- Deep teal, off-white, mint and restrained saffron palette.
- Clean typography, strong hierarchy, balanced spacing.
- Responsive sidebar/topbar shell.
- High-quality empty, loading and error states.
- Clear evidence metadata on availability cards.
- No overlapping text, no placeholder lorem ipsum, no dead buttons.
- English and Hindi UI dictionary with a structure for additional regional languages.

## Required final output from you
When implementation is complete, provide:
1. Files created and architecture summary.
2. Exact local run commands.
3. Exact AWS deployment commands.
4. AWS services actually deployed (not merely planned).
5. Environment variables required.
6. Frontend URL and API URL if deployment was successful.
7. Tests run and results.
8. Known limitations and demo-safe narrative.
9. A list of any steps that require the human to click/approve in AWS Console.
10. A short 3-minute hackathon demo script.
11. A completed `IMPLEMENTATION_STATUS.md` showing every playbook task as done, blocked or requiring human action.

## Stop conditions
Do not spend more than 20% of available build time polishing nonessential visuals before patient search works. If AWS deployment is blocked, preserve a working local demo and clearly report the blocker. Never fabricate cloud resources, successful tests, live data or URLs.
