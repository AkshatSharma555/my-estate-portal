# Baseline Codebase & UI/UX Audit (Batch 00)

## 1. Verification of Preliminary Findings (Task C)

| Preliminary Claim | Verdict | Actual Evidence in Local Codebase |
| :--- | :---: | :--- |
| Project update API appears missing | **CONFIRMED** | [project.routes.js](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/backend/src/routes/project.routes.js) only defines `GET /all`, `POST /create`, `GET /:projectId`, `DELETE /:projectId`. |
| Frontend & backend automated test scripts missing | **CONFIRMED** | Neither [frontend/package.json](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/frontend/package.json) nor [backend/package.json](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/backend/package.json) defines a `test` script or test files. |
| Cover image access may fail when files are absent | **CONFIRMED** | [project.controller.js](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/backend/src/controllers/project.controller.js#L9) uses `req.files?.coverImage[0]?.path` (missing `?.` before `[0]`, causing `TypeError` when `coverImage` is absent). |
| Project deletion does not clean up Cloudinary images | **CONFIRMED** | [project.controller.js](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/backend/src/controllers/project.controller.js#L67-L78) deletes only the MongoDB document; [cloudinary.js](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/backend/src/utils/cloudinary.js) has no `delete` helper. |
| Multer lacks file-size and file-type restrictions | **CONFIRMED** | [multer.middleware.js](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/backend/src/middlewares/multer.middleware.js#L12) initializes `multer({ storage })` with no `limits` or `fileFilter`. |
| Temporary uploads use collision-prone original filenames | **CONFIRMED** | [multer.middleware.js](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/backend/src/middlewares/multer.middleware.js#L8) uses `file.originalname`. Also, `backend/public/temp` does not exist locally. |
| Centralized API error handling missing | **CONFIRMED** | [app.js](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/backend/src/app.js) has no 404 or `(err, req, res, next)` error middleware; `createProject` and admin controllers lack `try/catch`. |
| Admin registration restrictions incomplete | **CONFIRMED** | [admin.controller.js](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/backend/src/controllers/admin.controller.js#L17-L21) comments out the `adminCount > 0` `403` guard. |
| JWT is stored in `localStorage` | **CONFIRMED** | [AuthContext.jsx](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/frontend/src/context/AuthContext.jsx#L11-L15) reads/writes `'token'` in `localStorage`. |
| Inquiry status management missing | **CONFIRMED** | [inquiry.model.js](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/backend/src/models/inquiry.model.js#L46-L49) defines `isRead: false`, but no route/controller/UI updates or displays it. |
| No dedicated 404 route | **CONFIRMED** | [App.jsx](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/frontend/src/App.jsx#L24-L44) lacks `path="*"`; browser testing confirmed `/nonexistent-page` renders a blank screen locally. |
| Legacy company branding in several frontend components | **CONFIRMED** | Found across `index.html`, `Header.jsx`, `Footer.jsx`, `HeroSection.jsx`, `Testimonials.jsx`, `AboutPage.jsx`, `ContactPage.jsx`, `Mhatre.jpg`, and `backend/src/db/index.js` (`/jmm_homes`). |
| Public README includes example secrets | **CONFIRMED** | [README.md](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/README.md#L236-L239) includes literal example `ACCESS_TOKEN_SECRET` and `ADMIN_REGISTRATION_SECRET` strings. |

---

## 2. Additional Bugs & Risks Discovered Independently

### Confirmed Bugs
1. **BUG-01 (High) — Mobile Navbar Horizontal Overflow (`390px`):** [Header.jsx](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/frontend/src/components/Header.jsx#L75-L84) renders all nav links + theme toggle in a non-wrapping horizontal flex row with no mobile menu/drawer. Verified in browser at `390x844`: `scrollWidth` reaches `523.19px`, pushing `Contact` and `ThemeToggleButton` offscreen.
2. **BUG-02 (High) — Vercel Production SPA Routing Returns 404 on Refresh/Direct Subroutes:** Missing `vercel.json` SPA rewrite in `frontend/`. Verified on `https://my-estate-portal.vercel.app/`: direct visits to `/projects`, `/about`, `/admin/dashboard`, and `/nonexistent-page` return `404: NOT_FOUND` (`x-vercel-error: NOT_FOUND`).
3. **BUG-03 (High) — Admin Dashboard Refresh Race Condition (`401` Forced Logout):** [AuthContext.jsx](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/frontend/src/context/AuthContext.jsx#L13-L22) sets `apiClient.defaults.headers.common['Authorization']` inside parent `useEffect`, which runs *after* child `AdminDashboardPage` `useEffect` calls `getAllInquiries()` ([AdminDashboardPage.jsx](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/frontend/src/pages/AdminDashboardPage.jsx#L15-L28)). Reloading `/admin/dashboard` triggers a `401` and calls `logout()`.
4. **BUG-04 (High) — Missing `backend/public/temp` Directory Causes Upload Crash:** [multer.middleware.js](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/backend/src/middlewares/multer.middleware.js#L5) writes to `./public/temp`, which does not exist in `backend/`.
5. **BUG-05 (Medium) — Gallery Uploaded to Cloudinary Before Cover Image Check:** [project.controller.js](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/backend/src/controllers/project.controller.js#L16-L28) uploads all gallery images before verifying `if (!coverImage)` succeeded, leaving orphaned Cloudinary assets on partial failure.
6. **BUG-06 (Medium) — `MainLayout` Remounts on Every Route Transition:** [App.jsx](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/frontend/src/App.jsx#L24-L30) uses `key={location.pathname}` on `<Routes>` wrapping `<AnimatedPage><MainLayout /></AnimatedPage>`, remounting `Header`, `Footer`, and `DotGridBackground` canvas on every page change.
7. **BUG-07 (Medium) — Missing Empty/Error States & Artificial 1.5s Delay:** [ProjectsPage.jsx](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/frontend/src/pages/ProjectsPage.jsx#L31) delays project fetch by `1500ms` via `setTimeout`, and neither `ProjectsPage`, `FeaturedProjects`, nor `HeroSection` renders an error or empty state when the API fails or returns `0` projects.
8. **BUG-08 (Medium) — `ProjectsPage` Status Sort Falls Back to `NaN` on Unexpected Status:** [ProjectsPage.jsx](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/frontend/src/pages/ProjectsPage.jsx#L52-L53) indexes `statusOrder[a.status]` without a fallback (`|| 99`), while `Project` model lacks a status enum.
9. **BUG-09 (Medium) — `ProjectManager` `resetForm()` Unsafe DOM Query & Error Suppression:** [ProjectManager.jsx](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/frontend/src/components/admin/ProjectManager.jsx#L27-L28) calls `document.getElementById(...).value = null` directly and forces compressed files back to `coverImage.name` / `coverImage.type` even if `browser-image-compression` converts MIME type.
10. **BUG-10 (Medium) — `Inquiry` Email Regex Rejects Modern TLDs + Live DNS Dependency:** [inquiry.model.js](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/backend/src/models/inquiry.model.js#L23-L33) restricts TLD length to 2–4 characters (`[\w-]{2,4}`) and performs live `dns.resolveMx`, while `ContactPage.jsx` does not validate email syntax before submit.
11. **BUG-11 (Medium) — `app.js` Redundant `dotenv` Path & `db/index.js` URI Concatenation:** `app.js` attempts `../.env` (0 vars loaded), and `db/index.js` blindly appends `/jmm_homes` to `MONGO_URI`.
12. **BUG-12 (Low) — 19 ESLint Errors & 1 Hook Warning:** Failing `npm run lint` (`exit 1`) due to unused `motion` imports, unused `catch` bindings, unused `admin`/`setAdmin` state, `react-refresh/only-export-components` in contexts, and `RollingGallery.jsx` `useEffect` deps.
13. **BUG-13 (Low) — `ProjectDetailPage` Ignores `timeline` & Lacks Back Navigation:** `project.timeline` is stored by `Project` schema and form, but omitted in [ProjectDetailPage.jsx](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/frontend/src/pages/ProjectDetailPage.jsx).

### Potential Risks Requiring Further Verification
- **RISK-01:** Unreachable MongoDB Atlas SRV hostname (`_mongodb._tcp.akshathomes.mbu94se.mongodb.net` -> `ENOTFOUND`) prevented live database, CRUD, and `ProjectDetailPage` verification. Needs owner confirmation of current Atlas cluster status/URI.
- **RISK-02:** `AdminRegisterPage.jsx` uses raw `axios` with fallback `http://localhost:8000` instead of `apiClient`; works only if `VITE_BACKEND_URL` is configured without trailing slash.
- **RISK-03:** `npm run build` outputs a single `735.86 kB` (`251.52 kB` gzip) JS bundle (Vite chunk size warning).

---

## 3. UI/UX Audit Summary (Task H)

### Strengths & Components Worth Preserving
- **Theme Infrastructure:** Smooth `light`/`dark` class toggling with `localStorage` persistence (`ThemeContext`, `ThemeToggleButton`).
- **Motion Craft:** `SplitText` (GSAP ScrollTrigger), `RollingGallery` (3D cylinder — needs mobile sizing & keyboard/click accessibility fixes), `DotGridBackground` (interactive canvas), and `Accordion` smooth height animation.
- **Card & Skeleton Polish:** `ProjectCard` and `SkeletonCard` provide clean baseline visual structure.

### UI/UX & Accessibility Deficiencies
- **Navigation & Mobile Layout:** Missing responsive hamburger/drawer menu on mobile (`<= 768px`) causes severe horizontal overflow (`523px` on `390px` viewport).
- **Typography & Color Identity:** Generic `Inter` font + generic Tailwind `orange-500` / `slate-800` palette lacks luxury architectural distinction.
- **Accessibility:**
  - `Accordion.jsx` uses clickable `<motion.header>` instead of native `<button aria-expanded>` (inaccessible to keyboard/screen-reader users).
  - `RollingGallery.jsx` uses `pointer-events-none` images and drag-only interaction with no keyboard arrows or click-to-open project link.
  - `AdminLoginPage`, `AdminRegisterPage`, `ProjectManager`, `SettingsManager` have `<label>` elements not associated via `htmlFor`/`id`, and `AdminDashboardPage` uses `window.confirm` / `alert`.
  - `ProtectedRoute` redirects unauthenticated users to `/` instead of `/admin/login`.
  - `AboutPage` wraps all lower sections in `whileInView` (`opacity: 0`), hiding content until scrolled; `SplitText` ScrollTrigger can similarly hide headings if scroll triggers misfire.
- **Admin Usability:** No project edit modal/form, no image preview/reorder, no inquiry status/filter/search, dark-only hardcoded slate styles ignoring light mode.
- **Recommended Direction (Batch 02+):** Deep forest green (`#111C19`), champagne gold (`#C4AA78`), warm ivory (`#F6F1E6`), stone (`#E3DED5`), charcoal (`#252525`), `Playfair Display` + `Manrope`, accessible semantic controls, and mobile-first navigation.
