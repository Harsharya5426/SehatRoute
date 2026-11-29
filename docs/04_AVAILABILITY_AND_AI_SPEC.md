# 04 — Availability Confidence and AI Specification

## 1. Core principle
The confidence score is an evidence-quality indicator, not a probability that treatment will be available and not a clinical recommendation. It must be deterministic and computed from structured report metadata.

## 2. MVP confidence formula
Calculate score from the latest valid report:

`score = round(0.35 * freshness + 0.30 * sourceTrust + 0.25 * confirmation + 0.10 * completeness)`

Each factor is 0–100.

### Freshness
Based on report age:
- 0–6 hours: 100
- >6–24 hours: 85
- >24–72 hours: 60
- >72 hours–7 days: 30
- >7 days: 10
- Missing timestamp: 0

### Source trust
- Authenticated provider update: 100
- Facility staff update: 85
- Verified partner feed: 80
- Admin-seeded demonstration record: 65
- User-submitted unverified report: 35
- Unknown source: 10

### Confirmation
- Provider explicitly confirmed: 100
- Facility-reported but not confirmed: 65
- User-submitted: 35
- Unknown: 0

### Completeness
- Status + source + timestamp + validity window: 100
- Missing one field: 70
- Missing two fields: 40
- Missing three or more: 10

### Status overrides
- `UNAVAILABLE`: show Unavailable regardless of score.
- `UNKNOWN` or no report: score 0 and label Unknown.
- Expired `validUntil`: mark stale and cap score at 20.
- Conflicting reports: show “Conflicting reports” and cap score at 40 until reviewed.
- A score never overrides the status.

## 3. Display bands
- 80–100: Strong evidence (still reconfirm before travel).
- 60–79: Moderate evidence.
- 40–59: Limited evidence.
- 1–39: Weak/stale evidence.
- 0: Unknown.
Always display report age, source and status beside score.

## 4. Alternative ranking
First exclude facilities that do not provide the requested service. Then rank:
`rankScore = 0.55 * confidenceScore + 0.25 * serviceMatch + 0.20 * distanceScore`

For MVP:
- Exact service match = 100.
- Related category match = 70.
- No service match = exclude.
- Distance score may be computed only if both coordinates exist; otherwise set it to a neutral value and clearly disclose that distance is unavailable.
- Do not use fabricated coordinates or claim a route is calculated if it is not.

## 5. Bedrock use cases
P0:
1. Explain why the top two/three facilities ranked as they did, using a compact JSON payload from the backend.
2. Translate short non-clinical interface/help text if the UI dictionary does not contain the string.

Do not use Bedrock to:
- Decide actual availability.
- Invent facility inventory, staff presence, phone numbers, fees or hours.
- Diagnose, triage, prescribe or recommend treatment.
- Interpret patient medical records.

## 6. Prompt contract
System instruction:
“You are SehatRoute's availability explanation assistant. You are not a doctor. Use only the supplied facility records and calculated fields. Do not infer or invent availability, stock, doctors, opening hours, fees, distance, confirmation or source details. Explain uncertainty. State that users should contact the facility before travelling. Do not provide diagnosis or treatment advice. If data is missing, say it is unknown. Return concise JSON matching the requested schema.”

Input includes:
- requested service,
- selected region,
- list of ranked facilities,
- each facility's status, score, confidence band, report timestamp, source and distance (if known).

Expected output:
```json
{
  "summary": "The first facility ranks highest because its report is newer and provider-confirmed.",
  "recommendations": [
    {
      "facilityId": "FAC-001",
      "reason": "Recent provider-confirmed report.",
      "caveat": "Call before travelling."
    }
  ],
  "disclaimer": "Availability can change. Contact the facility before travelling."
}
```

Validate output against a schema. If parsing/validation fails or Bedrock times out, use deterministic templates.

## 7. Bedrock implementation
- Use AWS SDK for Python (`boto3`) in Lambda.
- Read model/inference profile ID from `BEDROCK_MODEL_ID`.
- Region from `AWS_REGION`.
- Keep prompt short and cap output tokens.
- Use a short timeout and one retry maximum.
- Add a feature flag `BEDROCK_ENABLED`.
- Confirm model access and inference profile availability in the AWS account before relying on it.
- Do not hardcode a model ID in application code.
- Log request ID, latency and failure category, not user-entered sensitive content.

## 8. Test cases
- New provider-confirmed report scores above old seeded report with same other factors.
- Expired report is marked stale and capped.
- Unavailable remains unavailable even if score is high.
- No report returns Unknown.
- Bedrock response containing invented fields is rejected/ignored.
- Bedrock outage does not break search.
- Hindi explanation preserves facility names, timestamps and numeric scores.
