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
npm run firebase:deploy:rules
npm run firebase:deploy:hosting
```

See [FIREBASE_SETUP.md](FIREBASE_SETUP.md) for Firebase Spark (Free Plan) configuration steps.
