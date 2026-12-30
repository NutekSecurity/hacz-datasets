# Deploying HACZ Datasets (Rust) to Google Cloud Run via Cloud Build

This repository is ready for automated CI/CD deployment from **GitHub → Cloud Build → Artifact Registry → Cloud Run** with a custom domain.

## 1. Prerequisites (one-time GCP setup)

Set your GCP project and region (default in `cloudbuild.yaml` is `europe-central2` / Warsaw):

```bash
export PROJECT_ID="your-gcp-project-id"
export REGION="europe-central2"

gcloud config set project "$PROJECT_ID"

# Enable required APIs
gcloud services enable \
  run.googleapis.com \
  cloudbuild.googleapis.com \
  artifactregistry.googleapis.com

# Create Artifact Registry repository for Docker images
gcloud artifacts repositories create hacz-datasets \
  --repository-format=docker \
  --location="$REGION" \
  --description="HACZ Datasets Rust browser images"
```

## 2. Grant Cloud Build permission to deploy to Cloud Run

```bash
PROJECT_NUMBER=$(gcloud projects describe "$PROJECT_ID" --format='value(projectNumber)')
CB_SA="${PROJECT_NUMBER}@cloudbuild.gserviceaccount.com"

gcloud projects add-iam-policy-binding "$PROJECT_ID" \
  --member="serviceAccount:${CB_SA}" \
  --role="roles/run.admin"

gcloud iam service-accounts add-iam-policy-binding \
  "${PROJECT_NUMBER}-compute@developer.gserviceaccount.com" \
  --member="serviceAccount:${CB_SA}" \
  --role="roles/iam.serviceAccountUser"
```

## 3. Connect GitHub repository to Cloud Build

1. Open **Google Cloud Console → Cloud Build → Triggers → Connect repository**.
2. Select **GitHub** and authorize your repository (`hacz-datasets`).
3. Create a trigger:
   - **Event:** Push to a branch (e.g. `^main$`)
   - **Configuration:** Cloud Build configuration file (`cloudbuild.yaml` at repository root)
4. Every `git push` to `main` will automatically build the multi-stage Rust Distroless image (`Dockerfile`), push it to Artifact Registry, and deploy to Cloud Run (`hacz-datasets`).

## 4. Attach your custom domain

Option A — **Cloud Run Domain Mapping** (simplest, automatic managed SSL):
```bash
gcloud beta run domain-mappings create \
  --service=hacz-datasets \
  --domain=datasets.yourdomain.com \
  --region="$REGION"
```
Then add the DNS records (`A` / `AAAA` or `CNAME`) printed by the command at your DNS provider.

Option B — **Global External Application Load Balancer + Serverless NEG** (recommended if you want Cloud Armor WAF / CDN in front of Cloud Run).

## 5. Local development & testing

```bash
# Run Rust unit + integration tests
cd rust-website && cargo test

# Run frontend tests
node rust-website/tests/frontend_test.mjs

# Run locally in release mode
cd rust-website && cargo run --release
# Open http://localhost:8080
```
