# Security Audit (Updated — Batch 01A)

This audit covers code-level security findings across `backend/` and `frontend/`, plus dependency vulnerabilities (`npm audit`).

> **Batch 01A Remediations Completed:**
> - **SEC-03 (Resolved):** Backend & frontend `npm audit` vulnerabilities reduced to **0** (`mongoose` `^9.13.6` + `npm audit fix` + unused `react-before-after-slider-component` removed).
> - **SEC-10 / SEC-16 (Resolved):** Example secrets removed from `README.md`; `backend/.env.example` & `frontend/.env.example` added; `.gitignore` hardened for `.env.*`.
> - **SEC-14 (Resolved):** Redundant `dotenv` call in `app.js` removed; `config/index.js` validates env without secret leakage; `db/index.js` safely parses URI paths/queries and supports `DB_NAME`; `admin.controller.js` fails closed if `ADMIN_REGISTRATION_SECRET` is unset.
> - **Remaining Critical/High Items:** `SEC-01` (admin registration lockout), `SEC-04`–`SEC-08` (scheduled for **Batch 01B**), and `SEC-02`/`SEC-09` (scheduled for **Batch 01C**).

---

## Summary by Severity (Post-Batch 01A Remaining)

| Severity | Remaining | Resolved in 01A | Key Remaining Themes |
| :--- | :---: | :---: | :--- |
| **Critical** | 2 | 1 (`SEC-03`) | Unlimited admin registration (`SEC-01`), unrestricted Multer uploads (`SEC-02`) |
| **High** | 6 | 1 (dep CVEs) | Missing rate limits (`SEC-04`), `localStorage` JWT (`SEC-05`), password validation (`SEC-06`), missing central error/ObjectId validation (`SEC-07`), missing `helmet` (`SEC-08`), Cloudinary orphan cleanup (`SEC-09`) |
| **Medium** | 2 | 3 (`SEC-10`, `SEC-14`, `SEC-16` partial) | HTTP Cloudinary URLs (`SEC-11`), inquiry email regex + DNS MX (`SEC-12`), `AuthContext` `401` refresh race (`SEC-13`) |
| **Low** | 2 | 1 (`SEC-16`) | Verbose error messages (`SEC-15`), remaining unused UI files (`ProfileCard.jsx`, `sahil.png`, etc. -> Batch 02) |

---

## Detailed Findings

### Critical

1. **SEC-01 (Critical): Admin Registration Lockout Commented Out**
   - **Location:** [admin.controller.js](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/backend/src/controllers/admin.controller.js#L16-L21)
   - **Details:** The `if (adminCount > 0)` check has its `return res.status(403)...` commented out. Anyone who obtains `ADMIN_REGISTRATION_SECRET` (which is also weakly exemplified in `README.md`) can create arbitrary admin accounts indefinitely. Furthermore, if `ADMIN_REGISTRATION_SECRET` is unset (`undefined`) and a request omits `secretKey` (`undefined`), `undefined !== undefined` evaluates to `false`, allowing unauthenticated admin creation!
   - **Remediation:** Fail closed if `!process.env.ADMIN_REGISTRATION_SECRET`, enforce single-bootstrap or authenticated-admin-only invite creation, use `crypto.timingSafeEqual` for secret comparison, and disable public `/admin/register` once bootstrapped.

2. **SEC-02 (Critical): Unrestricted Multer File Uploads & Original Filename Collision/Traversal**
   - **Location:** [multer.middleware.js](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/backend/src/middlewares/multer.middleware.js#L3-L12)
   - **Details:** `multer({ storage })` defines no `limits` (no `fileSize` cap, allowing disk/memory exhaustion) and no `fileFilter` (any executable, HTML, SVG/XSS payload, or binary can be uploaded). `filename` uses `file.originalname` directly, causing filename collisions under concurrent uploads and potential path issues. Additionally, `./public/temp` does not exist in the local workspace (`Test-Path backend/public/temp === False`), causing uploads to fail with `ENOENT`.
   - **Remediation:** Enforce MIME + extension allowlist (`image/jpeg`, `image/png`, `image/webp`), enforce `limits: { fileSize: 5 * 1024 * 1024, files: 11 }`, generate UUID/crypto filenames, and ensure the temp directory exists via `fs.mkdirSync(..., { recursive: true })` or use `memoryStorage` + stream upload.

3. **SEC-03 (Critical): Known Critical & High Dependency Vulnerabilities**
   - **Locations:** [backend/package.json](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/backend/package.json), [frontend/package.json](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/frontend/package.json)
   - **Observed `npm audit` output:**
     - **Backend (total):** 11 vulnerabilities (1 moderate, 7 high, 3 critical); `--omit=dev`: 8 vulnerabilities (1 moderate, 4 high, 3 critical), including `mongodb` (critical SRV validation / timeout reply exposure via `mongoose`), `proxy-addr` (critical IP spoofing), `multer` (multiple high DoS CVEs), `body-parser` (high DoS), `path-to-regexp` (high ReDoS).
     - **Frontend (total):** 26 vulnerabilities (1 low, 8 moderate, 15 high, 2 critical); `--omit=dev`: 6 vulnerabilities (1 moderate, 4 high, 1 critical), including `swiper` (critical prototype pollution), `axios` (multiple high SSRF/prototype-pollution/DoS CVEs), `react-router` / `react-router-dom` (high XSS/open-redirect/DoS advisories), `cross-spawn` (critical in devDeps).
   - **Remediation:** Perform controlled, tested upgrades (`npm audit fix` with regression testing in Batch 01, never blind `--force`) and pin patched versions.

---

### High

4. **SEC-04 (High): Complete Absence of Rate Limiting & Brute-Force Protection**
   - **Locations:** [admin.routes.js](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/backend/src/routes/admin.routes.js), [inquiry.routes.js](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/backend/src/routes/inquiry.routes.js)
   - **Details:** No rate limiter (`express-rate-limit`) exists on `/api/v1/admins/login`, `/api/v1/admins/register`, `/api/v1/admins/change-password`, or `/api/v1/inquiries/submit`. Attackers can brute-force admin passwords, brute-force `ADMIN_REGISTRATION_SECRET`, or spam the inquiries collection.
   - **Remediation:** Add `express-rate-limit` (strict thresholds on auth endpoints, moderate thresholds on public inquiry submission and general API).

5. **SEC-05 (High): JWT Stored in `localStorage` Without Refresh/HttpOnly Cookie Flow**
   - **Location:** [AuthContext.jsx](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/frontend/src/context/AuthContext.jsx#L11-L21)
   - **Details:** Access tokens stored in `localStorage` are accessible to any JavaScript running in the origin (XSS exfiltration risk). There is also no `GET /me` verification endpoint, no token revocation/logout endpoint, and no refresh token mechanism.
   - **Remediation:** Migrate to `httpOnly`, `Secure`, `SameSite` cookies (with CSRF/origin protection) or short-lived access tokens + `httpOnly` refresh cookies, plus server-side session/logout verification.

6. **SEC-06 (High): Missing Password Strength Rules & Unvalidated `changeCurrentPassword`**
   - **Locations:** [admin.controller.js](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/backend/src/controllers/admin.controller.js#L12-L82), [admin.model.js](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/backend/src/models/admin.model.js#L16-L19)
   - **Details:** Neither `registerAdmin` nor `changeCurrentPassword` enforces password length or complexity. `changeCurrentPassword` does not check if `oldPassword` or `newPassword` are present (`!newPassword` could crash `bcrypt.hash` or store an empty hash if coerced) and explicitly passes `{ validateBeforeSave: false }`.
   - **Remediation:** Enforce strict schema/input validation (e.g., `zod` or `joi` + min 10–12 chars) on registration, login, and password change; remove `validateBeforeSave: false`.

7. **SEC-07 (High): Missing Input Validation, ObjectId Validation & Centralized Error Handling**
   - **Locations:** [app.js](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/backend/src/app.js), [project.controller.js](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/backend/src/controllers/project.controller.js), [inquiry.controller.js](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/backend/src/controllers/inquiry.controller.js)
   - **Details:**
     - `createProject` has no `try/catch` and accesses `req.files?.coverImage[0]?.path` (throws `TypeError` when `coverImage` is missing from `req.files`, leaking unhandled Express 5 error details).
     - `getProjectById`, `deleteProject`, `deleteInquiry` do not validate `mongoose.isValidObjectId`, returning 500 on malformed IDs and leaking `error.message` in `getProjectById`/`getAllProjects`.
     - No `express-mongo-sanitize` / query operator sanitization or request schema validation.
   - **Remediation:** Add centralized error middleware + 404 handler in `app.js`, validate ObjectIds and request bodies with `zod`, sanitize user inputs, and strip internal stack traces in production responses.

8. **SEC-08 (High): Missing Security Headers (`helmet`) & Rigid Single-Origin CORS**
   - **Location:** [app.js](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/backend/src/app.js#L11-L14)
   - **Details:** No `helmet` middleware for `X-Content-Type-Options`, `X-Frame-Options`, `Strict-Transport-Security`, CSP, etc. `CORS_ORIGIN` only supports a single string fallback to `http://localhost:5173`.
   - **Remediation:** Add `helmet()`, support an explicit allowlist of origins from env, and validate methods/headers.

9. **SEC-09 (High): Cloudinary Asset Orphaned on Project Deletion & Failed Create**
   - **Locations:** [project.controller.js](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/backend/src/controllers/project.controller.js#L16-L34,L67-L78), [cloudinary.js](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/backend/src/utils/cloudinary.js)
   - **Details:** `deleteProject` deletes the MongoDB document without calling `cloudinary.uploader.destroy`, leaking cloud storage assets permanently. `createProject` uploads `galleryImages` before verifying `coverImage` succeeded, and does not clean up uploaded Cloudinary assets if `Project.create()` fails.
   - **Remediation:** Store Cloudinary `public_id` alongside `secure_url`, implement `deleteFromCloudinary`, upload `coverImage` first, and roll back uploaded Cloudinary assets on failure or project deletion.

---

### Medium

10. **SEC-10 (Medium): Example Secrets Published in Public `README.md`**
    - **Location:** [README.md](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/README.md#L236-L239)
    - **Details:** `README.md` includes concrete example values (`ACCESS_TOKEN_SECRET=jmmhomesloginsupersecretkey`, `ADMIN_REGISTRATION_SECRET=AKSHAT-IS-THE-BEST-SECRET-2025`) which risk reuse in real deployments.
    - **Remediation:** Replace with unmistakable placeholders (`<generate-64-char-random-hex>`) and add `.env.example` files.

11. **SEC-11 (Medium): Non-HTTPS Cloudinary `url` Stored Instead of `secure_url`**
    - **Location:** [project.controller.js](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/backend/src/controllers/project.controller.js#L22,L32)
    - **Details:** Stores `uploadedImage.url` (`http://`) instead of `uploadedImage.secure_url` (`https://`), causing mixed-content warnings or insecure asset transport on HTTPS frontends.
    - **Remediation:** Store and serve `secure_url`.

12. **SEC-12 (Medium): Live DNS MX Lookup in Inquiry Schema & Overly Restrictive Email Regex**
    - **Location:** [inquiry.model.js](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/backend/src/models/inquiry.model.js#L22-L35)
    - **Details:** Every `POST /inquiries/submit` triggers an external `dns.resolveMx(domain)` call inside the Mongoose validator (latency/availability dependency and potential amplification/timeout vector), while the regex rejects TLDs longer than 4 chars (e.g., `.estate`, `.studio`).
    - **Remediation:** Replace with standard RFC-compliant email validation (`validator` / `zod`), optional async verification only if non-blocking, plus rate limiting/honeypot.

13. **SEC-13 (Medium): `AuthContext` Race Condition & Lack of Bearer Format Check**
    - **Locations:** [AuthContext.jsx](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/frontend/src/context/AuthContext.jsx#L13-L22), [auth.middleware.js](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/backend/src/middlewares/auth.middleware.js#L7)
    - **Details:** Setting `apiClient.defaults.headers.common['Authorization']` in parent `useEffect` happens *after* child `AdminDashboardPage` `useEffect` fires `getAllInquiries()`, causing a `401` and immediate forced `logout()` on dashboard page refresh. On the backend, `req.header("Authorization")?.replace("Bearer ", "")` doesn't enforce `Bearer ` prefix properly.
    - **Remediation:** Use an Axios request interceptor (or `httpOnly` cookies) instead of `useEffect` default header mutation; parse `Authorization` header strictly (`startsWith("Bearer ")`).

14. **SEC-14 (Medium): Redundant `dotenv` Path & Hardcoded DB Suffix**
    - **Locations:** [app.js](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/backend/src/app.js#L3-L4), [db/index.js](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/backend/src/db/index.js#L6)
    - **Details:** `app.js` loads `../.env` (0 vars injected in local run), and `db/index.js` appends `/jmm_homes` to `config.MONGO_URI`, which breaks if `MONGO_URI` already includes a database path or query string (`?retryWrites=true`).

---

### Low

15. **SEC-15 (Low): Error Message Leakage & Missing `NODE_ENV` Guard**
    - **Locations:** [project.controller.js](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/backend/src/controllers/project.controller.js#L50,L63), [auth.middleware.js](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/backend/src/middlewares/auth.middleware.js#L24)
    - **Details:** Raw `error.message` is returned to clients.
16. **SEC-16 (Low): Missing `.env.example` Files**
    - **Details:** No `.env.example` exists in `frontend/` or `backend/`, forcing developers to rely on `README.md`.
17. **SEC-17 (Low): Unused Dependencies & Orphaned Components**
    - **Details:** `react-before-after-slider-component`, `ProfileCard.jsx`, and unused image assets (`sahil.png`, `vedang.png`, `vishal.png`) inflate bundle/dependency surface.
