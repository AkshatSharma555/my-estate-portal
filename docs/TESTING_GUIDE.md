# Testing Guide — Estate Portal 2.0

## 1. Test Stack

- **Backend (`backend/`):** `vitest` (`^4.1.12`), `supertest` (`^7.3.2`), `mongodb-memory-server` (`^12.0.0`, pinned to MongoDB `7.0.14` via `MONGOMS_VERSION=7.0.14` in `backend/vitest.config.js`).
- **Frontend (`frontend/`):** `vitest` (`^5.1.2`), `jsdom` (`^29.1.1`), `@testing-library/react` (`^16.3.3`), `@testing-library/jest-dom` (`^8.0.0`), `@testing-library/user-event` (`^14.6.15`).

---

## 2. Running Tests

### Backend
```powershell
cd backend
npm test          # Non-interactive CI / single run (vitest run)
npm run test:watch
```

### Frontend
```powershell
cd frontend
npm test          # Non-interactive CI / single run (vitest run)
npm run test:watch
npm run build     # Production bundle verification
npm run lint      # ESLint check
```

---

## 3. Isolation & Safety Rules

- `backend/vitest.config.js` forces `NODE_ENV=test` and `MONGOMS_VERSION=7.0.14`.
- `loadDotenvIfNeeded()` in `backend/src/config/index.js` automatically skips loading `backend/.env` when `NODE_ENV === "test"`, ensuring tests never read production MongoDB or Cloudinary credentials.
- Cloudinary helpers are mocked via `vi.mock("../src/utils/cloudinary.js", ...)` in backend integration tests; zero real uploads or deletions occur during test runs.
- Frontend tests mock `services/api.js` and `apiClient` methods; zero live backend or deployed API calls are made.
- Note on Windows binary compatibility: `mongodb-memory-server@12` defaults to MongoDB `8.2.x`, which exited with Windows code `3221225785` (`vc_redist` incompatibility). Pinning `7.0.14` runs cleanly and caches locally for fast subsequent runs.

---

## 4. Current Baseline Coverage (Batch 01A)

### Backend (`backend/tests/`)
- `tests/config.test.js` (8 tests): valid config loading/freezing, missing required vars (`ConfigValidationError` without secret leakage), invalid `PORT`/`NODE_ENV`/`MONGO_URI`/`DB_NAME`/wildcard `CORS_ORIGIN`, multi-origin CORS parsing, MongoDB URI path/query resolution, and DNS/auth/network/URI error classification.
- `tests/app.test.js` (7 tests): `createApp()` without DB side effects, `/api/v1/health` liveness (no secret exposure), `/api/v1/health/ready` `503` disconnected & `200` connected, `GET /api/v1/projects/all` empty & seeded states, `GET /api/v1/projects/:projectId`, and `401` rejection across protected routes.

### Frontend (`frontend/src/__tests__/`)
- `src/__tests__/api.test.js` (3 tests): `getAllProjects`, `getProjectById`, `submitInquiry`, and `loginAdmin` error propagation.
- `src/__tests__/themeAndAuth.test.jsx` (3 tests): `ThemeProvider` + `ThemeToggleButton` toggling & `localStorage` persistence; `ProtectedRoute` unauthenticated redirect & authenticated rendering.
- `src/__tests__/appRoutes.test.jsx` (3 tests): `<App />` rendering across `/`, `/projects` (filter buttons + mocked project card), and `/contact` (form fields + FAQ accordion toggle).

---

## 5. Pending Regression Tests (Scheduled for Batches 01B–01D)

- **Batch 01B:** Admin registration lockdown after first user, `timingSafeEqual` secret comparison, `GET /admins/me`, password complexity & `changeCurrentPassword` validation, rate limiting, security headers, and `AuthContext` refresh `401` race fix.
- **Batch 01C:** `PUT/PATCH /projects/:projectId`, Multer file-type/size limits + UUID filenames + temp dir creation, `createProject` missing `coverImage` safe handling (`coverImage?.[0]`), `secure_url`, rollback, and Cloudinary asset deletion on `deleteProject`.
- **Batch 01D:** `PATCH /inquiries/:inquiryId/status`, inquiry email regex & validation fixes, frontend 404 `*` route, mobile navbar drawer (`390px` overflow fix), and empty/error states.
