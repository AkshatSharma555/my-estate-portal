# Estate Portal 2.0 — Project Context

## 1. Overview

**Estate Portal 2.0** is an ongoing evolution of the existing `my-estate-portal` MERN application into a personal, production-grade real estate, architecture, construction, and home management platform.

| Field | Value |
| :--- | :--- |
| **Brand Name** | Akshat Estates |
| **Brand Owner** | Akshat Sharma |
| **Tagline** | *Designed for life. Built for tomorrow.* |
| **Industry** | Real Estate, Architecture, Construction & Home Management |
| **Product Version** | Estate Portal 2.0 |
| **Local Workspace** | `C:\Users\DELL\OneDrive\Desktop\coding\Full Stack Projects\my-estate-portal` |
| **GitHub Repository** | `https://github.com/AkshatSharma555/my-estate-portal` |
| **Deployed Frontend (Baseline)** | `https://my-estate-portal.vercel.app/` |
| **Operating System** | Windows (PowerShell 5.1) |

---

## 2. Technology Stack (Baseline)

### Frontend (`frontend/`)
- **Framework:** React `19.1.1` with Vite `7.1.7` (`package.json` specifies `^7.1.7`, lockfile resolves `7.2.7` in build output)
- **Styling:** Tailwind CSS `^3.4.17`, PostCSS `^8.5.6`, Autoprefixer `^10.4.21`
- **Routing:** `react-router-dom` `^7.9.3`
- **HTTP Client:** `axios` `^1.12.2`
- **Animations & Media:** `framer-motion` `^12.23.24`, `motion` `^12.23.22`, `gsap` `^3.13.0`, `@gsap/react` `^2.1.2`, `swiper` `^12.0.2`, `react-countup` `^6.5.3`, `ogl` `^1.0.11`
- **Utilities / UI:** `browser-image-compression` `^2.0.2`, `react-icons` `^5.5.0`, `react-before-after-slider-component` `^1.1.8` (installed, unused)

### Backend (`backend/`)
- **Runtime:** Node.js (`v25.2.1` verified locally; `npm` `11.20.0`)
- **Framework:** Express `^5.1.0` (`"type": "module"`)
- **Database:** MongoDB via Mongoose `^8.18.3`
- **Auth & Security:** `jsonwebtoken` `^9.0.2`, `bcryptjs` `^3.0.2`, `cors` `^2.8.5`
- **Uploads & Storage:** `multer` `^2.0.2`, `cloudinary` `^2.7.0`
- **Environment:** `dotenv` `^17.2.3`

---

## 3. Environment Configuration (Keys Only — Never Commit or Print Values)

### `frontend/.env`
- `VITE_BACKEND_URL` — Base URL of the backend API (default expected: `http://localhost:8000`)

### `backend/.env`
- `PORT` — HTTP server port (default fallback: `8000`)
- `MONGO_URI` — MongoDB connection string (code appends `/jmm_homes` in `backend/src/db/index.js`)
- `ACCESS_TOKEN_SECRET` — Secret used to sign/verify JWTs
- `ACCESS_TOKEN_EXPIRY` — JWT expiry duration (e.g., `1d`)
- `ADMIN_REGISTRATION_SECRET` — Shared secret required by `/api/v1/admins/register`
- `CLOUDINARY_CLOUD_NAME` — Cloudinary account cloud name
- `CLOUDINARY_API_KEY` — Cloudinary API key
- `CLOUDINARY_API_SECRET` — Cloudinary API secret
- `CORS_ORIGIN` — Allowed CORS origin (default fallback: `http://localhost:5173`)

---

## 4. Target Visual & Brand Direction (Future Batches)

- **Palette:**
  - Deep Forest Green: `#111C19`
  - Muted Champagne Gold: `#C4AA78`
  - Warm Ivory: `#F6F1E6`
  - Stone: `#E3DED5`
  - Charcoal: `#252525`
- **Typography:** Editorial pairing using `Playfair Display` + `Manrope` (or suitable alternatives)
- **Design Principles:** Generous whitespace, architectural imagery, purposeful animations, responsive light/dark themes, accessible components.
- **Content Integrity:** No fabricated addresses, phone numbers, emails, experience claims, testimonials, certifications, or completed projects. Concept/demo data must be explicitly labelled.

---

## 5. Working Rules & Batch Workflow

- Work proceeds in controlled batches (`Batch 00` through `Batch 09`) with explicit product-owner approval before each subsequent batch.
- Preserve existing functional features unless intentionally replaced; avoid unnecessary rewrites or paid dependencies.
- Never commit `.env` files or expose secrets in code, logs, screenshots, or docs.
- Never run destructive Git commands or destructive tests against production databases/Cloudinary.
- Keep `docs/` updated at the end of every batch so future agent sessions retain complete context.
