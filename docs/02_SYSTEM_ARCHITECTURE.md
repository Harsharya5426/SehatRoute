# 02 — System Architecture

## 1. Architecture principles
- Serverless-first to minimize infrastructure work.
- Keep Bedrock calls server-side.
- Keep the confidence calculation deterministic and testable.
- Treat Bedrock as an explanation/localization layer, not the source of availability truth.
- Make a local seeded demo possible if AWS setup or model access is delayed.

## 2. Component architecture
```text
Browser (React + Vite + TypeScript)
  |-- Amplify Hosting (HTTPS, build from Git)
  |-- Cognito Hosted UI / SDK authentication
  |
  +--> API Gateway HTTP API
          |
          +--> FastAPI Lambda (Mangum)
                 |-- Auth/role dependency (verify Cognito JWT)
                 |-- Search & ranking service
                 |-- Confidence scoring service
                 |-- Provider availability service
                 |-- Journey/referral service
                 |-- Admin analytics service
                 |-- Bedrock explanation service
                 |
                 +--> DynamoDB tables
                 |      Facilities
                 |      Services
                 |      AvailabilityReports
                 |      SearchEvents
                 |      JourneyPlans
                 |      ReferralRelays
                 |
                 +--> Amazon Bedrock Runtime
                 +--> S3 (demo referral files only)
                 +--> CloudWatch Logs/Metrics
```

## 3. AWS service mapping
| AWS service | Use |
|---|---|
| Amplify Hosting | Host React SPA, HTTPS and Git-based deployment |
| Cognito User Pool | User authentication and role/group claims |
| API Gateway HTTP API | HTTPS API entry point |
| Lambda | FastAPI application runtime |
| DynamoDB | Facilities, services, reports, plans and aggregate events |
| Bedrock Runtime | Explain ranked results and translate short content |
| S3 | Store synthetic demo referral attachments |
| CloudWatch | Logs, errors and basic monitoring |
| IAM | Least-privilege service permissions |
| Location Service (optional) | Geocoding/maps if time and account setup permit |

## 4. Backend module boundaries
- `auth.py`: JWT validation and role checks.
- `routes/search.py`: search endpoints.
- `routes/provider.py`: provider updates.
- `routes/admin.py`: aggregate analytics and moderation.
- `routes/journeys.py`: journey plan and referral relay.
- `services/confidence.py`: pure confidence calculation.
- `services/ranking.py`: deterministic alternative ranking.
- `services/bedrock.py`: constrained explanation and translation.
- `repositories/dynamodb.py`: data access.
- `seed/`: synthetic facilities, services and reports.

## 5. Search flow
1. Frontend sends query, location and filters.
2. API normalizes the query and maps it to service IDs/categories.
3. API fetches matching service/facility/report records.
4. Confidence service calculates score and label.
5. Ranking service sorts suitable alternatives.
6. API optionally asks Bedrock for a concise explanation using only the ranked result payload.
7. API returns evidence fields, ranked results and explanation.
8. Frontend shows “Simulated demo data” banner.

## 6. Data flow for provider updates
1. Provider signs in with Cognito.
2. API verifies JWT and `provider` role.
3. API verifies the provider is assigned to the facility.
4. API validates status, note and `validUntil`.
5. API writes a new immutable availability report (do not overwrite historical evidence).
6. API updates a latest-report pointer or query index.
7. Search recomputes score from latest valid report.

## 7. Deployment topology
- Frontend: Amplify Hosting, Git-connected.
- Backend: API Gateway + Lambda, deployed via AWS SAM or Serverless Framework. Prefer AWS SAM for one-command repeatability.
- Database: DynamoDB on-demand billing.
- Auth: Cognito User Pool.
- Files: private S3 bucket with short-lived presigned URLs if attachment upload is implemented.
- Region: `ap-south-1` initially; confirm every required service and Bedrock model access in the account.

## 8. Failure handling
- Bedrock unavailable: return deterministic explanation; search must still work.
- No report: show Unknown/Unverified, not Available.
- DynamoDB unavailable: show friendly retry state; do not fabricate results.
- Cognito misconfigured: keep a local demo-only auth switch disabled in deployed production build; do not silently bypass auth.
- Location unavailable: allow manual state/city selection and show distance as approximate/unknown.

## 9. Security
- No AWS access keys in frontend.
- Lambda execution role grants only required DynamoDB table actions, Bedrock invoke permission and S3 object access.
- Cognito groups/claims: `patient`, `provider`, `admin`.
- Backend verifies JWT issuer, audience/client ID, expiry and group claim.
- Provider writes are restricted to assigned facility IDs.
- Admin endpoints require `admin`.
- S3 bucket private; block public access.
- Never store real medical records in this hackathon prototype.
