# 09 — 48-Hour Execution Plan

## Guiding rule
A deployed patient search workflow is more valuable than six half-built features. Protect time for AWS deployment and final smoke testing.

## Hours 0–2: Setup
- Confirm AWS region, CLI profile and billing alert.
- Create Git repository and React/FastAPI scaffold.
- Read all docs and paste master prompt into Antigravity.
- Ask Antigravity to inspect the workspace and start implementation.
**Exit criteria:** frontend and backend run locally; repo has `.env.example`.

## Hours 2–8: Patient search vertical slice
- Seed fictional facilities, services and reports.
- Implement search API, confidence scoring and ranking.
- Build search page, result cards and facility detail.
**Exit criteria:** patient can search and compare at least 8 seeded facilities.

## Hours 8–12: Provider update
- Build provider dashboard and report update endpoint.
- Add tests for role/facility restrictions.
**Exit criteria:** provider update changes patient search results.

## Hours 12–16: Admin and journey
- Build aggregate admin dashboard.
- Build journey checklist create/save.
- Add Referral Relay only if core features are stable.
**Exit criteria:** all three roles have a visible working flow.

## Hours 16–20: Bedrock
- Verify model access and inference profile.
- Add constrained explanation endpoint.
- Test fallback with Bedrock disabled.
**Exit criteria:** AI explanation works or fallback is demonstrable and limitation documented.

## Hours 20–28: AWS backend deployment
- Deploy DynamoDB, Lambda and API Gateway.
- Configure Cognito groups and JWT validation.
- Seed deployed database.
- Test search/provider/admin APIs.
**Exit criteria:** public API endpoint works and authorization checks pass.

## Hours 28–34: Frontend deployment
- Push to GitHub.
- Connect Amplify Hosting.
- Set environment variables and CORS.
- Test deployed frontend against deployed API.
**Exit criteria:** HTTPS application URL works in an incognito browser.

## Hours 34–40: Stabilize
- Test mobile responsiveness.
- Test all roles and error states.
- Check CloudWatch logs.
- Fix only P0 bugs.
**Exit criteria:** end-to-end demo succeeds twice in a row.

## Hours 40–44: Submission
- Finalize idea brief and AWS build summary based on actual resources.
- Add repository and live demo links.
- Capture screenshots and test evidence.
- Prepare 3-minute demo script.

## Hours 44–48: Buffer
- Rehearse from a clean browser session.
- Keep a backup local demo.
- Verify seeded data and demo accounts.
- Check AWS billing and leave only required resources running.

## If behind schedule
Cut in this order:
1. Map/route integrations.
2. Referral file upload (keep metadata-only referral).
3. Additional regional languages beyond English/Hindi.
4. PWA/offline caching.
5. Advanced admin charts.
Do not cut:
- Patient search.
- Evidence freshness/source labels.
- Deterministic confidence calculation.
- Provider update affecting search.
- Demo-data disclosure.
- Backend role enforcement.
- AWS deployment and smoke tests.
