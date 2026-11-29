# 05 — Data Model and API Contract

## 1. DynamoDB design
For speed, use a small number of tables with simple access patterns. Avoid a complex generic single-table design during the hackathon.

### `Facilities`
Partition key: `facilityId`
Fields:
- `facilityId`, `name`, `type`, `state`, `city`, `addressLabel`
- `latitude`, `longitude` (only for seeded demo locations)
- `providerUserSub`, `isActive`, `dataMode` (`SIMULATED`)
- `createdAt`, `updatedAt`

### `Services`
Partition key: `serviceId`
Fields:
- `serviceId`, `name`, `category`, `keywords[]`, `unit`
- `isActive`, `languageLabels`

### `AvailabilityReports`
Partition key: `facilityId`, sort key: `reportId` (timestamp-prefixed)
Fields:
- `reportId`, `facilityId`, `serviceId`, `status`
- `sourceType`, `confirmationStatus`, `reportedBySub`
- `reportedAt`, `validUntil`, `quantityBand`, `note`
- `isDemoData`, `reviewStatus`
GSI: `serviceId` + `reportedAt` for service lookup if needed.

### `JourneyPlans`
Partition key: `userSub`, sort key: `planId`
Fields:
- `planId`, `serviceId`, `facilityId`, `checklist[]`, `status`
- `createdAt`, `updatedAt`, `isDemoData`

### `ReferralRelays`
Partition key: `referralId`
Fields:
- `referralId`, `createdBySub`, `fromFacilityId`, `toFacilityId`
- `serviceCategory`, `syntheticPatientAlias`, `note`, `status`
- `s3ObjectKey` (optional), `createdAt`, `updatedAt`

### `SearchEvents`
Partition key: `eventDate`, sort key: `eventId`
Fields:
- `serviceId`, `state`, `city`, `resultCount`, `noSuitableResult`
- `createdAt`, `isDemoData`
Do not store patient name, phone, exact address or health narrative in search analytics.

## 2. Authentication and authorization
Cognito groups: `patient`, `provider`, `admin`.
Backend must validate JWT and group claims.
- Public: health check, public service search only if chosen for demo.
- Patient: create/read own journey plans and referrals.
- Provider: read assigned facility and create availability reports for that facility only.
- Admin: read aggregate metrics, review reports and manage demo data.
Never trust a role sent in request JSON.

## 3. API endpoints
All responses JSON. Prefix `/api/v1`.

### Health
- `GET /health` → `{ "status": "ok", "service": "sehatroute-api" }`

### Search
- `GET /services?q=ultrasound&state=Uttar%20Pradesh&city=Lucknow`
- `GET /search?serviceId=SRV-ULTRASOUND&state=Uttar%20Pradesh&city=Lucknow`
Response:
```json
{
  "query": "ultrasound",
  "dataMode": "SIMULATED",
  "results": [
    {
      "facilityId": "FAC-001",
      "facilityName": "Demo District Diagnostics",
      "status": "AVAILABLE",
      "confidenceScore": 86,
      "confidenceBand": "STRONG_EVIDENCE",
      "sourceType": "PROVIDER_UPDATE",
      "confirmationStatus": "PROVIDER_CONFIRMED",
      "reportedAt": "2026-11-29T10:00:00Z",
      "validUntil": "2026-11-29T18:00:00Z",
      "distanceKm": null,
      "disclaimer": "Simulated demo availability; call before travelling."
    }
  ]
}
```

### AI explanation
- `POST /search/explain`
Body: `{ "serviceId": "...", "resultIds": ["FAC-001","FAC-002"], "language": "en" }`
Backend fetches canonical result data itself; do not accept client-supplied scores as truth.
Response: `{ "summary": "...", "recommendations": [], "disclaimer": "..." }`

### Provider
- `GET /provider/facility`
- `GET /provider/reports`
- `POST /provider/reports`
Body:
```json
{
  "serviceId": "SRV-ULTRASOUND",
  "status": "AVAILABLE",
  "confirmationStatus": "PROVIDER_CONFIRMED",
  "validUntil": "2026-11-29T18:00:00Z",
  "quantityBand": "NOT_APPLICABLE",
  "note": "Demo update"
}
```
Facility ID comes from the authenticated provider assignment, not the request body.

### Journey plans
- `GET /journeys`
- `POST /journeys`
- `PATCH /journeys/{planId}`
- `GET /journeys/{planId}`

### Referral Relay
- `POST /referrals`
- `GET /referrals`
- `PATCH /referrals/{referralId}/status`
- `POST /referrals/{referralId}/upload-url` (optional, presigned S3 URL)

### Admin
- `GET /admin/overview`
- `GET /admin/gaps?state=...`
- `GET /admin/stale-reports`
- `PATCH /admin/reports/{reportId}/review`

## 4. API rules
- Pydantic request/response models.
- ISO-8601 UTC timestamps.
- Pagination for list endpoints.
- Limit search query length and result count.
- Sanitize text inputs and cap note length.
- Use server-generated IDs.
- Return 401 unauthenticated, 403 wrong role, 404 missing, 422 invalid input, 500 generic internal error.
- Do not return stack traces or AWS internals to clients.

## 5. Synthetic seed dataset
Seed 12–20 facilities across 4–6 states, 10–15 services, and multiple reports per service. Include deliberately varied cases:
- Fresh provider-confirmed Available.
- Recently facility-reported Available.
- Stale Available.
- Unavailable.
- Unknown/no report.
- Conflicting reports.
Include state/city values and source labels. Mark every seed record `isDemoData=true`.
Use fictional facility names; do not accidentally imply a real hospital has a particular stock or doctor.
