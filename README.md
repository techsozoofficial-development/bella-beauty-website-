# bella-beauty-website-

Bella Beauty Salon website & Salon Desk dashboard (Srirangam, Trichy) built with **React 19, TypeScript, Tailwind CSS v4, Vite, and Firebase (Spark Free Plan)**.

## Features
- Public multi-page site (`Home`, `Services`, `Memberships`, `About`, `Gallery`, `Contact`) with guided website tour & instant WhatsApp booking
- Branded Open Graph Google Review preview page (`/review/` + `/og-review.jpg`)
- Staff Salon Desk (`/login/`) with Firebase Authentication & Cloud Firestore real-time sync
- Dynamic **Digital Membership Card Generator** (`Silver 10%`, `Gold 15%`, `Platinum 20%`) with exact `1536×1024` PNG/PDF export, Tamil + English name support, atomic sequential ID allocation, and WhatsApp sharing
- Makeup services excluded from membership & special offer discounts across billing and website policy

## Scripts
```bash
npm run dev
npm run typecheck
npm run build
npm run preview
npm run firebase:emulators
npm run firebase:deploy:rules
npm run firebase:deploy:hosting
npm run firebase:deploy
```

## Firebase Status & Pending Checklist

> Last checked locally against code & config (no remote Firebase deploy or live console inspection was run). Never commit `.env` or `.firebaserc` values.

### Ready / Fixed Locally
- [x] **Local config files present & consistent**: `.env` (all 7 `VITE_FIREBASE_*` keys populated, no placeholders, `VITE_USE_FIREBASE_EMULATORS=false`), `.firebaserc` (default project matches `VITE_FIREBASE_PROJECT_ID`, `authDomain` matches `projectId`, `storageBucket` suffix valid)
- [x] **Git hygiene**: `.gitignore` excludes `.env`, `.env.*` (except `.env.example`), `.firebaserc`, `.firebase`, and debug logs
- [x] **`firebase.json` formatted & valid JSON**: Cleanly indented `"site": "bella-beauty-salon-srirangam"`, Hosting points to `dist` with SPA rewrites, security headers, and emulator ports; `firestore.indexes.json` (`indexes: []`) is sufficient because queries only use `limit(...)` without `where()`/`orderBy()`
- [x] **Static assets present**: `public/og-review.jpg`, `public/logo.png`, `public/review/index.html`, and `public/cards/{silver,gold,platinum}-template.jpg`
- [x] **Client Firestore payloads match rules schema**: `staff`, `customers`, `appointments`, `bills`, `bookingEnquiries`, `memberships`, and `membershipCounters` (`runTransaction` atomic increment)
- [x] **`firestore.rules` fixed & hardened locally**:
  - `data.service` → `data['service']` on line 205 inside `isValidAppointment(data)` (fixes parser error at `205:40` / `332:5` present in `HEAD:firestore.rules`)
  - Strengthened `isValidBookingEnquiryFields` with regex/format checks for `phone` (`^[0-9+\-\s]{7,20}$`), `date` (`''` or `YYYY-MM-DD`), and `time` (`''` or `HH:MM`)
  - Offline static audit passed (0 grammar reserved-keyword dot hits, balanced delimiters, all semicolons present, all 8 regexes compile cleanly)
- [x] **Booking submission fixes (`src/components/BookingModal.tsx`)**:
  - Enforced 30-service selection cap in UI (prevents silent truncation)
  - Deduplicated repeated identical submissions (Edit → Preview without changes won't create duplicate docs)
  - Logged Firestore write failures via `console.warn` instead of silently swallowing (WhatsApp flow stays non-blocking)
- [x] **Salon Desk `Enquiries` tab added (`/login/`)**: Staff can now view, search, reply on WhatsApp, and delete `bookingEnquiries` live (`DeskEnquiries.tsx`, `DeskSidebar.tsx`, `LoginDeskPage.tsx`, `firestoreDesk.ts`, `types.ts`)
- [x] **TypeScript & production build passing**: `npm run typecheck` and `npm run build` exited with `0` (`dist/` rebuilt)
- [x] **Spark-plan setup**: No Cloud Functions, Phone SMS Auth, or Cloud Storage required; `persistentLocalCache` enabled in `src/lib/firebase.ts`

### Manual Steps You Need to Do
1. **Validate `firestore.rules` with the official compiler/emulator** (local `firebase` binary & cached emulator jar are not installed offline):
   - Set `VITE_USE_FIREBASE_EMULATORS=true` temporarily and run `npm run firebase:emulators`, **or** dry-run with `firebase deploy --only firestore:rules --dry-run`
2. **Verify Firebase Console settings**:
   - **Authentication → Sign-in method**: Confirm **Email/Password** and **Google** providers are enabled
   - **Authentication → Settings → Authorized domains**: Confirm `localhost`, `<project>.web.app`, `<project>.firebaseapp.com`, and any custom domain are listed
   - **Firestore Database**: Confirm **Standard edition** database exists (e.g., `asia-south1`)
   - **Seed first owner staff doc**: Confirm `staff/{OWNER_AUTH_UID}` has `email` (string), `role: "owner"`, `active: true` (optional `name` string & `createdAt` timestamp)
   - **Hosting site**: Confirm `"site": "bella-beauty-salon-srirangam"` in `firebase.json` exists in your Firebase project
3. **Deploy to Firebase** (once verified above):
   - `npm run firebase:deploy:rules` (pushes the `data['service']` fix + hardened `bookingEnquiries` rules)
   - `npm run firebase:deploy:hosting` (rebuilds & publishes `dist/` including the new Desk **Enquiries** tab)
4. **Update live Review Card URLs (after you know the final live domain)**:
   - `public/review/index.html`: change `og:image` and `twitter:image` from `/og-review.jpg` to `https://<your-domain>/og-review.jpg`
   - `src/data/gallery.ts`: change `SALON_GOOGLE_REVIEW_URL` from the direct `g.page` URL to `https://<your-domain>/review/`
   - Re-run `npm run firebase:deploy:hosting`
5. **Test live end-to-end & commit changes**:
   - Test staff login (Email/Password & Google), unauthorized account rejection, customer/appointment/bill/membership flows, and a public booking enquiry appearing under Desk → **Enquiries**
   - Commit updated local files (`firestore.rules`, `firebase.json`, `README.md`, `src/...`, and `dist/` if tracked)

### Future Optional Hardening
- [ ] **App Check / CAPTCHA**: Enable Firebase App Check (requires Console setup + reCAPTCHA site key) to deter spam on unauthenticated `bookingEnquiries` creates
- [ ] **Non-index doc IDs & transactional bill numbering**: `customers`/`appointments` currently use array indices (`limit(500)`) and `bills` use `billCount + 1`; migrate only with a planned data migration if scaling past 500 records or supporting heavy concurrent desk edits
- [ ] **Per-element list validation in rules**: CEL has no loops, so `bookingEnquiries.services` validates only `services[0]` length unless switched to explicit element checks or Cloud Functions (Blaze)

See [FIREBASE_SETUP.md](FIREBASE_SETUP.md) for Firebase Spark (Free Plan) configuration steps.
