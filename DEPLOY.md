# Deployment Guide

This guide explains how to deploy the **lar-sso** project using a "Zero Cost" approach on Google Cloud Platform (GCP).

## Architecture

*   **Frontend**: Angular app hosted on **Firebase Hosting** (Free Tier).
*   **Backend & Auth**: Go API, Keycloak, and MySQL running on a **Google Compute Engine (GCE)** VM (e2-micro, Free Tier eligible) using Docker Compose.

---

## Prerequisites

1.  **Google Cloud Project**: Create a project in GCP.
2.  **Firebase Project**: Link your GCP project to Firebase.
3.  **GCloud CLI**: Installed and authenticated (`gcloud auth login`).
4.  **Firebase CLI**: Installed (`npm install -g firebase-tools`) and authenticated (`firebase login`).

---

## Step 1: Backend & Keycloak Deployment (GCE VM)

Since Cloud SQL is not free, we will host the database, backend, and Keycloak on a single VM using Docker Compose.

### 1. Create a VM Instance
Run the following command to create a free-tier eligible instance:

```bash
gcloud compute instances create lar-sso-vm \
    --project=YOUR_PROJECT_ID \
    --zone=us-central1-f \
    --machine-type=e2-micro \
    --image-family=cos-stable \
    --image-project=cos-cloud \
    --tags=http-server,https-server
```
*Note: We use Container-Optimized OS (COS) which includes Docker.*

### 2. Copy Files to VM
You need to copy the project files to the VM. You can use `gcloud compute scp`:

```bash
# Compress the project (excluding node_modules and builds)
tar -czf lar-sso.tar.gz --exclude=node_modules --exclude=dist --exclude=.git .

# Copy to VM
gcloud compute scp lar-sso.tar.gz lar-sso-vm:~/ --zone=us-central1-f
```

### 3. SSH into VM and Run
```bash
gcloud compute ssh lar-sso-vm --zone=us-central1-f
```

Inside the VM:
```bash
# Extract files
mkdir lar-sso && tar -xzf lar-sso.tar.gz -C lar-sso
cd lar-sso

# Start services
docker-compose up -d
```

### 4. Configure Firewall
Allow traffic on ports 8080 (Backend) and 8081 (Keycloak):

```bash
gcloud compute firewall-rules create allow-sso-ports \
    --allow tcp:8080,tcp:8081 \
    --target-tags=http-server
```

**Your Backend URL**: `http://<VM_EXTERNAL_IP>:8080`
**Your Keycloak URL**: `http://<VM_EXTERNAL_IP>:8081`

---

## Step 2: Keycloak Configuration (Production)

1.  Access Keycloak at `http://<VM_EXTERNAL_IP>:8081`.
2.  Login with `admin` / `admin` (Change this immediately!).
3.  Go to **Realm Settings** -> **General** -> **Frontend URL** and set it to `http://<VM_EXTERNAL_IP>:8081/realms/lar-sso`.
4.  Go to **Clients** -> `lar-client` -> **Valid Redirect URIs**.
    *   Add your Firebase Hosting URL: `https://YOUR-PROJECT.web.app/*`.

---

## Step 3: Frontend Deployment (Firebase)

### 1. Update Configuration
Edit `frontend/src/app/sso.config.ts` and update the `issuer` to your VM's IP:

```typescript
export const authCodeFlowConfig: AuthConfig = {
  issuer: 'http://<VM_EXTERNAL_IP>:8081/realms/lar-sso',
  redirectUri: window.location.origin + '/auth-callback',
  clientId: 'lar-client',
  // ...
  requireHttps: false // Set to true if you configure SSL later
};
```

### 2. Build and Deploy
```bash
cd frontend
npm install
npm run build -- --configuration production
firebase deploy
```

Your frontend will be live at `https://YOUR-PROJECT.web.app`.

---

## Important Notes on "Zero Cost"
*   **SSL/HTTPS**: This setup uses HTTP for the backend. For production, you should set up a reverse proxy (Nginx/Traefik) with Let's Encrypt on the VM to serve HTTPS.
*   **Persistence**: The VM disk is persistent, but ensure you have backups.
*   **Compute Engine Free Tier**: Covers 1 e2-micro instance in specific regions (us-west1, us-central1) for 744 hours/month.
