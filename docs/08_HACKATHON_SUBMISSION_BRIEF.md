# 08 — Hackathon Submission Brief (Editable Draft)

## Project title
**SehatRoute — Healthcare access, before the journey**

## Idea brief: Problem
In rural and underserved parts of India, patients may travel long distances to access a doctor, diagnostic test, medicine or specialist. On arrival, they may discover that the service is unavailable, the doctor is absent or required medicine is out of stock. The lack of reliable, updated service information creates avoidable travel costs, lost time and potential delays in care.

## Proposed solution
SehatRoute is an AI-assisted healthcare access and journey coordination platform. It helps patients search for healthcare services, compare availability evidence, identify suitable alternatives and prepare for a journey before leaving.

Its core innovation is an Availability Confidence Engine. Rather than presenting every listing as equally reliable, the engine evaluates the recency, source reliability, confirmation status and completeness of each availability report. Patients can see why a result is ranked and what still needs confirmation.

The platform also provides provider availability updates, journey checklists, referral handoff workflows and administrator insights into recurring unmet service requests.

## Key features
1. **Availability Confidence Engine:** A transparent, deterministic score based on report freshness, source, confirmation and completeness.
2. **Smart Alternative Finder:** Ranks facilities offering the requested service using confidence, service match and available distance information.
3. **Healthcare Journey Planner:** Creates a pre-travel checklist and helps patients identify what to reconfirm.
4. **Referral Relay:** Demonstrates a structured referral handoff and document workflow using synthetic demo information.
5. **Service Gap Intelligence:** Aggregates unsuccessful searches to highlight recurring unmet service demand.
6. **Multilingual, low-friction interface:** English and Hindi MVP with an extensible regional language structure.

## AWS build summary — update to match actual deployment
| AWS service | Intended implementation |
|---|---|
| AWS Amplify Hosting | Hosts the responsive React frontend |
| Amazon API Gateway | Exposes HTTPS backend endpoints |
| AWS Lambda | Runs FastAPI application and business logic |
| Amazon DynamoDB | Stores facilities, services, availability reports, journey plans and aggregate search events |
| Amazon Cognito | Authenticates patients, providers and administrators |
| Amazon Bedrock | Generates constrained explanations of ranked availability evidence |
| Amazon S3 | Stores synthetic referral demonstration attachments, if enabled |
| Amazon CloudWatch | Captures backend logs and operational errors |
| AWS IAM | Grants least-privilege access between services |
| Amazon Location Service | Optional geospatial enhancement, only if actually implemented |

## AI approach
The availability score is computed by deterministic code so that it is explainable and repeatable. Amazon Bedrock is used to turn structured evidence into concise, understandable explanations. The model is explicitly prevented from inventing facility stock, staff presence, hours or confirmation status. A deterministic fallback preserves the core search flow if AI is unavailable.

## Expected impact
SehatRoute aims to reduce avoidable healthcare journeys, improve transparency around service information, help patients identify alternatives and surface aggregated service gaps for administrators and healthcare planners.

## Prototype scope and limitations
The hackathon prototype uses fictional facilities and simulated availability records. It demonstrates the end-to-end workflow and AWS architecture but is not connected to live hospital systems. It does not provide diagnosis, treatment or emergency advice. Users are prompted to contact a facility before travelling.

## Three-minute demonstration
1. Search for a diagnostic test in a selected city.
2. Compare a fresh provider-confirmed report with stale and unverified reports.
3. Show the confidence score and Bedrock explanation.
4. Create a journey checklist and select a backup facility.
5. Sign in as provider and update a service report.
6. Return to patient search and show the changed evidence.
7. Open admin dashboard and show aggregated service-gap insights.

**Before submission:** Replace intended AWS services with the services actually deployed, add the repository URL, live demo URL, AWS region, screenshots and test evidence. Do not claim real-world hospital integrations or live availability.
