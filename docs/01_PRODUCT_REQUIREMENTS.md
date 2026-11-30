# 01 — Product Requirements Document (PRD)
## SehatRoute: Healthcare access, before the journey

**Version:** 1.0 | **Status:** MVP build specification | **Target:** 48-hour solo hackathon build .

## 1. Product summary
SehatRoute is an AI-assisted healthcare service discovery and journey coordination platform. It helps a patient check service availability signals before travelling, understand how reliable and recent those signals are, compare alternatives and organize next steps.

The MVP demonstrates the workflow using clearly labelled simulated facility and availability data across India. It is a prototype, not a production healthcare directory.

## 2. Problem
People in rural and underserved areas may travel significant distances only to discover that a doctor is absent, a diagnostic service is unavailable or a medicine is out of stock. Information is fragmented, stale or unconfirmed, causing wasted time, travel cost and delayed care.

## 3. Product goals
1. Reduce avoidable journeys by showing availability evidence and freshness.
2. Make uncertainty visible instead of presenting availability as a guarantee.
3. Help patients compare alternatives using service fit, confidence and distance.
4. Let providers update service availability through a simple workflow.
5. Give administrators a view of data quality and unmet service demand.
6. Demonstrate a real AWS-hosted application with a bounded Bedrock use case.

## 4. Non-goals
- Clinical diagnosis, triage, treatment recommendations or prescriptions.
- Real hospital integration, real inventory synchronization or real-time claims.
- Payment, insurance claims, telemedicine video calls or ambulance dispatch.
- Production-grade medical record storage.
- Claiming nationwide verified coverage.
- Storing real patient health information in the hackathon demo.

## 5. Target users and roles
### Patient
- Search by service, diagnostic test, medicine or specialist.
- Filter by state/city and optional distance.
- Compare availability confidence, update time, source and confirmation.
- View ranked alternatives and a journey checklist.
- Create a demo referral handoff and view its status.
- Change interface language.

### Healthcare provider
- Sign in to a provider workspace.
- View assigned demo facility.
- Update service status: Available, Limited, Unavailable, Unknown.
- Enter quantity band where relevant, note, valid-until time and confirmation source.
- Review recent updates.
- Updates must be attributed to the provider identity and timestamped.

### Administrator
- View facility, service and availability summary.
- Review stale/unconfirmed records.
- View aggregated searches with no suitable result (service-gap signals).
- View simulated demand by service and region.
- Manage demo facility/service records and mark records as reviewed.
- No patient-identifiable data in analytics.

## 6. MVP user journeys
### Patient journey
1. Open landing page and choose language.
2. Enter a service (e.g. CBC blood test, ultrasound, cardiologist, paracetamol).
3. Select a state/city or use a seeded demo location.
4. View result cards sorted by suitability.
5. Each card shows confidence score, status label, last update, source, distance estimate and confirmation state.
6. Open a facility detail view.
7. Compare alternatives.
8. Create a journey plan with pre-travel checklist: call facility, reconfirm service, confirm timing and carry referral/documents.
9. Optionally create a referral relay record with synthetic details.

### Provider journey
1. Sign in using a provider demo account.
2. Select assigned facility.
3. Select service.
4. Submit status, optional stock band, note and validity period.
5. See confirmation that the record was saved and its updated timestamp.
6. Patient search reflects the new report and recalculates confidence.

### Admin journey
1. Sign in as administrator.
2. View KPI cards: facilities, services, fresh reports, stale reports, unverified reports.
3. View service-gap chart/table using aggregate search events.
4. Filter by state and service category.
5. Review stale records and flag data-quality issues.

## 7. Functional requirements
| ID | Requirement | Priority |
|---|---|---|
| FR-01 | Search services by keyword/category | P0 |
| FR-02 | Filter results by state/city | P0 |
| FR-03 | Show facility service status and evidence metadata | P0 |
| FR-04 | Calculate confidence score deterministically | P0 |
| FR-05 | Rank alternatives by fit, confidence and distance | P0 |
| FR-06 | Provider can create/update availability reports | P0 |
| FR-07 | Patient can create a journey checklist/plan | P0 |
| FR-08 | Admin dashboard shows data-quality and gap analytics | P0 |
| FR-09 | Cognito login and role-based access | P0 |
| FR-10 | Bedrock explains results without creating facts | P0 |
| FR-11 | English/Hindi UI toggle and translation dictionary | P0 |
| FR-12 | Referral Relay with synthetic metadata and sample attachment | P1 |
| FR-13 | Additional Indian language packs | P1 |
| FR-14 | Map view and route visualization | P1 |
| FR-15 | Offline saved plans/PWA caching | P2 |

## 8. Quality and non-functional requirements
- Responsive from 360px mobile width to desktop.
- Search response target under 2 seconds for seeded dataset, excluding AI explanation.
- AI explanation must have a graceful non-AI fallback.
- All API endpoints validate inputs and return structured errors.
- Enforce authorization on the backend; hiding a button is not authorization.
- Do not log passwords, tokens, personal health details or uploaded document contents.
- Use synthetic data only.
- Use accessible contrast, keyboard navigation and clear status labels.
- Every availability result shows `lastUpdatedAt` and `sourceType`.

## 9. Availability status language
- **Provider confirmed:** provider account submitted a current confirmation.
- **Recently reported:** a report exists but is not provider-confirmed.
- **Unverified:** source or recency is insufficient.
- **Unavailable:** most recent report says unavailable.
- **Unknown:** no usable report exists.
Never say “guaranteed available”. Use “reported available” with its evidence and timestamp.

## 10. Success criteria / acceptance tests
1. Patient can search “ultrasound” in a selected city and see seeded results.
2. Result cards show confidence, status, last-updated time and source.
3. A stale record receives a lower score than an otherwise identical fresh record.
4. A provider update changes the record and affects subsequent patient search results.
5. A provider cannot edit another provider's facility.
6. A patient cannot access admin endpoints.
7. Admin sees aggregate search gaps and stale reports.
8. Bedrock explanation references only supplied result fields; if Bedrock fails, deterministic explanation appears.
9. UI language switch changes all key navigation and workflow labels.
10. Production deployment URL loads over HTTPS and backend health endpoint responds.
11. Demo clearly labels all seeded data as simulated.
12. No secret is committed to Git or delivered to the browser.

## 11. Demo narrative
A patient needs an ultrasound and does not want to travel blindly. SehatRoute compares three simulated facilities. One has a recent provider-confirmed report, one has an older unconfirmed report and one reports no availability. The platform explains why the first option ranks higher, suggests a backup, and creates a pre-travel checklist. A provider then updates a service report; the patient search changes. The administrator sees an aggregate unmet-demand signal.
