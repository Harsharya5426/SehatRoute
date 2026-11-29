# SehatRoute — Implementation Status

Last updated: 2026-11-29

## 1. Project Overview
- **Project Name:** SehatRoute (Healthcare access, before the journey)
- **Status:** Complete MVP Build — All P0 and P1 Functional Vertical Slices Implemented & Tested Locally.
- **Architecture:** React + Vite + TypeScript (Frontend) | FastAPI + Mangum + Boto3 (Backend) | AWS SAM (Infrastructure).
- **Core Principle:** Show availability evidence, recency, and source trust deterministically; never guarantee availability; simulate demo data cleanly.

---

## 2. Playbook Task Status

| Step | Area | Description | Status | Verification & Evidence |
|---|---|---|---|---|
| A | Workstation | Node 24.16, npm 11.13, Python 3.14.2, Git 2.53 | Done | All local runtimes operational |
| B | Git | Git initialized, `.gitignore`, `.env.example`, user configured | Done | User: Harsh Arya |
| C | AWS Auth | AWS profile `sehatroute` check | Pending Gate | Ready for human SSO login upon cloud deploy |
| D | Bedrock | Nova Lite (`apac.amazon.nova-lite-v1:0`) + fallback | Done | Pure deterministic fallback tested and passing |
| E | Scaffold | Directory structure, docs moved to `docs/` | Done | Full PRD suite in `docs/` |
| F | Backend | FastAPI + Mangum + Scoring + Ranking + Data layer | Done | 15/15 pytest tests passing |
| F | Seed Data | Synthetic Indian facilities, services, reports | Done | 14 facilities across 6 states, 12 services |
| F | Tests | Unit & integration tests for confidence, roles, Bedrock | Done | 100% test pass rate |
| F | Frontend | React + Vite + TypeScript + Tailwind CSS | Done | Bilingual EN/HI, 3 roles, clean build |
| G | Infra | AWS SAM template for API Gateway, Lambda, DynamoDB, Cognito | Done | `infra/template.yaml` validated |
| H | Gates | MFA / Cloud credentials / Billing approvals | Documented | Human approval gates specified in README |

---

## 3. Human Approval Gates for Cloud Deployment
- [ ] **Gate 1:** Install AWS CLI & SAM CLI on Windows (if deploying directly from this terminal session).
- [ ] **Gate 2:** AWS SSO sign-in / profile configuration (`aws sso login --profile sehatroute`).
- [ ] **Gate 3:** AWS CloudFormation stack creation and billable resource approval (`sam deploy --guided`).
- [ ] **Gate 4:** Amazon Bedrock model activation for `apac.amazon.nova-lite-v1:0` in AWS Console (Mumbai region).
