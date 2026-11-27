# SmartWaste — Cloud Deployment Guide

This guide provides step-by-step instructions for deploying the **SmartWaste — Smart Waste Management System** across:
- **Database**: MongoDB Atlas (Cloud Database Cluster)
- **Backend API**: Render (Node.js/Express Web Service)
- **Frontend App**: Vercel (React/Vite Single Page Application)

```
┌─────────────────────────────────┐
│         Vercel (Frontend)       │
│   https://smartwaste.vercel.app │
└────────────────┬────────────────┘
                 │ REST API (HTTPS + JWT)
                 ▼
┌─────────────────────────────────┐
│         Render (Backend)        │
│ https://smartwaste.onrender.com │
└───────┬─────────────────┬───────┘
        │                 │
        ▼                 ▼
┌──────────────┐   ┌──────────────┐
│MongoDB Atlas │   │Upload Storage│
│  (Database)  │   │(Disk/Cloud)  │
└──────────────┘   └──────────────┘
```

---

## Prerequisites

Before starting, ensure you have:
1. A **GitHub / GitLab** account with the SmartWaste repository pushed.
2. A free **[MongoDB Atlas](https://www.mongodb.com/cloud/atlas)** account.
3. A free **[Render](https://render.com)** account.
4. A free **[Vercel](https://vercel.com)** account.

---

## Part 1: Database Setup on MongoDB Atlas

### Step 1.1: Create a MongoDB Atlas Cluster
1. Log in to [MongoDB Atlas](https://cloud.mongodb.com/).
2. Click **Create** to deploy a new cluster.
3. Select **M0 (Free)** tier.
4. Choose a cloud provider (AWS / Google Cloud) and region closest to your users.
5. Click **Create Deployment**.

### Step 1.2: Create a Database User
1. In the Atlas dashboard, navigate to **Security** $\rightarrow$ **Database Access**.
2. Click **Add New Database User**.
3. Authentication Method: **Password**.
4. Set a Username (e.g. `smartwaste_admin`) and a strong Password. *Save this password.*
5. Database User Privileges: Select **Read and write to any database** (or restrict to `smartwaste`).
6. Click **Add User**.

### Step 1.3: Configure Network Access (IP Whitelist)
Because cloud platforms like Render allocate dynamic outbound IP addresses, you must allow cloud access:
1. Navigate to **Security** $\rightarrow$ **Network Access**.
2. Click **Add IP Address**.
3. Click **Allow Access from Anywhere** (`0.0.0.0/0`).
4. Click **Confirm**.

### Step 1.4: Obtain the Connection String
1. Go to **Deployments** $\rightarrow$ **Database**.
2. Click **Connect** on your cluster.
3. Choose **Drivers** (Node.js).
4. Copy the connection string format:
   ```text
   mongodb+srv://smartwaste_admin:<password>@cluster0.abcde.mongodb.net/smartwaste?retryWrites=true&w=majority&appName=Cluster0
   ```
5. Replace `<password>` with your database user password, and set `/smartwaste` as the database name.

---

## Part 2: Backend Deployment on Render

### Step 2.1: Create a Render Web Service
1. Log in to [Render Dashboard](https://dashboard.render.com/).
2. Click **New +** $\rightarrow$ **Web Service**.
3. Connect your GitHub/GitLab repository containing SmartWaste.
4. Configure the service parameters:
   - **Name**: `smartwaste-backend` (or your choice)
   - **Region**: Select a region close to your MongoDB Atlas region (e.g., Frankfurt / Oregon / Ohio / Singapore).
   - **Branch**: `main`
   - **Root Directory**: `backend` *(CRITICAL: SmartWaste backend is in `backend/`)*
   - **Runtime**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start` (or `node server.js`)
   - **Instance Type**: `Free`

### Step 2.2: Configure Environment Variables
Under the **Environment Variables** section, add the following key-value pairs:

| Variable Name | Value | Purpose |
| :--- | :--- | :--- |
| `NODE_ENV` | `production` | Enables production mode and hides stack traces |
| `MONGO_URI` | `mongodb+srv://smartwaste_admin:<pass>@cluster0.../smartwaste?retryWrites=true&w=majority` | Connects to your MongoDB Atlas cluster |
| `JWT_SECRET` | *(64-character random string)* | Used to sign and verify authentication tokens |
| `ALLOWED_ORIGINS` | `https://<your-app-name>.vercel.app` | Restricts CORS requests to your Vercel frontend |

> [!TIP]
> **Generating a secure JWT Secret**: You can generate a strong secret from your command line:
> ```bash
> node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
> ```

### Step 2.3: Configure Health Check Path
1. Scroll to **Advanced** $\rightarrow$ **Health Check Path**.
2. Enter `/api/health`.
3. Click **Create Web Service**.

### Step 2.4: Copy Your Backend URL
Once deployed, Render will provide a live service URL, e.g.:
`https://smartwaste-backend.onrender.com`

Verify the backend by visiting in your browser:
`https://smartwaste-backend.onrender.com/api/health`
Expected response:
```json
{
  "message": "SmartWaste backend is running"
}
```

---

## Part 3: Production File Storage Considerations

On cloud platforms like Render's free tier, the local container filesystem is **ephemeral**. This means any files uploaded to `backend/uploads/` will be reset whenever the service spins down, restarts, or redeploys.

### Storage Solutions for Production:

> [!CAUTION]
> **Important Note on Render Free Plan**:
> Render's Free tier does **not** support Persistent Disks. Any local uploads stored in `backend/uploads/` will be lost when the free web service spins down, restarts, or redeploys.
> **Cloudinary integration is already built into SmartWaste** and is the strongly recommended solution for the free tier.

#### Recommended: Free Persistent Storage with Cloudinary (Zero Paid Resources)
SmartWaste has native plug-and-play Cloudinary support built into [`backend/config/cloudinary.js`](file:///C:/Users/bhava/smart-waste-management-system/backend/config/cloudinary.js):
1. Sign up for a free account at [Cloudinary](https://cloudinary.com/) (includes 25 GB free storage).
2. Copy your credentials from the Cloudinary Dashboard:
   - **Cloud Name** (e.g. `dxy123abc`)
   - **API Key** (e.g. `123456789012345`)
   - **API Secret** (e.g. `abcdefghijklmnopqrstuvwxyz12`)
3. In **Render Dashboard** $\rightarrow$ `smartwaste-backend` $\rightarrow$ **Environment Variables**, add:
   ```env
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret
   ```
4. **How It Works**:
   - When configured, SmartWaste automatically streams uploaded citizen waste photos and worker completion photos to Cloudinary's global CDN and saves the permanent `https://res.cloudinary.com/...` URL in MongoDB.
   - When Cloudinary credentials are not present (e.g. offline local development), SmartWaste seamlessly falls back to local disk storage (`/uploads/`).
   - The React frontend automatically detects full HTTPS URLs and renders them without any code changes.

#### Alternative: Render Persistent Disk (Paid Plan Only)
If using Render's paid **Starter** plan ($7/month) or above:
1. In Render Dashboard, go to your Web Service $\rightarrow$ **Disks** $\rightarrow$ **Add Disk**.
2. Mount Path: `/opt/render/project/src/backend/uploads`
3. Size: `10 GB` (or as desired).
4. In Environment Variables, set:
   ```env
   UPLOAD_DIR=/opt/render/project/src/backend/uploads
   ```
SmartWaste's `server.js` and `uploadMiddleware.js` automatically read `UPLOAD_DIR` to store and serve files from the persistent disk.

---

## Part 4: Frontend Deployment on Vercel

### Step 4.1: Import Project to Vercel
1. Log in to [Vercel](https://vercel.com/).
2. Click **Add New...** $\rightarrow$ **Project**.
3. Import your SmartWaste Git repository.

### Step 4.2: Configure Project Settings
Vercel automatically detects Vite:
- **Framework Preset**: `Vite`
- **Root Directory**: `./` (Project root)
- **Build Command**: `npm run build`
- **Output Directory**: `dist`

### Step 4.3: Configure Environment Variables
Under **Environment Variables**, add:

| Key | Value | Purpose |
| :--- | :--- | :--- |
| `VITE_API_BASE_URL` | `https://smartwaste-backend.onrender.com/api` | Points frontend API calls to live Render backend |

> [!IMPORTANT]
> Ensure the URL ends with `/api` and has no trailing slash (e.g. `https://smartwaste-backend.onrender.com/api`).

### Step 4.4: Deploy
1. Click **Deploy**.
2. Vercel will install dependencies, compile the production bundle via `vite build`, and publish your application.
3. The included [`vercel.json`](file:///C:/Users/bhava/smart-waste-management-system/vercel.json) automatically configures SPA rewrite rules:
   ```json
   {
     "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
   }
   ```
   This ensures direct browser navigation and page refreshes on `/report`, `/track`, `/admin/dashboard`, etc., load seamlessly without 404 errors.

### Step 4.5: Update Backend CORS
After Vercel assigns your production domain (e.g., `https://smartwaste-system.vercel.app`):
1. Go back to **Render Dashboard** $\rightarrow$ `smartwaste-backend` $\rightarrow$ **Environment**.
2. Update `ALLOWED_ORIGINS` to match your Vercel URL:
   ```env
   ALLOWED_ORIGINS=https://smartwaste-system.vercel.app
   ```
3. Save changes. Render will redeploy with strict CORS filtering.

---

## Part 5: Post-Deployment Smoke Test Checklist

Once both services are deployed, test the complete workflow:

- [ ] **Health Endpoint**:
  Visit `https://<backend>.onrender.com/api/health` $\rightarrow$ confirms `200 OK`.
- [ ] **Frontend Homepage**:
  Visit `https://<frontend>.vercel.app` $\rightarrow$ loads cleanly with green theme and typography.
- [ ] **SPA Route Refresh Test**:
  Navigate to `/how-it-works`, `/track`, or `/login` and press `Ctrl+F5` (Hard Refresh) $\rightarrow$ confirms page reloads properly without 404.
- [ ] **Citizen Registration & Login**:
  Create a new citizen account at `/register` $\rightarrow$ confirms account creation and redirection.
- [ ] **Report Waste with Geolocation**:
  Submit a test complaint at `/report` with image and GPS coordinates $\rightarrow$ confirms `SW-YYYY-XXXX` ID generation.
- [ ] **Complaint Tracking**:
  Track the generated ID at `/track?id=SW-...` $\rightarrow$ confirms 5-stage progress stepper and image preview.
- [ ] **Admin Triage & Assignment**:
  Log in as admin at `/login` $\rightarrow$ view dashboard metrics, verify complaint, and assign to field worker.
- [ ] **Worker Task Resolution**:
  Log in as worker at `/login` $\rightarrow$ view `/worker/tasks`, start task (`IN_PROGRESS`), and resolve with cleanup photo evidence (`RESOLVED`).

---

## Part 6: Troubleshooting

### CORS Errors in Browser Console
- **Symptom**: `Access to fetch at ... from origin 'https://...' has been blocked by CORS policy`.
- **Fix**: Check `ALLOWED_ORIGINS` in Render environment variables. Ensure there is no trailing slash and the protocol (`https://`) matches exactly.

### Render Cold Starts (Free Tier)
- **Symptom**: First API request takes 30–50 seconds.
- **Explanation**: Render's free tier spins down inactive web services after 15 minutes of inactivity. When a new request arrives, it boots up.
- **Recommendation**: Upgrade to Render Starter ($7/month) for 24/7 always-on service and zero cold-start latency.

### MongoDB Connection Timeout
- **Symptom**: `[MongoDB Connection Error] querySrv ETIMEOUT` or connection error on Render startup.
- **Fix**: Verify in MongoDB Atlas that **Network Access** includes `0.0.0.0/0` (Allow Access from Anywhere), and verify database credentials in `MONGO_URI`.
