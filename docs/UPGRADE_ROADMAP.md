# Estate Portal 2.0 — Upgrade Roadmap

This dependency-aware roadmap sequences the upgrade from the Batch 00 baseline into **Estate Portal 2.0**. Security, error handling, CRUD completeness, and automated testing (**Batch 01**) precede brand redesign (**Batch 02**) and feature expansion (**Batches 03–07**).

> **Workflow Rule:** Each batch starts on a dedicated branch from the verified baseline, requires automated + browser verification, updates `docs/`, and awaits product-owner approval before proceeding.

---

## Batch 00 — Deep Audit & Baseline Testing (Current)
- **Objectives:** Verify Git/workspace state, audit full codebase, run baseline build/lint/security/browser checks, inventory rebranding and security gaps, and author persistent `docs/`.
- **Implementation Scope:** Audit-only; zero application code changes; create `docs/*.md`.
- **Dependencies:** None.
- **Expected Affected Modules:** `docs/` only.
- **Security Considerations:** Read-only audit; no secrets printed or committed; read-only inspection of deployed site.
- **Testing Requirements:** Frontend build, ESLint, `npm audit`, local/deployed browser checks across desktop/tablet/mobile viewports.
- **Acceptance Criteria:** All 10 `docs/` files created; all PASS/FAIL/BLOCKED/NOT RUN statuses accurately recorded.
- **Suggested Branch Name:** N/A (leave uncommitted on `main` for review per Batch 00 instructions).
- **Definition of Done:** Batch 00 report approved by product owner.

---

## Batch 01 — Core Stabilization, Security & Testing Foundation
- **Objectives:** Fix critical/high security gaps, repair broken core flows, complete basic Project/Inquiry CRUD, fix ESLint errors, and establish automated frontend + backend test suites.
- **Implementation Scope:**
  - Backend: Add centralized error handler & 404 handler (`app.js`), health check (`/api/v1/health`), `helmet`, `express-rate-limit`, `zod` request/ObjectId validation; fix `multer` (file type allowlist, size/count limits, UUID filenames, auto-create temp dir); fix `createProject` (`coverImage?.[0]`, `secure_url`, upload order & rollback); add `PUT/PATCH /api/v1/projects/:projectId` and `deleteFromCloudinary`; add `PATCH /api/v1/inquiries/:inquiryId/status` (using `isRead`/status); lock down `/admins/register` after first admin + add `GET /admins/me` + password policy; fix `dotenv` + configurable `DB_NAME`; update `README.md` example secrets & add `.env.example`.
  - Frontend: Fix `AuthContext` refresh `401` logout race condition (Axios interceptor + `/admins/me`); fix 19 ESLint errors + 1 warning; add dedicated `*` 404 page; wire Project Edit & Inquiry Read/Status toggle in Admin Dashboard; remove artificial `1500ms` delay & add empty/error states on `ProjectsPage` / `ProjectDetailPage`; controlled `npm audit fix` (never `--force`) verified by tests.
  - Testing: Set up backend tests (Node test runner or Vitest + Supertest + `mongodb-memory-server` with mocked Cloudinary) and frontend tests (Vitest + React Testing Library).
- **Dependencies:** Batch 00 approved; working local/Atlas MongoDB URI for integration verification (or `mongodb-memory-server` for tests).
- **Expected Affected Modules:** `backend/src/**`, `frontend/src/context/**`, `frontend/src/services/**`, `frontend/src/pages/**`, `frontend/src/components/admin/**`, `README.md`, `*.env.example`.
- **Security Considerations:** Lock down admin registration, enforce upload validation & limits, fix `validateBeforeSave: false`, sanitize inputs, add rate limiting & headers, remove example secrets from README.
- **Testing Requirements:** Backend API unit/integration tests for auth, projects CRUD, inquiries CRUD, upload validation; frontend component/auth tests; `npm run lint` (0 errors); `npm run build` pass; browser verification of CRUD + auth refresh.
- **Acceptance Criteria:** All Batch 01 tests pass; ESLint 0 errors; zero regression in existing flows; Cloudinary cleanup verified on project delete.
- **Suggested Branch Name:** `feat/batch-01-core-stabilization-security`
- **Definition of Done:** Diff reviewed, tests & build green, browser checks passed at 1440/768/390px, `docs/` updated, PR opened.

---

## Batch 02 — Complete Rebranding & Architectural Design System
- **Objectives:** Purge all JMM Homes / Vipul Mhatre branding, adopt Akshat Estates identity (`#111C19`, `#C4AA78`, `#F6F1E6`, `#E3DED5`, `#252525`, `Playfair Display` + `Manrope`), and build a reusable UI component library.
- **Implementation Scope:**
  - Replace `index.html` title/fonts/meta/favicon, `public/logo.svg`, Header, Footer, Admin auth/dashboard branding.
  - Delete `Mhatre.jpg` and unused legacy assets (`sahil.png`, `vedang.png`, `vishal.png`, `ProfileCard.*`, unused `react-before-after-slider-component`).
  - Configure Tailwind design tokens, typography scale, light/dark surface tokens, accessible focus states, mobile hamburger drawer in `Header`, and fix `AnimatedPage`/`MainLayout` mount-remount flicker.
  - Build reusable primitives (Button, Card, Badge, Modal, Input, Select, EmptyState, Alert, SectionHeading).
- **Dependencies:** Batch 01.
- **Expected Affected Modules:** `frontend/index.html`, `frontend/tailwind.config.js`, `frontend/src/index.css`, `frontend/src/components/**`, `frontend/src/layouts/**`, `frontend/src/assets/**`.
- **Security Considerations:** Ensure no broken external font/CDN CSP violations and preserve accessible contrast ratios (`>= 4.5:1`) in both light and dark modes.
- **Testing Requirements:** Component tests for theme toggle, responsive header drawer, design system primitives; visual browser verification across 1440/768/390px in both light & dark themes.
- **Acceptance Criteria:** Zero remaining references to `JMM` / `Mhatre` / `Vipul` in active codebase; WCAG AA contrast verified; zero horizontal overflow on mobile.
- **Suggested Branch Name:** `feat/batch-02-rebrand-design-system`
- **Definition of Done:** Clean grep for legacy brand strings, tests & lint green, light/dark desktop & mobile screenshots verified, `docs/` updated.

---

## Batch 03 — Premium Landing Page & Public Pages
- **Objectives:** Redesign public pages for Akshat Estates, add Services & Consultation page, upgrade property discovery (filters, search, favourites, comparison), and eliminate fabricated business claims.
- **Implementation Scope:**
  - Sub-batch 03A (Public Showcase): Redesign `HomePage`, `AboutPage` (Akshat Sharma profile + explicitly labelled concept story/metrics until authentic copy is supplied), `ContactPage` (no JMM map/phone), and add `ServicesPage` (Architecture, Construction, Turnkey, Home Management).
  - Sub-batch 03B (Property Discovery): Advanced search & multi-filter (`category`, `status`, `location`, price/area range, sort), `ProjectDetailPage` (`timeline`, specs, inquiry CTA), Property Favourites (`localStorage` + future user sync), and Side-by-Side Comparison drawer/page.
- **Dependencies:** Batch 02 (and API filter query support from backend).
- **Expected Affected Modules:** `frontend/src/pages/**`, `frontend/src/components/home/**`, `backend/src/controllers/project.controller.js`.
- **Security Considerations:** Sanitize search/filter query params (`$regex` ReDoS prevention via escaped strings); validate inquiry form & add spam protection.
- **Testing Requirements:** Tests for search/filter, favourites, comparison state, and inquiry submission; browser E2E checks across mobile/tablet/desktop.
- **Acceptance Criteria:** All public pages cohesive in light/dark themes; mobile responsive `RollingGallery`; explicit concept labels on demo copy.
- **Suggested Branch Name:** `feat/batch-03-public-pages-discovery`
- **Definition of Done:** Tests/build/lint pass, mobile + desktop screenshots reviewed, `docs/` updated.

---

## Batch 04 — Advanced Property Management & Site Visits
- **Objectives:** Expand the Project data model and Admin/Public workflows with rich real-estate & construction data, milestones, floor plans, and site-visit scheduling.
- **Implementation Scope:**
  - Sub-batch 04A (Rich Project Schema & Workflow): Draft/Publish/Archive lifecycle (`visibility`), slug/SEO metadata, specifications (plot/built-up area, bedrooms/typology, budget/price range, RERA/concept flag), amenities, floor plan uploads, and selective gallery image edit/delete.
  - Sub-batch 04B (Milestones & Site Visits): Construction milestones & progress percentage timeline on `ProjectDetailPage`; `SiteVisit` model + public booking form + admin schedule view.
- **Dependencies:** Batch 03.
- **Expected Affected Modules:** `backend/src/models/project.model.js`, new `siteVisit.model.js`, `project.controller.js`, `ProjectDetailPage.jsx`, `ProjectManager.jsx`.
- **Security Considerations:** Hide `draft`/`archived` projects from public `GET` routes; enforce upload limits on floor plans; rate-limit site-visit bookings; prevent PII leakage on public endpoints.
- **Testing Requirements:** Integration tests for draft/publish visibility, milestone updates, selective Cloudinary image deletion, and site-visit booking validation.
- **Acceptance Criteria:** Admin can create, edit, draft/publish, manage milestones & gallery images, and manage site-visit requests; public only sees published projects.
- **Suggested Branch Name:** `feat/batch-04-property-lifecycle-visits`
- **Definition of Done:** Full test suite green, browser verification of project edit & site-visit flow, `docs/` updated.

---

## Batch 05 — Admin Dashboard, CRM & Content Management
- **Objectives:** Transform the minimal admin panel into an operational Studio Console with analytics, lead CRM, CSV export, and CMS controls.
- **Implementation Scope:**
  - Sub-batch 05A (Analytics & Lead CRM): Dashboard KPI cards & charts (projects by status, inquiry trends), Inquiry CRM workflow (`New`, `Contacted`, `Qualified`, `Site Visit`, `Closed`), internal admin notes, follow-up dates, search/filter, and safe CSV export (formula-injection escaped).
  - Sub-batch 05B (Site Content CMS): `SiteContent` model & admin editor for hero copy, services, FAQs, contact details, and studio highlights without code deploys.
- **Dependencies:** Batch 04.
- **Expected Affected Modules:** `backend/src/models/**`, `admin/inquiry/content` routes & controllers, `frontend/src/pages/AdminDashboardPage.jsx`, `frontend/src/components/admin/**`.
- **Security Considerations:** Strict admin RBAC on all CRM/CMS routes; sanitize CSV export cells against `=`, `+`, `-`, `@` spreadsheet injection; audit log for admin actions.
- **Testing Requirements:** API tests for CRM status transitions, CSV export escaping, CMS read/update; UI tests for dashboard tabs.
- **Acceptance Criteria:** Admin can manage leads end-to-end, export inquiries safely, and update public site content dynamically.
- **Suggested Branch Name:** `feat/batch-05-admin-crm-cms`
- **Definition of Done:** Tests/lint/build pass, browser verification of CRM & CMS, `docs/` updated.

---

## Batch 06 — Customer Portal & Home Management
- **Objectives:** Introduce authenticated customer accounts (strictly separated from admin RBAC) for homeowner project tracking, maintenance/snag requests, and document access.
- **Implementation Scope:**
  - Sub-batch 06A (Customer Auth & RBAC): `User` / `Customer` auth model (`role: 'customer' | 'admin'`), registration/login, `httpOnly` refresh/access cookie upgrade, account profile, and role-based route guards.
  - Sub-batch 06B (Homeowner Dashboard & Document Vault): Link customer accounts to assigned projects/units, view live construction milestones & updates, submit support/snag requests, and access/upload project documents securely.
- **Dependencies:** Batch 05.
- **Expected Affected Modules:** `backend/src/models/user.model.js`, `document.model.js`, `auth.middleware.js`, `frontend/src/pages/Customer*.jsx`, `AuthContext.jsx`.
- **Security Considerations:** Prevent horizontal privilege escalation (IDOR — customers can ONLY view their own assigned projects/documents); signed/authenticated document access; CSRF protection if using cookies.
- **Testing Requirements:** Security tests verifying customer cannot access admin routes or another customer's documents/projects; auth flow E2E tests.
- **Acceptance Criteria:** Customer can sign up, log in, view assigned project progress, and download authorized documents.
- **Suggested Branch Name:** `feat/batch-06-customer-portal`
- **Definition of Done:** RBAC/IDOR tests pass, browser verification of customer + admin isolation, `docs/` updated.

---

## Batch 07 — Smart Tools & Optional AI Features
- **Objectives:** Add high-utility real-estate calculators and optional AI-assisted property discovery/Q&A with zero hard dependency on paid APIs.
- **Implementation Scope:**
  - Home Loan EMI Calculator (principal, rate, tenure, amortization breakdown, interactive charts).
  - Construction Cost Estimator (area, finish tier, location factor, itemized estimate with clear disclaimer).
  - Property Discovery Assistant & Project Q&A: Local keyword/attribute matching & structured project Q&A fallback by default; optional pluggable LLM adapter when an API key is configured server-side.
- **Dependencies:** Batch 03 / Batch 04.
- **Expected Affected Modules:** `frontend/src/pages/ToolsPage.jsx` (or dedicated calculator/assistant components), optional `backend/src/routes/assistant.routes.js`.
- **Security Considerations:** Rate-limit assistant endpoint, prevent prompt injection from modifying DB, never expose LLM keys to frontend, clearly label estimates as indicative.
- **Testing Requirements:** Unit tests for EMI & cost estimation formulas, fallback discovery tests without API key, UI responsiveness tests.
- **Acceptance Criteria:** Calculators produce verified math; assistant works cleanly offline/without paid API key.
- **Suggested Branch Name:** `feat/batch-07-calculators-assistant`
- **Definition of Done:** Math & fallback tests green, browser tested on mobile/desktop, `docs/` updated.

---

## Batch 08 — Production Quality Assurance
- **Objectives:** Harden performance, accessibility, SEO, cross-browser reliability, and end-to-end test coverage across the entire platform.
- **Implementation Scope:**
  - Code-split routes (`React.lazy` + `ManualChunks`) to eliminate the 735 kB JS bundle warning.
  - Lighthouse / Web Vitals optimization (responsive Cloudinary `f_auto,q_auto`, lazy images, preconnects).
  - Full WCAG 2.1 AA accessibility pass (keyboard nav, focus rings, ARIA labels, contrast, reduced-motion support).
  - Dynamic SEO metadata (`title`, Open Graph, `sitemap.xml`, `robots.txt`, JSON-LD).
  - Playwright E2E test suite covering critical public, admin, and customer journeys.
- **Dependencies:** Batches 01–07.
- **Expected Affected Modules:** `frontend/src/**`, `frontend/vite.config.js`, `e2e/`.
- **Security Considerations:** Final dependency audit, CSP/security header verification, negative authorization/validation fuzz checks.
- **Testing Requirements:** Full unit + integration + E2E suite, Lighthouse audit, 1440/768/390px visual regression check.
- **Acceptance Criteria:** 0 console/network errors, JS initial bundle split below threshold, E2E suite 100% passing.
- **Suggested Branch Name:** `chore/batch-08-production-qa`
- **Definition of Done:** QA sign-off report in `docs/`, all automated gates green.

---

## Batch 09 — DevOps, CI/CD & Production Deployment
- **Objectives:** Automate CI/CD pipelines, harden production hosting/database/storage configs, and publish operational runbooks.
- **Implementation Scope:**
  - GitHub Actions CI workflow (lint, unit/integration tests, production build, dependency audit check).
  - Production deployment configs (Vercel SPA rewrite rules for `react-router-dom` so direct URL refreshes don't 404, backend Render/Railway/container config, health checks, structured logging).
  - Backup/restore, secret rotation, and incident response runbooks (`docs/OPERATIONS.md`).
- **Dependencies:** Batch 08.
- **Expected Affected Modules:** `.github/workflows/**`, `frontend/vercel.json`, `backend/` deployment config, `docs/`.
- **Security Considerations:** Separate staging vs. production secrets/DB/Cloudinary folders; least-privilege DB user; zero secrets in repo or CI logs.
- **Testing Requirements:** CI pipeline dry-run on PR; post-deploy smoke test against staging/production URLs (read-only + health check).
- **Acceptance Criteria:** Automated CI passes on PRs; SPA deep links work on Vercel; health endpoint verified.
- **Suggested Branch Name:** `chore/batch-09-devops-deployment`
- **Definition of Done:** CI green, deployment & rollback runbooks documented, product-owner final approval.
