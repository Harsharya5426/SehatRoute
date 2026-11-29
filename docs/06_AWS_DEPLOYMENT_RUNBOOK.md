# 06 — AWS Deployment Runbook

## 0. Before deploying
- Confirm AWS account access and billing alerts.
- Choose one region for most resources: `ap-south-1` (Mumbai).
- Check service availability and quotas in the account.
- Check Bedrock model access/inference profile before building around it.
- Use a dedicated hackathon stack/resource prefix: `sehatroute-dev`.
- Do not use root credentials for CLI development. Use an IAM Identity Center profile or least-privilege IAM role.
- Never paste AWS secret keys into Antigravity prompts or commit them.

## 1. Suggested deployment method
Use AWS SAM for backend resources:
- API Gateway HTTP API
- Lambda function
- DynamoDB tables
- Cognito User Pool (or create separately via console if time is tight)
- S3 private bucket
- IAM role/policies
Use Amplify Hosting for frontend from GitHub.

## 2. Bedrock readiness check
In AWS Console:
1. Select Mumbai (`ap-south-1`).
2. Open Amazon Bedrock → Model access / inference.
3. Check whether the chosen Amazon Nova Lite model or APAC inference profile is available to this account.
4. If unavailable, select a model/profile shown as available in the console and set `BEDROCK_MODEL_ID`.
5. Test one minimal request from Lambda role before the demo.
Do not assume model access merely because a model appears in public documentation.

Candidate configuration: Amazon Nova Lite via an APAC inference profile where supported. Model ID must remain configurable. Refer to AWS's current model/region compatibility table.

## 3. Backend deployment sequence
1. Create Python backend and unit tests locally.
2. Add `requirements.txt` with FastAPI, Mangum, boto3 and Pydantic.
3. Configure Lambda handler using Mangum.
4. Create SAM template with:
   - Lambda execution role
   - API Gateway HTTP API
   - DynamoDB tables with on-demand billing
   - Environment variables: table names, `BEDROCK_MODEL_ID`, `BEDROCK_ENABLED`
   - Bedrock invoke permission scoped to the selected model/profile where possible
   - S3 private bucket only if referral upload is implemented
5. Run local tests.
6. Run `sam build`.
7. Run `sam deploy --guided`.
8. Record API base URL and stack outputs.
9. Test `GET /health`, search and provider update endpoints.

## 4. Cognito
1. Create a User Pool in the selected region.
2. Create app client suitable for SPA (no client secret).
3. Configure authorization code + PKCE if using Hosted UI.
4. Create groups `patient`, `provider`, `admin`.
5. Create synthetic demo users and assign them to groups.
6. Add JWT issuer/client ID configuration to backend.
7. Verify role claims in backend and test forbidden access.
8. Do not embed an admin password in frontend source.

If Cognito configuration consumes too much time, prioritize deploying a fully functioning backend and use Cognito before final public demo. Never leave an unrestricted admin endpoint in the deployed environment.

## 5. Frontend deployment
1. Push frontend to a private or public GitHub repository as appropriate.
2. Open Amplify Hosting and connect the repository/branch.
3. Configure build command `npm ci && npm run build` and output directory `dist`.
4. Set frontend environment variables:
   - `VITE_API_BASE_URL`
   - `VITE_COGNITO_USER_POOL_ID`
   - `VITE_COGNITO_CLIENT_ID`
   - `VITE_AWS_REGION`
   - `VITE_COGNITO_DOMAIN` (if Hosted UI)
5. Never place secrets or Bedrock credentials in `VITE_` variables.
6. Deploy and verify HTTPS URL.
7. Configure SPA rewrite to `/index.html` if deep links return 404.

## 6. CORS
Allow only the deployed Amplify domain and localhost during development. Allow required methods and `Authorization`, `Content-Type` headers. Do not use wildcard origins with credentials.

## 7. Demo seed
- Seed fictional facilities and synthetic service reports.
- Set `isDemoData=true` on every generated record.
- Seed only after table creation.
- Provide a repeatable script and avoid duplicate seed records.

## 8. Verification checklist
- [ ] Frontend HTTPS URL works in incognito browser.
- [ ] `/health` returns 200.
- [ ] Search returns seeded facilities.
- [ ] Confidence values are stable and testable.
- [ ] Provider can create an update.
- [ ] Patient cannot call provider/admin endpoints.
- [ ] Admin can see aggregate metrics.
- [ ] Bedrock explanation works or fallback is clearly demonstrated.
- [ ] CORS works from Amplify domain.
- [ ] No AWS secrets in Git history or browser bundle.
- [ ] CloudWatch logs show no unhandled errors.
- [ ] Demo data disclosure is visible.
- [ ] Cost/billing dashboard and resources checked after demo.

## 9. Cost and cleanup
Use on-demand DynamoDB, small Lambda memory/timeouts, low Bedrock token limits and no always-on compute. Set a budget alert. After the hackathon, delete unused test stacks, buckets and resources only after saving the submission evidence. Review data retention and costs before leaving anything deployed.


## 10. CLI setup and authentication (Windows PowerShell)

Antigravity should inspect first and install missing tools only with permitted local privileges. Check:

```powershell
git --version
node --version
npm --version
python --version
aws --version
sam --version
```

Use official AWS CLI v2 and SAM CLI installation documentation. Do not silently elevate privileges. Prefer AWS IAM Identity Center temporary credentials; configure an `sehatroute` profile using `aws configure sso`, complete browser sign-in/MFA as the account owner, then:

```powershell
aws sso login --profile sehatroute
aws sts get-caller-identity --profile sehatroute
```

Do not use root access keys or long-lived credentials. Never paste secrets into Antigravity, source code, `.env` files committed to Git, or frontend variables. If SSO is not configured, an account administrator must establish an appropriately scoped role/permission set.

## 11. Deployment approval gate

Before deployment, Antigravity must inspect existing resources and summarize the expected resource list, region, IAM changes, possible cost and CloudFormation change set. Require explicit user approval for billable resource creation, IAM/security changes, destructive updates, public exposure, DNS changes and any unexpected replacement. Do not automatically approve broad IAM permissions or destructive changes.

## 12. Bedrock verification and fallback

A model appearing in the catalog does not prove invoke permission. Check the account's model/inference-profile availability and test a minimal server-side invocation only after authentication and approval. Keep `BEDROCK_MODEL_ID` configurable and `BEDROCK_ENABLED` switchable. If Nova Lite/APAC profile cannot be invoked in the account/region, use another permitted model or leave Bedrock disabled; deterministic ranked search and explanation fallback must continue to work.
