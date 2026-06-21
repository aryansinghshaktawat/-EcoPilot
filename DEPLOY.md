# Deploying EcoPilot to Google Cloud Run

Follow these instructions to build and deploy the application container to Google Cloud Run.

## Prerequisites
1. Install the [Google Cloud SDK](https://cloud.google.com/sdk/docs/install).
2. Authenticate the CLI with your Google account:
   ```bash
   gcloud auth login
   ```
3. Set your active Google Cloud project:
   ```bash
   gcloud config set project YOUR_PROJECT_ID
   ```

## Deployment Steps

### 1. Build the Container Image using Cloud Build
Use Cloud Build to build and push the container image to Artifact Registry or Container Registry:
```bash
gcloud builds submit --tag gcr.io/YOUR_PROJECT_ID/eco-pilot:latest .
```

### 2. Deploy to Google Cloud Run
Deploy the built image to Google Cloud Run. Set environmental variables like `GEMINI_API_KEY` (and `FIREBASE_PROJECT_ID` if needed):
```bash
gcloud run deploy eco-pilot \
  --image gcr.io/YOUR_PROJECT_ID/eco-pilot:latest \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --port 8080 \
  --set-env-vars="GEMINI_API_KEY=YOUR_GEMINI_API_KEY"
```

Replace `YOUR_PROJECT_ID` and `YOUR_GEMINI_API_KEY` with your actual Google Cloud Project ID and Gemini API Key respectively.
