# SehatRoute — Antigravity Build Pack

**Purpose:** Build and deploy a hackathon-ready SehatRoute MVP in 1–2 days.

## Read these files in order
1. `01_PRODUCT_REQUIREMENTS.md` — product scope and acceptance criteria.
2. `02_SYSTEM_ARCHITECTURE.md` — components and data flow.
3. `03_UX_AND_SCREEN_SPEC.md` — pages, interactions and design system.
4. `04_AVAILABILITY_AND_AI_SPEC.md` — confidence scoring and Bedrock rules.
5. `05_DATA_MODEL_AND_API.md` — DynamoDB entities and API contracts.
6. `06_AWS_DEPLOYMENT_RUNBOOK.md` — AWS setup and deployment.
7. `07_ANTIGRAVITY_MASTER_PROMPT.md` — paste this into Antigravity after adding this folder to the workspace.
8. `08_HACKATHON_SUBMISSION_BRIEF.md` — submission-ready narrative; update actual deployment details before submission.
9. `09_48_HOUR_EXECUTION_PLAN.md` — build order and demo checklist.
10. `10_ANTIGRAVITY_END_TO_END_PLAYBOOK.md` — workstation setup, GitHub, AWS authentication, Bedrock checks, autonomous build/deploy workflow and human approval gates.

## Non-negotiable demo integrity
- Seeded facilities, inventory and availability reports are **SIMULATED DEMO DATA**.
- Never present simulated data as live, verified hospital availability.
- Never generate medical diagnoses, prescriptions or emergency advice.
- Bedrock may explain ranked results and translate UI/help text; it must not invent stock, doctors, prices, opening hours or confirmations.
- Display `lastUpdatedAt`, source and confirmation status for every availability record.
- Keep AWS credentials and Bedrock calls on the backend. Never expose secrets in frontend code.
- Use synthetic patient profiles only. Do not upload real patient records.

## Recommended build approach
Build a polished React application with a working local demo mode first. Antigravity should perform all safe, available setup/build/test/Git/infrastructure/deployment steps described in document 10. Human-only sign-ins, MFA, UAC, OAuth grants and billable/security approvals remain explicit approval gates. Then deploy the API and data to AWS, connect Cognito, enable Bedrock, and deploy the frontend to Amplify. Do not block the demo on optional map/geocoding features.

## Suggested repository structure
```text
sehatroute/
  frontend/
  backend/
  infra/
  seed/
  docs/
  README.md
  .env.example
```

## Environment defaults
- AWS region: `ap-south-1` (Mumbai), unless account/model access requires another supported region.
- Bedrock model: configurable environment variable; start with an Amazon Nova Lite inference profile available to the account.
- Frontend: React + Vite + TypeScript + Tailwind CSS.
- Backend: Python 3.12 FastAPI packaged for Lambda with Mangum.
- Data: DynamoDB.
- Auth: Cognito User Pool with role/group claims.
- Hosting: Amplify Hosting.
- API: API Gateway HTTP API + Lambda.
- Object storage: S3 (only for synthetic referral attachments in the demo).
