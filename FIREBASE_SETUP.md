# Firebase Spark (Free Plan) Setup — Bella Beauty Salon

This website is ready to run **100% on Firebase's Free Spark Plan (₹0, no credit card needed)**.

## What's Included on the Free Plan
| Service | Free Quota (Spark Plan) | Used For |
| --- | --- | --- |
| **Firebase Hosting** | 10 GB storage · ~10 GB/month transfer · Free SSL | Public website, `/review/` OG preview page, custom domain |
| **Firebase Authentication** | 50,000 MAU free (Email/Password & Google) | Salon Desk (`/login/`) staff sign-in & password reset |
| **Cloud Firestore (Standard)** | 1 GiB storage · 50K reads/day · 20K writes/day | Live Customers, Appointments, Bills, `reviewSent`, `bookingEnquiries` |
| **Firebase Analytics** | Unlimited & free | Page views, booking previews, WhatsApp clicks, bills created |

> **Spark Plan Limits to Avoid (require Blaze plan):**
> - **Cloud Functions** (not needed — all billing & WhatsApp logic runs client-side).
> - **Phone SMS Auth** (use Email/Password or Google Sign-In instead).
> - **Cloud Storage** (keep salon images inside `public/` on Hosting's free 10 GB CDN).

---

## 5-Minute Live Setup Steps

### 1. Create a Free Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/) and click **Add project** (keep the **Spark / Free plan**).
2. Enable **Google Analytics** when asked (free).
3. Click the **Web (`</>`)** icon to register a web app and copy the `firebaseConfig` values.

### 2. Enable Free Auth Providers
In **Authentication → Sign-in method**:
- Enable **Email/Password**
- Enable **Google**
- In **Authentication → Settings → Authorized domains**, ensure `localhost` and your live domain are listed (without `https://` or port numbers).

### 3. Create Cloud Firestore (Standard Edition)
In **Firestore Database → Create database**:
- Choose **Standard edition** (required for Spark free tier).
- Pick the closest region (e.g. `asia-south1` — Mumbai).
- Start in **Production mode** (our `firestore.rules` will lock it down properly).

### 4. Seed Your First Owner Account
1. In **Authentication → Users**, create your owner account (e.g., `owner@bellabeauty.in`) and copy its **UID**.
2. In **Firestore Database**, create collection `staff` → document ID = **that UID**, with fields:
   - `email` (string): `"owner@bellabeauty.in"`
   - `name` (string): `"Sudha"`
   - `role` (string): `"owner"`
   - `active` (boolean): `true`
   - `createdAt` (timestamp): current time

### 5. Configure Local Environment & Deploy
```bash
cp .env.example .env
# Fill in all VITE_FIREBASE_* values from Step 1

cp .firebaserc.example .firebaserc
# Replace "your-firebase-project-id" with your real Firebase Project ID

npx -y firebase-tools@latest login
npm run firebase:deploy:rules
npm run firebase:deploy:hosting
```

### 6. After Deploying to Your Live Domain (Open Graph Review Card)
1. In `public/review/index.html`, change `og:image` and `twitter:image` from `/og-review.jpg` to `https://<your-domain>/og-review.jpg`.
2. In `src/data/gallery.ts`, update `SALON_GOOGLE_REVIEW_URL` to `https://<your-domain>/review/` so WhatsApp shows the **custom Bella Beauty photo & star card** while redirecting customers straight to Google Reviews.
3. Re-run `npm run firebase:deploy:hosting`.

---

## Local Emulators (Zero Quota Testing)
Set `VITE_USE_FIREBASE_EMULATORS=true` in `.env`, then run:
```bash
npm run firebase:emulators
```
- Hosting: `http://localhost:5000`
- Emulator UI: `http://localhost:4000`
- Auth: `localhost:9099` · Firestore: `localhost:8080`
