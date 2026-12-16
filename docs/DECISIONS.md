# Architecture & Engineering Decisions Log (`DECISIONS.md`)

| ID | Date | Decision | Rationale | Status |
| :--- | :--- | :--- | :--- | :--- |
| **DEC-001** | 2026-12-09 | Retain monolithic MERN stack (`React 19 + Vite + Tailwind` frontend, `Express 5 + Mongoose` backend) instead of migrating to Next.js or microservices. | Existing app already implements core routing, Cloudinary uploads, and JWT auth cleanly. Avoids unnecessary rewrite overhead while allowing modular growth. | Accepted |
| **DEC-002** | 2026-12-09 | Batch 00 is strictly audit- and documentation-only; no source code changes or Git commits made yet. | Establishes verified baseline, isolates security/runtime issues, and ensures product-owner sign-off before refactoring. | Accepted |
| **DEC-003** | 2026-12-09 | Prioritize core security, error handling, CRUD completion, and test harness (**Batch 01**) before visual redesign (**Batch 02**). | Prevents building new features on top of unvalidated uploads, open admin registration, missing error middleware, and broken dashboard refresh auth. | Proposed |
| **DEC-004** | 2026-12-09 | Use explicitly labelled concept/demo data wherever authentic Akshat Estates business details (address, phone, portfolio metrics, testimonials) are not yet provided. | Complies with brand/content honesty rules and prevents carrying over legacy JMM Homes / Vipul Mhatre claims. | Accepted |
| **DEC-005** | 2026-12-09 | Keep AI features (Batch 07) optional with a deterministic search/Q&A fallback. | Ensures core portal functionality never depends on paid external AI APIs or breaks when API keys are absent. | Proposed |
