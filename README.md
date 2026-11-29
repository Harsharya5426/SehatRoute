# SehatRoute — Healthcare Access, Before the Journey

> **Hackathon MVP**: AI-assisted healthcare availability discovery and journey coordination platform.
> **Core Principle**: Reduce avoidable patient travel by verifying availability freshness, source trust, and confirmation before departure.
> **Integrity Disclosure**: All facilities, contact numbers, and reports in this demonstration are **SIMULATED DEMO DATA**.

---

## 1. Architecture Summary

SehatRoute is built on an AWS Serverless architecture designed for rapid scaling, minimal idle costs, and strict separation between deterministic business logic and generative AI explanation:

```text
Browser (React + Vite + TypeScript + Tailwind CSS)
  │
  ├── Local Development (Vite @ localhost:5173) / AWS Amplify Hosting (HTTPS)
  │
  ▼
API Gateway HTTP API (CORS-enabled /api/v1)
  │
  ▼
FastAPI Lambda Runtime (Mangum)
  ├── Auth & Roles (Cognito JWT + Demo Header Emulation)
  ├── Pure Confidence Engine (Deterministic 4-Factor Weighted Algorithm)
  ├── Ranking Service (Confidence + Service Match + Distance Scoring)
  ├── Provider Workspace Service (Assigned Facility Report Moderation)
  ├── Journey Planner & Referral Relay Service
  ├── Admin Analytics Engine (Search Gaps & Moderation)
  │
  ├──► DynamoDB On-Demand Tables:
  │      FacilitiesTable
  │      ServicesTable
  │      AvailabilityReportsTable
  │      JourneyPlansTable
  │      ReferralRelaysTable
  │      SearchEventsTable
  │
  └──► Amazon Bedrock Runtime (Nova Lite `apac.amazon.nova-lite-v1:0` with deterministic fallback)
```

---

## 2. Confidence Scoring Formula

The confidence score is an **evidence-quality indicator**, not a medical recommendation:
$$\text{Score} = \text{round}(0.35 \times \text{Freshness} + 0.30 \times \text{SourceTrust} + 0.25 \times \text{Confirmation} + 0.10 \times \text{Completeness})$$

- **Freshness**: $0\text{--}6\text{h} \to 100$; $>6\text{--}24\text{h} \to 85$; $>24\text{--}72\text{h} \to 60$; $>72\text{h}\text{--}7\text{d} \to 30$; $>7\text{d} \to 10$.
- **Source Trust**: Provider update ($100$); Facility staff ($85$); Partner feed ($80$); Seeded ($65$); User ($35$).
- **Confirmation**: Explicit Provider Confirmation ($100$); Facility Reported ($65$); User ($35$); Unknown ($0$).
- **Status Overrides**:
  - `UNAVAILABLE`: Always labeled unavailable regardless of score.
  - `UNKNOWN`: Score $0$.
  - Expired `validUntil`: Marked stale and capped at $\le 20$.
  - Conflicting reports: Capped at $\le 40$ until reviewed.

---

## 3. Quickstart: Local Run Commands (Windows PowerShell)

### Prerequisites
- Node.js 20+ / npm 10+
- Python 3.11+ (Python 3.14 verified)

### 1. Start the Backend API Server
```powershell
# Open terminal 1:
cd e:\SehatRoute.project\backend
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --reload --port 8000
```
- API Base URL: `http://localhost:8000`
- Interactive Swagger Docs: `http://localhost:8000/docs`
- Health Check: `http://localhost:8000/health`

### 2. Start the Frontend Client
```powershell
# Open terminal 2:
cd e:\SehatRoute.project\frontend
npm install
npm run dev
```
- Frontend Web App: `http://localhost:5173`

---

## 4. Automated Tests

Run backend unit and integration test suite:
```powershell
cd e:\SehatRoute.project\backend
python -m pytest -v
```

**Results (15/15 passed):**
- `test_health_endpoint` (HTTP 200 health check)
- `test_list_services` (Catalog validation)
- `test_search_ultrasound_lucknow` (Ranked multi-facility comparison)
- `test_explain_search_results` (Bedrock / Deterministic explanation fallback)
- `test_provider_flow_and_patient_search_reflection` (Provider updates immediately reflect in patient search)
- `test_role_authorization_admin` (Admin role gate, 403 on patient access)
- `test_journey_planner_flow` (Checklist creation and retrieval)
- `test_fresh_provider_confirmed_high_score` (100 score verification)
- `test_freshness_decay_over_time` (Freshness score decay step-curve)
- `test_expired_report_capped_at_20` (Stale report score capping)
- `test_conflicting_report_capped_at_40` (Conflicting report capping)
- `test_unknown_or_missing_report_scores_zero` (Zero score on unknown report)
- `test_haversine_distance` (Great circle distance calculation)
- `test_distance_scoring_interpolation` (Distance penalty decay)
- `test_rank_score_weighting` (55% confidence, 25% match, 20% distance)

Frontend production build check:
```powershell
cd e:\SehatRoute.project\frontend
npm run build
```
- Built with TypeScript & Vite into `dist/` with zero errors.

---

## 5. AWS Cloud Deployment Runbook

### Deploying Backend with AWS SAM
```powershell
# 1. Authenticate with AWS (IAM Identity Center or Profile)
aws sso login --profile sehatroute

# 2. Build SAM Application
cd e:\SehatRoute.project\infra
sam build --template template.yaml

# 3. Guided Deployment
sam deploy --guided --profile sehatroute --region ap-south-1
```

### Deploying Frontend with AWS Amplify
1. Push repository to private GitHub repo: `git remote add origin <repo_url> && git push -u origin main`.
2. Connect repository in AWS Amplify Console.
3. Set build configuration:
   - Base directory: `frontend`
   - Build command: `npm ci && npm run build`
   - Output directory: `frontend/dist`
4. Set Environment Variables in Amplify:
   - `VITE_API_BASE_URL`: `<SAM_HttpApi_Url>/api/v1`
   - `VITE_AWS_REGION`: `ap-south-1`
   - `VITE_COGNITO_USER_POOL_ID`: `<UserPoolId>`
   - `VITE_COGNITO_CLIENT_ID`: `<UserPoolClientId>`

---

## 6. Human Approval Gates
In accordance with the Security Playbook, the following actions require explicit user/account owner authorization:
1. **AWS CLI / SAM CLI elevation**: Accepting administrator UAC prompts for global tools.
2. **AWS SSO Sign-In**: MFA / browser login at corporate or personal AWS portal.
3. **Billable Cloud Creation**: Approving CloudFormation changeset during `sam deploy`.
4. **Bedrock Model Access**: Agreeing to model terms for Amazon Nova Lite in AWS Console.

---

## 7. 3-Minute Hackathon Demo Walkthrough Script

1. **Patient Discovery (1 min)**:
   - Open `http://localhost:5173`.
   - Point out the persistent "Simulated Demo Data" banner.
   - Search for **"Ultrasound"** in **"Lucknow, Uttar Pradesh"**.
   - Show how **Awadh District Hub** ranks #1 ($95/100$) because it has a fresh provider-confirmed report.
   - Hover over the Confidence Score badge to demonstrate the 4-factor breakdown (Freshness, Source Trust, Confirmation, Completeness).
   - Point to the **Bedrock Explanation Card**, highlighting how Nova Lite summarizes evidence transparently with a call-to-confirm disclaimer.
2. **Provider Update Reflection (1 min)**:
   - Switch role to **"Provider"** in the top navigation.
   - The assigned facility "Awadh District Diagnostic Hub" opens.
   - Click **"Update Service Availability"** on Ultrasound.
   - Change status to **"LIMITED"** and note *"Only 2 emergency scan slots open today."*
   - Submit the update.
   - Switch back to **"Patient"** and run the search again: the card updates immediately to reflect LIMITED status and recomputed score!
3. **Pre-Travel Checklist & Admin Analytics (1 min)**:
   - Click **"Plan Journey"** on the facility card.
   - Check off *"Call facility to confirm"* and add personal notes.
   - Switch to **"Admin"** role: show the KPI counters and the **Unmet Demand (Search Gaps)** signals tracking queries with zero availability.
   - Toggle language to **हिन्दी** to demonstrate bilingual readiness.
