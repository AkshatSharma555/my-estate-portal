# Batch 01A Implementation Report — Runtime Stabilization, Environment, Dependencies & Testing Foundation

**Branch:** `fix/batch-01a-runtime-foundation`  
**Date:** 2026-12-16 / 2026-12-17

---

## 1. MongoDB Diagnostic Resolution

- **Root Cause Identified:** The Batch 00 `querySrv ENOTFOUND _mongodb._tcp.akshathomes.mbu94se.mongodb.net` error was a transient DNS/cluster reachability failure on `2026-12-09`. During Batch 01A diagnostics, SRV (`ac-z90bbyp-shard-00-00..02.mbu94se.mongodb.net:27017`) and TXT (`authSource=admin&replicaSet=atlas-v4iy7x-shard-0`) resolved via both default DNS and `8.8.8.8`, TCP `:27017` succeeded, and read-only `mongoose.connect` + `ping` succeeded against `db=jmm_homes` (`0` collections currently present).
- **Code Improvements:** Fixed `backend/src/db/index.js` so `MONGO_URI` paths and query strings (`?retryWrites=true&w=majority`) are parsed safely without corrupting the URI, added configurable `DB_NAME` (preserving `jmm_homes` default for backward compatibility), removed `process.exit(1)` from `connectDB()`, and added `classifyMongoError()` for sanitized startup diagnostics (`dns`, `auth`, `uri`, `network`).

---

## 2. Runtime, Environment & App Testability Changes

- **Node.js Standard:** Standardized on **Node.js 22 LTS (`>=22.12.0`)** in [`.nvmrc`](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/.nvmrc) and `"engines"` in both `package.json` files (local machine runs `v25.2.1`, which triggered `vitest@5` `EBADENGINE` warning excluding odd-numbered `v25`).
- **Centralized Config ([`backend/src/config/index.js`](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/backend/src/config/index.js)):** CWD-independent `dotenv` loading (skipped when `NODE_ENV=test`), `loadConfig()` validation with `ConfigValidationError` (variable names only, zero secret values), `parseCorsOrigins()` supporting comma-separated origins, and unified `ADMIN_REGISTRATION_SECRET` / `ACCESS_TOKEN_SECRET` reads in `admin.controller.js` and `auth.middleware.js`.
- **Testable App & Health ([`backend/src/app.js`](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/backend/src/app.js), [`backend/src/index.js`](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/backend/src/index.js)):** Exported `createApp()` without DB/server side effects, removed redundant `dotenv.config({ path: '../.env' })`, added `GET /api/v1/health` (liveness) and `GET /api/v1/health/ready` (DB readiness `200`/`503`), and added `SIGINT`/`SIGTERM` graceful shutdown.
- **Safe Templates & Docs:** Added [`backend/.env.example`](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/backend/.env.example) and [`frontend/.env.example`](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/frontend/.env.example), hardened [`.gitignore`](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/.gitignore), and removed unsafe example secrets from [`README.md`](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/README.md). *(Note: if the previously published README secret values were ever reused in an active `.env`, rotate them immediately.)*

---

## 3. Dependency Remediation Summary

*(Pre-existing uncommitted edits in `backend/package-lock.json`, `frontend/package-lock.json`, and `frontend/package.json` were approved by the product owner to be absorbed into Batch 01A's dependency updates.)*

- **Frontend:** Uninstalled unused `react-before-after-slider-component`, ran `npm audit fix` (no `--force`), and installed `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`. Vulnerabilities dropped from **26 total (2 critical, 15 high, 8 moderate, 1 low; 6 prod)** -> **0 vulnerabilities**.
- **Backend:** Ran `npm audit fix` (no `--force`), upgraded `mongoose` `^8.18.3` -> `^9.13.6` cleanly (after reviewing Mongoose 9 migration rules and updating the single `pre('save')` async hook in [`admin.model.js`](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/backend/src/models/admin.model.js) to drop the removed `next()` callback), and installed `vitest`, `supertest`, `mongodb-memory-server`. Vulnerabilities dropped from **11 total (3 critical, 7 high, 1 moderate; 8 prod)** -> **0 vulnerabilities**.

---

## 4. Verification Summary

- **Backend Tests (`npm test`):** **PASS** — 2 files, **15 tests passed** (`tests/config.test.js` 8, `tests/app.test.js` 7) using `MongoMemoryServer` `7.0.14` and mocked Cloudinary.
- **Frontend Tests (`npm test`):** **PASS** — 3 files, **9 tests passed** (`api.test.js` 3, `themeAndAuth.test.jsx` 3, `appRoutes.test.jsx` 3).
- **Frontend Build (`npm run build`):** **PASS** — 586 modules transformed cleanly (`767.07 kB` bundle size warning deferred to Batch 08 code splitting).
- **Frontend Lint (`npm run lint`):** **FAIL (baseline only)** — 19 errors, 1 warning (unchanged pre-existing Batch 00 issues; 0 new lint errors introduced).
- **Local API Endpoints:** `GET /api/v1/health` (`200`), `GET /api/v1/health/ready` (`200 connected`), `GET /api/v1/projects/all` (`200 { count: 0, data: [] }`).
- **Local Browser Verification (`http://localhost:5173` with `:8000` live):** Visited `/`, `/projects`, `/about`, and `/contact`; toggled theme `light -> dark -> light`; `0` console errors, `0` failed network requests, `GET /api/v1/projects/all` returned `200 OK`.
- **Deployed Site (`https://my-estate-portal.vercel.app/`):** Batch 00 baseline behavior unchanged (no production deployment performed in Batch 01A).
