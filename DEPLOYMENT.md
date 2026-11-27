# Kathi Junction (KJF) — Real Production Deployment Guide

This guide details how to deploy your full-stack restaurant application to a live public server connected to your live **MongoDB Atlas** database, configure a **Real Admin Account**, and enable **Customer Email Login / Registration**.

---

## 1. Architecture Overview

- **Frontend**: Lightweight vanilla ES6+ web client (`frontend/`) styled with the editorial Luz de Agave palette (`#161915`, `#1C261B`, `#F5EFE6`, `#E89B3C`).
- **Backend**: Express REST API (`backend/`) running in Node.js ES Modules.
- **Unified Static Serving**: In production, Express automatically serves `frontend/index.html` at `/`, `frontend/admin.html` at `/admin`, and all static assets (images, CSS, JS). This allows deploying the **entire stack as a single web service** with **0 CORS issues** and automated SSL.
- **Database**: MongoDB Atlas Cluster `cluster0.lrquroz.mongodb.net` (`restaurant_db`).

---

## 2. Setting Up Your Real Admin Account

To create or update the real manager/admin account directly in MongoDB Atlas:

### Option A: Via `.env` (Recommended)
Edit `backend/.env` with your real email and secure password:
```env
ADMIN_EMAIL=yourname@yourdomain.com
ADMIN_PASSWORD=YourStrongPasswordHere!
```
Then run:
```bash
npm run setup-admin
```

### Option B: Directly from the command line
```bash
node backend/scripts/setupAdmin.js "yourname@yourdomain.com" "YourStrongPasswordHere!"
```
The script will bcrypt-hash the password and sync the credentials across both the `Admin` and `User` (role: `admin`) collections in MongoDB Atlas.

---

## 3. Customer Email Registration & Login

Customers can:
1. Click **`SIGN IN`** in the top navigation bar or the `👤` icon.
2. Choose **Sign In** (with existing email & password) or **Create Account** (with Name, Phone, Email, Password).
3. Once logged in:
   - Navbar displays `👤 [FirstName]`.
   - The Checkout form automatically pre-fills Name, Phone, and Email.
   - Orders placed are permanently linked to the customer's account in MongoDB.
   - Clicking their name opens their **Order History Portal** (`My Orders`), where they can view past orders, live statuses, and jump straight to tracking.

---

## 4. Deploying to Render.com (Recommended Free Cloud Host)

### Step 1: Push Project to GitHub
```bash
git init
git add .
git commit -m "Kathi Junction full stack with customer auth & MongoDB Atlas"
git branch -M main
git remote add origin https://github.com/<your-username>/restaurant-project.git
git push -u origin main
```

### Step 2: Create Web Service on Render
1. Go to [dashboard.render.com](https://dashboard.render.com) and click **New + > Web Service**.
2. Connect your GitHub repository.
3. Configure settings:
   - **Name**: `kathi-junction` (or your chosen name)
   - **Environment**: `Node`
   - **Region**: Closest to you (e.g., Singapore, Frankfurt, or Oregon)
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Instance Type**: `Free`

### Step 3: Set Production Environment Variables
Under **Environment Variables**, add:

| Key | Value | Description |
| :--- | :--- | :--- |
| `NODE_ENV` | `production` | Enables Express production optimizations |
| `PORT` | `10000` | Render default port |
| `MONGO_URI` | `mongodb+srv://Soyuzpaul_2005:Soyuz2005@cluster0.lrquroz.mongodb.net/` | Your live MongoDB Atlas URI |
| `JWT_SECRET` | *(64-character random string or click generate)* | Used to sign JWT auth tokens |
| `ADMIN_EMAIL` | `yourname@yourdomain.com` | Your real admin email |
| `ADMIN_PASSWORD` | `YourStrongPasswordHere!` | Your real admin password |
| `CLIENT_URL` | `*` | Or your Render public domain |

### Step 4: Deploy & Verify
Click **Deploy Web Service**.
- Your public website will be live at: `https://kathi-junction.onrender.com/`
- Your Admin Dashboard will be live at: `https://kathi-junction.onrender.com/admin`
- Your Customer Login will work automatically with real MongoDB authentication!

---

## 5. Alternative Deployments

### Railway.app
1. Go to [railway.app](https://railway.app) and select **New Project > Deploy from GitHub repo**.
2. Add the environment variables from section 4 in the **Variables** tab.
3. Railway will run `npm install` and `npm start` automatically.

### Local Development / Self-Hosted VPS (PM2)
```bash
# Start backend in production daemon mode
cd backend
npm install
npm run setup-admin
npx pm2 start server.js --name "kjf-restaurant"
```
