# Product Features — Current vs. Estate Portal 2.0 Target Scope

## 1. Existing Functionality Inventory (Baseline)

| Feature Area | Status | Notes / Limitations |
| :--- | :--- | :--- |
| **Landing Page** | Implemented | Hero with GSAP `SplitText`, `Counter`, Swiper `ProjectSpotlight` (top 4 projects), `FeaturedProjects` CSS marquee (top 6), `Testimonials` Swiper. Contains legacy JMM branding & hardcoded unverified stats/testimonials. |
| **About Page** | Implemented | Founder spotlight, Mission & Vision, Timeline, Stats, Core Values, Testimonials. Contains Vipul Mhatre / JMM Homes content & inconsistent stats vs. Hero. |
| **Projects Listing** | Implemented | Category filter (`All`, `Residential`, `Commercial`), sort (`Default`, `Newest`, `Status`), 3D `RollingGallery`, `SkeletonCard` loading (with artificial `1500ms` delay). No empty state or error banner. |
| **Project Detail Page** | Implemented | Displays cover image, name, location, description, category/status badges, and gallery grid. `timeline` field is stored in DB but NOT rendered. No back link, no share/favourite, no specs/floor plans. |
| **Contact / Inquiry Form** | Implemented | Client-side name regex + required checks, submits to `POST /api/v1/inquiries/submit`. Contact details & map embed are legacy JMM Homes. FAQ accordion works. |
| **Light / Dark Theme** | Implemented | `ThemeContext` toggles `dark` class on `<html>`, persisted in `localStorage`. |
| **Animations & Visuals** | Implemented | `DotGridBackground` canvas, `SplitText`, `RollingGallery`, `Counter`, `AnimatedPage` (note: wraps `MainLayout` so header/footer re-animate on route change). |
| **Admin Authentication** | Partial | Login (`JWT` in `localStorage`), Register (`ADMIN_REGISTRATION_SECRET` — unlimited registration bug), Change Password. Missing `GET /me`, token refresh, and dashboard refresh `401` bug. |
| **Admin Project Management** | Partial | Create (with client compression + Cloudinary upload) & Delete (DB only, no Cloudinary cleanup). **Missing:** Edit/Update project, draft/publish status, validation, rich metadata. |
| **Admin Inquiry Management** | Partial | List inquiries & Delete inquiry. **Missing:** Read/unread toggle (`isRead` unused), status workflow, notes, search/filter, CSV export. |
| **404 / Invalid Routes** | Missing | Unmatched routes render a blank screen (`BackToTopButton` only). |

---

## 2. Estate Portal 2.0 Target Feature Scope

### Preserve & Refine
- Landing, About, Projects, Project Detail, Contact pages
- Light & Dark architectural themes
- Useful motion components (`SplitText`, `RollingGallery` with responsive fixes, `DotGridBackground`, `Accordion`)
- Client-side image compression + Cloudinary storage (upgraded with cleanup & limits)
- Admin auth & project/inquiry workflows

### New Capabilities (Phased Across Batches 02–09)
1. **Brand & Design System (Batch 02):** Akshat Estates identity (`#111C19`, `#C4AA78`, `#F6F1E6`, `#E3DED5`, `#252525`), `Playfair Display` + `Manrope`, reusable UI primitives, accessible theme tokens, 404/error boundaries.
2. **Public Pages & Discovery (Batch 03):** Redesigned Landing Page, Services & Consultation pages, advanced property search/filters (location, type, status, budget/area), Favourites (local/synced), Side-by-side Property Comparison.
3. **Rich Property Lifecycle (Batch 04):** Full Project CRUD (Create, Edit, Draft/Publish/Archive), specifications (area, configuration, price range, RERA/concept status), floor plans, amenities, construction milestones & progress percentage, site-visit scheduling.
4. **Admin Studio Console & CRM (Batch 05):** Analytics overview, Lead CRM pipeline (New, Contacted, Qualified, Site Visit, Closed), inquiry notes, follow-up dates, CSV export, and Site Content/Settings CMS (hero, stats, FAQs, services, testimonials with concept labels).
5. **Customer Portal & Home Management (Batch 06):** Customer registration/login (RBAC separated from Admin), Customer Dashboard, unit/project milestone tracking, snag/maintenance requests, secure document vault (Cloudinary signed/authenticated or controlled download).
6. **Smart Tools & Optional AI (Batch 07):** Home Loan EMI Calculator, Construction Cost Estimator, AI Property Discovery & Project Q&A (graceful deterministic/local fallback when no optional LLM key is configured; zero hard dependency on paid APIs).
7. **QA, Security & DevOps (Batches 01, 08, 09):** Automated test suites (Vitest + RTL, Node/Supertest + mongodb-memory-server), CI/CD via GitHub Actions, production deployment & runbooks.
