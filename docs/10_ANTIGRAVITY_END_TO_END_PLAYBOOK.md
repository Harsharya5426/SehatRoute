# 10 — Antigravity End-to-End Execution & Machine Setup Playbook

## Purpose and operating mode

This document turns the PRD into an executable work order. Antigravity is expected to do the repository work, environment checks, safe installation where permitted, local implementation, tests, Git operations, AWS infrastructure-as-code, deployment attempts, smoke tests, and evidence capture. It must work autonomously where it has the required local permissions and authenticated sessions. It must not claim that a human-only action is complete or bypass security controls.

**Execution rule:** inspect → plan briefly → execute → test → report blockers → continue with the safest fallback. Do not stop after writing a plan or merely describe commands for the user to run.

## A. Workstation readiness (Windows / PowerShell first)

At workspace start, inspect the operating system and run these checks, recording exact versions and exit codes:

```powershell
git --version
node --version
npm --version
python --version
aws --version
sam --version
```

Target baseline:
- Git installed and usable.
- Node.js 20 LTS or newer supported LTS; npm bundled with Node.
- Python 3.12 preferred (use a supported Python 3.11+ if dependencies require it).
- AWS CLI v2.
- AWS SAM CLI.

If a tool is missing:
1. Check whether Antigravity has permission to install software and whether a package manager is available (`winget`, `choco`, or `scoop`).
2. Prefer official vendor installers and current official documentation. For AWS CLI on Windows, official PowerShell installer guidance is at `https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html`. For SAM, use `https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/install-sam-cli.html`.
3. Do not silently elevate privileges. If administrator approval/UAC is required, stop at that point and ask the user to approve the installer; continue with other work meanwhile.
4. Re-open/reload the terminal after installation and rerun version checks.
5. If install is blocked, document the missing dependency and exact install link/command; continue with code that does not require it.

Do not install unrelated global packages. Prefer project-local dependencies and lockfiles.

## B. Git and GitHub setup

- Check `git status`, repository root, configured name/email, and whether a remote already exists before initializing anything.
- If no Git identity is configured, ask the user for the desired commit name/email; never guess an email.
- Create `.gitignore` before the first commit. It must exclude `.env`, `.env.*` except `.env.example`, credentials, AWS config/credentials, private keys, `node_modules`, virtual environments, build output, caches and local databases.
- Create `.env.example` with placeholders only.
- If GitHub CLI (`gh`) exists and is authenticated, it may create a private repository named `sehatroute` only after confirming that repository creation is intended and checking that no same-named remote already exists. Otherwise prepare the repo and provide the exact GitHub web steps. Do not ask for or store GitHub passwords/tokens in source or prompts.
- Before pushing, inspect staged files and run a secret scan if an available local tool exists. Never push secrets. Use GitHub's normal browser/device authorization flow for authentication.
- Commit coherent milestones. If no remote is configured, do not invent a GitHub URL or claim a push succeeded.

## C. AWS account authentication and safety

- Determine whether AWS CLI is authenticated without printing credentials:

```powershell
aws sts get-caller-identity --profile sehatroute
```

- If the profile is absent, inspect `aws configure list-profiles` and available AWS SSO configuration. Prefer IAM Identity Center / AWS SSO temporary credentials. `aws configure sso` is an interactive, user-authorized step; Antigravity may launch it, but the user must complete organization URL, browser sign-in, MFA, account and role selection.
- Use profile name `sehatroute` and deployment region `ap-south-1` (Mumbai) unless model/service availability or the user's account requires a documented alternative. Note that the Identity Center region can differ from the deployment region.
- After sign-in, run `aws sso login --profile sehatroute` when needed and verify with `aws sts get-caller-identity --profile sehatroute`. Report only account alias/ID if safe and role identity; never reveal access keys, session tokens or secret values.
- Do not use root access keys. Do not create long-lived IAM access keys. Do not request credentials in chat or place credentials in Antigravity prompts, `.env`, Git, frontend variables or logs.
- If SSO is not configured, explain that a human account administrator must establish an appropriately scoped role/permission set. Antigravity can prepare infrastructure and list required permissions but must not weaken policies or create broad administrator access as a shortcut.
- Before any deployment or resource creation, summarize expected resources, region, stack name, permissions and possible costs. Require explicit human approval for billable cloud creation, IAM/security changes, DNS/domain changes, deletion, or destructive updates. Use change sets and least privilege.

## D. Amazon Bedrock readiness

- Check the Bedrock console/model catalog in the chosen region and current AWS documentation for available models and inference profiles.
- Candidate: Amazon Nova Lite using `apac.amazon.nova-lite-v1:0`, only if the account, region and role can invoke it. Keep `BEDROCK_MODEL_ID` configurable.
- Distinguish catalog visibility from invoke permission. Validate permissions and a minimal server-side invocation only after AWS authentication and explicit deployment/test approval.
- If unavailable, try another model/inference profile shown as available and suitable in the account, or leave `BEDROCK_ENABLED=false`. The deterministic search and explanation fallback must remain fully functional.
- Never send patient-identifying data to Bedrock. For the hackathon, use only synthetic records and minimize prompts. Bedrock explains already-ranked structured results and translates non-clinical UI/help text; it does not determine availability, diagnose, prescribe or triage emergencies.

## E. Antigravity workspace setup

- Ensure the extracted PRD folder is inside the opened project workspace as `docs/` (or copy all ten Markdown docs into the project's `docs/`).
- Read all documents, including this playbook, before coding. Treat `01_PRODUCT_REQUIREMENTS.md` as product source of truth; where documents conflict, report the conflict and follow the safer requirement.
- Use the full `07_ANTIGRAVITY_MASTER_PROMPT.md` as the agent's top-level task. Do not create a second competing architecture.
- Create and maintain `IMPLEMENTATION_STATUS.md` with: completed items, pending items, tests, environment prerequisites, AWS resources, human approvals needed, blockers and next action.
- Work in small vertical slices and keep the app runnable after each slice.

## F. Build, test and verify locally

- Implement the architecture and P0 scope in docs 01–05.
- Use deterministic local demo mode first. Seed clearly fictional facilities and synthetic availability. Show a persistent “Simulated demo data” banner.
- Add automated tests for confidence scoring, stale/unknown/unavailable states, ranking, provider ownership, role access, validation and Bedrock-disabled fallback.
- Add a health endpoint and a repeatable idempotent seed script.
- Run frontend lint/typecheck/build and backend tests. Fix failures rather than merely listing them. Record exact commands and outcomes.
- Add a README with Windows PowerShell commands for setup, local run, test, build and deployment.
- Do not mark P0 complete until patient search, provider update and admin overview work end-to-end against local seeded data.

## G. Infrastructure as code and deployment

- Use AWS SAM for API Gateway HTTP API, Lambda/FastAPI/Mangum, DynamoDB on-demand tables, Cognito User Pool/app client/groups, IAM least-privilege policies, environment variables and CloudWatch logs. Add a private S3 bucket only if the implemented feature needs it.
- Keep infrastructure definitions in `infra/`. Parameterize stage, region, Bedrock model ID, Bedrock enabled flag, allowed frontend origin and resource prefix. Add budget/cost notes; do not create a budget without human approval if it has billing implications.
- Use a unique stack name such as `sehatroute-dev` or `sehatroute-hackathon`; inspect for existing stacks first.
- Build and validate templates locally before deployment. Use `sam build`; then `sam deploy --guided --profile sehatroute --region ap-south-1` or a documented non-interactive config once parameters are confirmed.
- Review the proposed CloudFormation change set and IAM capabilities before approval. Never automatically approve destructive changes, public buckets, broad IAM policies, or unexpected resource replacement.
- Deploy backend first; capture API URL from actual stack outputs. Seed only after tables exist. Test `/health`, search, provider update and authorization.
- Configure Cognito SPA app client without a client secret, groups `patient`, `provider`, `admin`, JWT validation and role checks. Create synthetic demo users only through a secure, non-logged process. Do not put passwords in source, terminal transcripts, docs or final reports.
- Deploy frontend through Amplify Hosting connected to GitHub when supported. Build command `npm ci && npm run build`; output `dist`. Configure only public frontend values such as `VITE_API_BASE_URL`, `VITE_AWS_REGION`, `VITE_COGNITO_USER_POOL_ID`, `VITE_COGNITO_CLIENT_ID` and optional Hosted UI domain. Never put AWS keys, Bedrock credentials or secrets in `VITE_` variables.
- Restrict CORS to localhost development and the actual Amplify domain. Configure SPA rewrite if needed. Verify deployed app in a fresh/incognito session.

## H. Human-only gates Antigravity must surface clearly

Antigravity can prepare and execute many tasks, but it cannot legitimately complete these without the user's own action or approval:
- Accepting OS administrator/UAC prompts or installing software requiring elevation.
- Signing in to Google Antigravity, GitHub, AWS or an organization SSO portal; completing MFA/CAPTCHA/device authorization.
- Providing organization-specific SSO start URL and selecting an authorized AWS account/role.
- Granting GitHub repository access to Amplify or authorizing an OAuth application.
- Approving AWS billing-impacting deployments, IAM/security changes, CloudFormation change sets and destructive actions.
- Selecting/confirming a Bedrock model where account-specific access or terms/quotas require console action.
- Entering custom domain/DNS ownership details or approving domain changes.

When a gate is reached, stop only that gated action, state exactly what screen/action is needed, wait for the user, and resume after confirmation. Never ask the user to paste secrets or MFA codes into chat. Use secure browser sign-in flows.

## I. Final acceptance and handoff

Do not claim success unless verified. Provide:
- Local URLs and local run/test commands.
- Git commit hash and remote/push status (if applicable).
- AWS account/role identity (no credentials), region, stack name and actual deployed resources.
- API and frontend URLs copied from deployment outputs.
- Bedrock model/profile actually invoked or clear fallback state.
- Test command/results and smoke-test evidence.
- Cost/safety notes, simulated-data disclosure and known limitations.
- Exact human actions still outstanding.
- A 3-minute demo walkthrough and cleanup instructions.

If cloud setup is blocked, preserve and demonstrate the complete local prototype; do not fabricate cloud URLs, live data, permissions or deployment status.
