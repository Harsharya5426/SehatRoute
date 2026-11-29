# SehatRoute — Healthcare Access, Before the Journey (MERN Stack)

> **Complete MERN Implementation**: AI-assisted healthcare availability discovery and journey coordination platform.
> **Stack**: **M**ongoDB (Mongoose) + **E**xpress.js + **R**eact 18 + **N**ode.js (TypeScript).
> **Demo Integrity Disclosure**: All healthcare facility records, doctor attendance rosters, and reports in this project are **SIMULATED DEMO DATA**.

---

## 1. MERN Architecture Overview

```text
Browser Client: React 18 + Vite + TypeScript + Tailwind CSS
  │
  ├── Port: http://localhost:5173
  ├── Bilingual UI (English & हिन्दी)
  ├── 3 Interactive Role Workspaces (Patient, Healthcare Provider, Administrator)
  │
  ▼ HTTP REST API (CORS enabled)
Backend Server: Node.js + Express.js (TypeScript / ES Modules)
  │
  ├── Port: http://localhost:8000
  ├── Route Modules:
  │     /health                       (Health check & MongoDB status)
  │     /api/v1/services              (Healthcare catalog: diagnostics, OPD, medicines)
  │     /api/v1/search                (Deterministic scoring & alternative ranking)
  │     /api/v1/search/explain        (AWS Bedrock / Nova Lite structured explanation)
  │     /api/v1/provider/facility     (Assigned provider workspace & service roster)
  │     /api/v1/provider/reports      (Availability updates with live search sync)
  │     /api/v1/journeys              (Pre-travel patient checklists)
  │     /api/v1/referrals             (Synthetic referral relays)
  │     /api/v1/admin/overview        (Data quality KPIs, stale moderation & search gaps)
  │
  ├── Services:
  │     confidence.ts                 (Pure 4-factor deterministic scoring algorithm)
  │     ranking.ts                    (Haversine distance & rank formula)
  │     bedrock.ts                    (AWS Bedrock Nova Lite with transparent fallback)
  │
  ▼
Database: MongoDB (Mongoose ODM)
  │
  ├── Connection: mongodb://127.0.0.1:27017/sehatroute
  └── Collections:
        facilities                    (14 simulated facilities across 6 Indian states)
        services                      (12 diagnostic, specialist & medicine services)
        availabilityreports           (Historical & live reports with intentional edge cases)
        journeyplans                  (Patient pre-travel checklists)
        referralrelays                (Synthetic facility handoffs)
        searchevents                  (Unmet demand analytics)
```

---

## 2. Confidence Scoring & Ranking Algorithm

The confidence score is an **evidence-quality indicator**, not clinical advice:
$$\text{Score} = \text{round}(0.35 \times \text{Freshness} + 0.30 \times \text{SourceTrust} + 0.25 \times \text{Confirmation} + 0.10 \times \text{Completeness})$$

### Factors & Weights
- **Freshness (35%)**: $0\text{--}6\text{h} \to 100$; $>6\text{--}24\text{h} \to 85$; $>24\text{--}72\text{h} \to 60$; $>72\text{h}\text{--}7\text{d} \to 30$; $>7\text{d} \to 10$.
- **Source Trust (30%)**: Provider update ($100$); Facility staff ($85$); Partner feed ($80$); Seeded ($65$); User report ($35$).
- **Confirmation (25%)**: Provider Confirmed ($100$); Facility Reported ($65$); User Submitted ($35$); Unknown ($0$).
- **Completeness (10%)**: All 4 attributes present ($100$); 3 fields ($70$); 2 fields ($40$); $\le 1$ ($10$).

### Mandatory Overrides & Caps
- **UNAVAILABLE**: Preserves unavailable status regardless of score.
- **UNKNOWN**: Score is $0$ with UNKNOWN band.
- **Expired Window**: Marked stale and capped at $\le 20$.
- **Conflicting Reports**: Capped at $\le 40$ until reviewed.

### Alternative Ranking Formula
$$\text{RankScore} = 0.55 \times \text{ConfidenceScore} + 0.25 \times \text{ServiceMatch} + 0.20 \times \text{DistanceScore}$$

---

## 3. Quickstart: Run Commands (Windows PowerShell)

### Prerequisites
- Node.js 20+ & npm 10+
- MongoDB running on `mongodb://127.0.0.1:27017` (already running on this workstation)

### Step 1: Start Backend (Express + MongoDB)
```powershell
cd e:\SehatRoute.project\backend
npm install
npm run dev
```
- API Endpoint: `http://localhost:8000`
- Health Check: `http://localhost:8000/health`
*(The backend automatically seeds MongoDB on first start)*

### Step 2: Start Frontend (React + Vite)
```powershell
cd e:\SehatRoute.project\frontend
npm install
npm run dev
```
- Web Application: `http://localhost:5173`

---

## 4. Automated Tests

Run backend unit and integration test suite with Vitest:
```powershell
cd e:\SehatRoute.project\backend
npm run test
```

**Results (15/15 passed across 3 test suites):**
- `ranking.test.ts` (3 tests passed)
  - Haversine great-circle distance calculation
  - Linear distance decay interpolation
  - Rank score formula weighting
- `confidence.test.ts` (5 tests passed)
  - 100/100 score for fresh provider-confirmed report
  - Step-curve freshness decay over time
  - Stale validUntil expiration cap at $\le 20$
  - Conflicting reports cap at $\le 40$
  - Missing or unknown report scores 0
- `api.test.ts` (7 tests passed against MongoDB)
  - `GET /health` returns HTTP 200 and simulated dataMode
  - `GET /api/v1/services` returns full catalog
  - `GET /api/v1/search` returns ranked ultrasound facilities in Lucknow
  - `POST /api/v1/search/explain` generates structured explanation
  - `POST /api/v1/provider/reports` saves update, and patient search reflects change immediately
  - Role authorization: patient gets 403 on admin routes; admin gets 200
  - `POST /api/v1/journeys` creates pre-travel checklist

Verify frontend production build:
```powershell
cd e:\SehatRoute.project\frontend
npm run build
```
- Output: Vite bundle compiled cleanly into `dist/` with zero TypeScript errors.

---

## 5. 3-Minute Hackathon Demo Script

1. **Patient Discovery (1 min)**:
   - Open `http://localhost:5173`.
   - Point out the persistent amber **"Demo Mode — Simulated Data"** disclosure.
   - Search for **"Ultrasound"** in **"Lucknow, Uttar Pradesh"**.
   - Show how **Awadh District Diagnostic Hub** ranks #1 ($95/100$) because it has a recent provider-confirmed report.
   - Hover over the **Confidence Score** badge to show the evidence breakdown (Freshness, Source Trust, Confirmation, Completeness).
   - Point to the **Bedrock Explanation Card** explaining why the options are ranked in this order with a call-to-confirm disclaimer.
2. **Provider Update Reflection (1 min)**:
   - Switch role to **"Provider"** in the top navigation.
   - Click **"Update Service Availability"** on Ultrasound.
   - Change status to **"LIMITED"** and note *"Only 2 emergency scan slots open today."*
   - Submit the update.
   - Switch back to **"Patient"** and re-run search: the card updates immediately to reflect LIMITED status and the recomputed score.
3. **Pre-Travel Checklist & Admin Analytics (1 min)**:
   - Click **"Plan Journey"** to view and customize the pre-travel verification checklist.
   - Switch to **"Admin"** role to show the data quality KPIs and the **Unmet Demand (Search Gaps)** signal tracking queries where no facilities were available.
   - Toggle language to **हिन्दी** to demonstrate bilingual readiness.
