# Baseline Quality & Browser Test Report (Batch 00)

**Audit Date:** 2026-12-09  
**Environment:** Windows, Node.js `v25.2.1`, npm `11.20.0`, PowerShell 5.1

---

## 1. Automated Build, Lint, Test & Security Checks (Tasks D & E)

| Check | Scope | Command | Result | Details |
| :--- | :--- | :--- | :---: | :--- |
| **Frontend Production Build** | `frontend/` | `npm run build` (`vite build`) | **PASS (with warning)** | Exit `0` in `11.98s`. Built 577 modules. Chunk warning: `dist/assets/index-J4qVqoAg.js` is `735.86 kB` (`251.52 kB` gzip), `dist/assets/Mhatre-DWh90g5x.jpg` `150.68 kB`. |
| **Frontend ESLint** | `frontend/` | `npm run lint` (`eslint .`) | **FAIL** | Exit `1`. **20 problems (19 errors, 1 warning):** unused `motion` imports (8 files), unused `error`/`err`/`_` vars (5 files), unused `admin`/`setAdmin` (`AuthContext.jsx`), `react-refresh/only-export-components` (`AuthContext.jsx`, `ThemeContext.jsx`), `react-hooks/exhaustive-deps` (`RollingGallery.jsx`). |
| **Frontend Automated Tests** | `frontend/` | — | **NOT RUN (Missing)** | No test script, test runner, or test files exist in `frontend/`. |
| **Backend Automated Tests** | `backend/` | — | **NOT RUN (Missing)** | No test script, test runner, or test files exist in `backend/`. |
| **Frontend Dependency Audit** | `frontend/` | `npm audit` / `npm audit --omit=dev` | **FAIL (Vulns Found)** | Full: **26 vulnerabilities** (1 low, 8 moderate, 15 high, 2 critical). Prod (`--omit=dev`): **6 vulnerabilities** (1 moderate, 4 high, 1 critical — `swiper`, `axios`, `react-router-dom`, `follow-redirects`). |
| **Backend Dependency Audit** | `backend/` | `npm audit` / `npm audit --omit=dev` | **FAIL (Vulns Found)** | Full: **11 vulnerabilities** (1 moderate, 7 high, 3 critical). Prod (`--omit=dev`): **8 vulnerabilities** (1 moderate, 4 high, 3 critical — `mongodb`/`mongoose`, `proxy-addr`, `multer`, `body-parser`, `path-to-regexp`, `qs`). |
| **Backend Startup Verification** | `backend/` | `npm start` (`node src/index.js`) | **FAIL (DB Unreachable)** | Exit `1`. `.env` injected 9 vars, then MongoDB connection failed with `Error: querySrv ENOTFOUND _mongodb._tcp.akshathomes.mbu94se.mongodb.net` (`Resolve-DnsName google.com` succeeded, confirming Atlas SRV record is unavailable). |
| **Safe API Smoke Tests** | `backend/` | — | **BLOCKED** | Blocked because backend server exited on startup due to unreachable MongoDB cluster. |
| **Frontend Dev Server** | `frontend/` | `npm run dev` (`vite`) | **PASS** | Started cleanly at `http://localhost:5173/` (`VITE v7.2.7 ready in 506 ms`). |

---

## 2. Browser Verification — Local Frontend (`http://localhost:5173`) (Task F)

*Note: Backend on `:8000` was down during this run; checks reflect frontend behavior under API failure.*

| Scenario | Viewport(s) | Result | Observed Behavior |
| :--- | :--- | :---: | :--- |
| **Desktop & Tablet Layout** | `1440x900`, `768x1024` | **PASS** | `0` horizontal overflow (`maxRight <= 1432px` on 1440, `<= 760px` on 768). |
| **Mobile Layout & Overflow** | `390x844` | **FAIL** | **Horizontal overflow on all public pages** (`maxRight = 523.19px > 390px`). Navbar links do not collapse; `Contact` and `ThemeToggleButton` overflow offscreen right. |
| **Homepage (`/`)** | `1440x900`, `768x1024`, `390x844` | **PARTIAL / FAIL** | Hero, counters, testimonials, CTA, and footer render. Spotlight renders empty grey box; Featured Projects renders empty section with no error/empty-state UI. Console logs 2 failed fetch errors. |
| **About Page (`/about`)** | `1440x900`, `768x1024`, `390x844` | **PASS (with caveats)** | Hero & Vipul Mhatre section render (`Mhatre.jpg` loaded, `384x287.74px`). Lower sections use `whileInView` (`opacity: 0` until scrolled). |
| **Projects Page (`/projects`)** | `1440x900`, `768x1024`, `390x844` | **PARTIAL / FAIL** | Filter buttons & Sort select work interactively; shows 6 `SkeletonCard`s initially, then empty area (`0` cards, `0` gallery items, no empty/error message). |
| **Project Detail (`/projects/:id`)** | — | **BLOCKED** | Could not open a live project because backend/DB was unreachable and no projects loaded. |
| **Contact Page (`/contact`)** | `1440x900`, `768x1024`, `390x844` | **PASS (Read-Only)** | Form fields, legacy JMM contact details, Google Maps `<iframe>` (`464x150px`), and 4 FAQ accordions render; accordion expand/collapse verified. Form not submitted. |
| **Theme Switching** | `1440x900` | **PASS** | `html` class switches `light` <-> `dark` cleanly with readable contrast. |
| **Admin Login & Register** | `1440x900` | **PASS (UI Only)** | `/admin/login` and `/admin/register` render cleanly; interactive auth flows **BLOCKED** (no safe test credentials & backend DB unreachable). |
| **Protected Admin Route** | `1440x900` | **PASS** | Unauthenticated visit to `/admin/dashboard` redirects to `/`. |
| **Invalid Route (`/nonexistent-page`)** | `1440x900` | **FAIL** | Renders completely blank white screen (`body` empty except floating scroll button). |
| **Broken Images** | All visited | **PASS** | `0` broken images (`Mhatre.jpg` loaded; no project images rendered). |

---

## 3. Browser Verification — Deployed Site (`https://my-estate-portal.vercel.app/`) (Strictly Read-Only)

| Scenario | Result | Observed Behavior |
| :--- | :---: | :--- |
| **Homepage (`/`)** | **PASS (UI) / FAIL (Data)** | HTTP `200`. Same layout as local; `0` project cards loaded from backend API; Spotlight remains empty placeholder. |
| **Mobile Responsive (`390x844`)** | **FAIL** | Same header horizontal overflow (`maxRight = 523px > 390px`). |
| **Client-Side Nav (`/about`, `/projects`, `/contact`, `/admin/*`)** | **PARTIAL** | Client-side navigation via links works. `/projects` shows 6 `SkeletonCard`s then `0` cards and `0` images (no project detail page accessible -> **BLOCKED**). `/contact` accordions & map work. Theme toggle works. |
| **Direct URL / Refresh on Subroutes** | **FAIL (Critical)** | Direct `GET` to `/projects`, `/about`, `/admin/dashboard`, and `/nonexistent-page` returns Vercel **`404: NOT_FOUND`** (`x-vercel-error: NOT_FOUND`), missing SPA rewrite config. |

---

## 4. Saved Baseline Screenshot Evidence

- Host-verified browser session screenshot (`https://my-estate-portal.vercel.app/admin/register`, dark theme): [baseline-deployed-admin-register.png](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/docs/screenshots/baseline-deployed-admin-register.png)
