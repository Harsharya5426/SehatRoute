# SehatRoute - AWS Cloud Deployment Guide (MERN Stack)

This guide provides end-to-end instructions for deploying the **SehatRoute MERN stack** on Amazon Web Services (AWS) in compliance with the architecture and security principles outlined in the PRD and Playbook.

---

## 🏗️ Architecture Overview

```
                          ┌────────────────────────┐
                          │   Rural User Device    │
                          │ (Mobile / Web Browser) │
                          └───────────┬────────────┘
                                      │ HTTPS
                        ┌─────────────▼─────────────┐
                        │    AWS Amplify Hosting    │
                        │   (Global CloudFront CDN) │
                        │  React 18 + Vite Frontend │
                        └─────────────┬─────────────┘
                                      │ /api/v1 (REST)
                        ┌─────────────▼─────────────┐
                        │   AWS API Gateway HTTP    │
                        │      (HTTPS Endpoint)     │
                        └─────────────┬─────────────┘
                                      │
              ┌───────────────────────┴───────────────────────┐
              │                                               │
┌─────────────▼─────────────┐                   ┌─────────────▼─────────────┐
│  AWS Lambda / App Runner  │                   │       Amazon Bedrock      │
│  Node.js + Express API    │◄─────────────────►│   (Nova Lite Foundation   │
│  (SehatRoute MERN Engine) │   IAM Auth        │           Model)          │
└─────────────┬─────────────┘                   └───────────────────────────┘
              │ Mongoose Driver
┌─────────────▼─────────────┐
│    MongoDB Atlas Cluster  │
│  (AWS ap-south-1 Mumbai)  │
└───────────────────────────┘
```

---

## 🚀 Deployment Options

### Option 1: Serverless Native (AWS Amplify + AWS Lambda + MongoDB Atlas)
*Recommended for production scalability, automatic scaling to zero, and lowest monthly cost ($0 Free Tier eligible).*

1. **Frontend**: AWS Amplify Hosting (Automatic CI/CD, SSL, Brotli compression, edge CDN).
2. **Backend**: Node.js Express running on AWS Lambda with API Gateway HTTP API (`infra/template-mern.yaml`).
3. **Database**: MongoDB Atlas M0 (Free Tier in AWS ap-south-1 Mumbai).
4. **AI**: Amazon Bedrock Nova Lite (`apac.amazon.nova-lite-v1:0`).

### Option 2: Containerized (AWS App Runner + AWS Amplify)
*Ideal for microservices or traditional long-running Express server containers.*

1. **Frontend**: AWS Amplify Hosting.
2. **Backend**: AWS App Runner deploying `backend/Dockerfile`.
3. **Database**: MongoDB Atlas M0.

### Option 3: All-in-One Container (AWS Lightsail / EC2)
*Simplest single-server deployment running `docker-compose.yml`.*

---

## 📋 Step-by-Step Deployment Instructions

### Prerequisites
1. **AWS CLI v2**:
   ```powershell
   winget install --id Amazon.AWSCLI --exact --accept-source-agreements --accept-package-agreements
   ```
2. **AWS SAM CLI** (for Option 1 Serverless):
   ```powershell
   winget install --id Amazon.SAM-CLI --exact --accept-source-agreements --accept-package-agreements
   ```
3. **Configure AWS Credentials**:
   ```bash
   aws configure
   # AWS Access Key ID [None]: <YOUR_ACCESS_KEY>
   # AWS Secret Access Key [None]: <YOUR_SECRET_KEY>
   # Default region name [None]: ap-south-1
   # Default output format [None]: json
   ```
   > [!IMPORTANT]
   > Never paste your AWS access keys or secrets in public chat. Run `aws configure` directly in your terminal.

---

### Step 1: Set Up MongoDB Atlas (Database)
1. Create a free account at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas).
2. Create a **Free Shared Cluster (M0)** in AWS Region **ap-south-1 (Mumbai)**.
3. In **Network Access**, add `0.0.0.0/0` (allow access from anywhere) or specific AWS Lambda NAT IPs.
4. In **Database Access**, create a user (e.g. `sehatroute_admin`).
5. Copy your connection string:
   ```
   mongodb+srv://sehatroute_admin:<password>@cluster0.abcde.mongodb.net/sehatroute?retryWrites=true&w=majority
   ```

---

### Step 2: Deploy Backend to AWS Lambda (Option 1)

1. Build backend TypeScript code:
   ```powershell
   cd e:\SehatRoute.project\backend
   npm run build
   ```

2. Deploy using AWS SAM:
   ```powershell
   cd e:\SehatRoute.project\infra
   sam build -t template-mern.yaml
   sam deploy --guided --template-file template-mern.yaml --stack-name sehatroute-mern-prod
   ```
   During the guided prompt:
   - **Stack Name**: `sehatroute-mern-prod`
   - **AWS Region**: `ap-south-1`
   - **Parameter Stage**: `prod`
   - **Parameter MongoDbUri**: *(paste your MongoDB Atlas URI)*
   - **Parameter JwtSecret**: *(enter a secure 32+ character random secret)*
   - **Parameter BedrockEnabled**: `true`
   - **Allow SAM CLI IAM role creation**: `Y`
   - **Confirm changes before deploy**: `Y`

3. Note the output `ApiUrl` (e.g. `https://xyz123.execute-api.ap-south-1.amazonaws.com/prod`).

---

### Step 3: Deploy Frontend to AWS Amplify

1. Build the production bundle with your deployed backend URL:
   ```powershell
   cd e:\SehatRoute.project\frontend
   # Set the API endpoint
   $env:VITE_API_BASE_URL="https://xyz123.execute-api.ap-south-1.amazonaws.com/prod/api/v1"
   npm run build
   ```

2. **Deploy via AWS Amplify Console**:
   - Go to [AWS Amplify Console](https://console.aws.amazon.com/amplify).
   - Click **Deploy an app** > **Deploy without Git provider** (or connect your GitHub repository).
   - App name: `SehatRoute`.
   - Environment name: `prod`.
   - Drag and drop the `e:\SehatRoute.project\frontend\dist` folder, or zip and upload.
   - Click **Save and deploy**.

3. Your live application will be available at:
   `https://prod.<random-id>.amplifyapp.com`

---

### Step 4: Verification & Live Smoke Test
Verify the following endpoints:
1. `GET /health` -> `{"status": "ok", "service": "sehatroute-backend", "database": "connected"}`
2. `GET /api/v1/search?service=OXYGEN_BED&lat=26.9124&lng=75.7873` -> Returns facilities sorted by distance & confidence score.
3. Check Bedrock explanation card in the browser interface.
