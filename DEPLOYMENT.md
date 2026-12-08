# SmartWaste — Cloud Deployment Guide

This guide documents deploying **SmartWaste — Smart Waste Management System** across:
- **Database**: TiDB Cloud Starter Free (`smartwaste-db`)
- **Backend API**: Render (`https://csp-m0j8.onrender.com`)
- **Frontend App**: Netlify (`https://snazzy-tartufo-938128.netlify.app/`)
- **Image Storage**: Cloudinary (Recommended free persistent CDN for Render free tier)

```
┌───────────────────────────────────────────────────┐
│                Netlify (Frontend)                 │
│     https://snazzy-tartufo-938128.netlify.app/    │
└─────────────────────────┬─────────────────────────┘
                          │ REST API (HTTPS + JWT)
                          ▼
┌───────────────────────────────────────────────────┐
│                 Render (Backend)                  │
│          https://csp-m0j8.onrender.com            │
└───────────┬───────────────────────────┬───────────┘
            │ TLS (Port 4000)           │ HTTPS
            ▼                           ▼
┌───────────────────────┐   ┌───────────────────────┐
│   TiDB Cloud Starter  │   │  Cloudinary Storage   │
│    (smartwaste-db)    │   │  (Waste/Proof Photos) │
└───────────────────────┘   └───────────────────────┘
```

---

## Part 1: TiDB Cloud Database (`smartwaste-db`)

1. Open [TiDB Cloud](https://tidbcloud.com/) and select your **`smartwaste-db`** instance (AWS `ap-southeast-1`, `main` branch).
2. Confirm the **`smartwaste`** database exists (`SHOW DATABASES;`) with tables `users` and `complaints`.
3. Click **Connect** → **Parameters** to retrieve your private `USERNAME` and `PASSWORD` (use **Reset Password** if needed), plus:
   - **Host**: `gateway01.ap-southeast-1.prod.aws.tidbcloud.com`
   - **Port**: `4000`
   - **Database**: `smartwaste`
   - **TLS/SSL**: Required (enforced automatically by `backend/config/tidb.js`).

---

## Part 2: Backend Deployment on Render (`https://csp-m0j8.onrender.com`)

### Step 2.1: Service Settings
- **Root Directory**: `backend`
- **Build Command**: `npm install`
- **Start Command**: `npm start`
- **Health Check Path**: `/api/health`

### Step 2.2: Environment Variables (Add Privately in Render Dashboard)

| Variable Name | Value |
| :--- | :--- |
| `NODE_ENV` | `production` |
| `TIDB_HOST` | `gateway01.ap-southeast-1.prod.aws.tidbcloud.com` |
| `TIDB_PORT` | `4000` |
| `TIDB_USER` | *(Your private TiDB Cloud username)* |
| `TIDB_PASSWORD` | *(Your private TiDB Cloud password)* |
| `TIDB_DATABASE` | `smartwaste` |
| `ALLOWED_ORIGINS` | `https://snazzy-tartufo-938128.netlify.app` |
| `JWT_SECRET` | *(Preserve your existing private JWT secret)* |
| `CLOUDINARY_CLOUD_NAME` | *(Recommended — from Cloudinary Dashboard)* |
| `CLOUDINARY_API_KEY` | *(Recommended — from Cloudinary Dashboard)* |
| `CLOUDINARY_API_SECRET` | *(Recommended — from Cloudinary Dashboard)* |

### Step 2.3: Verify Render Endpoints
- `GET https://csp-m0j8.onrender.com/api/health` → `{ "message": "SmartWaste backend is running" }`
- `GET https://csp-m0j8.onrender.com/api/db-test` → `{ "success": true, "message": "TiDB connected successfully" }`

---

## Part 3: Persistent Image Uploads (Cloudinary)

Render's free tier uses an **ephemeral filesystem**, meaning files saved locally in `backend/uploads/` are wiped on restarts or redeploys.
SmartWaste already includes Cloudinary integration in `backend/config/cloudinary.js`. Adding `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` in Render automatically stores citizen complaint photos and worker completion proof permanently on Cloudinary.

---

## Part 4: Frontend Deployment on Netlify (`https://snazzy-tartufo-938128.netlify.app/`)

### Step 4.1: Build Settings
- **Base directory**: *(empty / project root)*
- **Build command**: `npm run build`
- **Publish directory**: `dist`
- SPA routing is handled automatically by `netlify.toml` and `public/_redirects` (`/* /index.html 200`).

### Step 4.2: Environment Variables in Netlify
Go to **Site configuration** → **Environment variables** and set:

| Key | Value |
| :--- | :--- |
| `VITE_API_BASE_URL` | `https://csp-m0j8.onrender.com/api` |

Then run **Deploys** → **Trigger deploy** → **Clear cache and deploy site**.

---

## Part 5: Post-Deployment Verification Checklist

- [ ] `GET https://csp-m0j8.onrender.com/api/health` returns `200 OK`
- [ ] `GET https://csp-m0j8.onrender.com/api/db-test` returns `{"success":true,"message":"TiDB connected successfully"}`
- [ ] `https://snazzy-tartufo-938128.netlify.app/login` and `/how-it-works` load directly without 404 errors
- [ ] Citizen registration/login, waste report photo upload, admin verification/assignment, worker resolution, and complaint tracking succeed end-to-end with zero CORS errors
