# Current Architecture (Updated — Batch 01A)

## 1. Repository Layout

```text
my-estate-portal/
├── .gitignore                (protects .env / .env.* while allowing .env.example)
├── .nvmrc                    (Node 22 LTS)
├── README.md
├── docs/                     (persistent architecture, audit, test, and setup docs)
├── backend/
│   ├── .env                  (gitignored)
│   ├── .env.example
│   ├── package.json          (Node >=22.12.0, Vitest, Supertest, MongoMemoryServer)
│   ├── package-lock.json
│   ├── vitest.config.js      (NODE_ENV=test, MONGOMS_VERSION=7.0.14)
│   ├── public/.gitkeep       (note: public/temp/ still absent until Batch 01C)
│   ├── tests/                (config.test.js, app.test.js)
│   └── src/
│       ├── index.js          (validated startup, DB connect, SIGINT/SIGTERM shutdown)
│       ├── app.js            (createApp() factory + /health & /health/ready + v1 routers)
│       ├── config/index.js   (CWD-independent dotenv, loadConfig/getConfig validation)
│       ├── db/index.js       (resolveMongoConnection, classifyMongoError, connectDB/disconnectDB)
│       ├── models/           (Admin [Mongoose 9 pre-save], Project, Inquiry)
│       ├── routes/           (admin, project, inquiry routers)
│       ├── controllers/      (admin, project, inquiry handlers)
│       ├── middlewares/      (auth.middleware.js, multer.middleware.js)
│       └── utils/            (cloudinary.js)
└── frontend/
    ├── .env                  (gitignored)
    ├── .env.example
    ├── index.html
    ├── package.json          (Node >=22.12.0, Vitest, RTL, jsdom)
    ├── package-lock.json
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── vite.config.js        (Vite + Vitest jsdom config)
    ├── eslint.config.js
    ├── public/logo.svg
    └── src/
        ├── test/setup.js     (Vitest DOM/GSAP/canvas setup)
        ├── __tests__/        (api.test.js, themeAndAuth.test.jsx, appRoutes.test.jsx)
        ├── main.jsx          (AuthProvider > ThemeProvider > BrowserRouter > App)
        ├── App.jsx           (Route tree + AnimatePresence + BackToTopButton)
        ├── index.css         (Tailwind directives + body gradients + scrollbar)
        ├── assets/           (Mhatre.jpg, sahil.png, vedang.png, vishal.png)
        ├── context/          (AuthContext.jsx, ThemeContext.jsx)
        ├── layouts/          (MainLayout.jsx)
        ├── services/         (api.js — Axios instance & endpoint helpers)
        ├── utils/            (imageCompressor.js)
        ├── pages/            (8 page components)
        └── components/       (Core UI, home/, admin/)
```

---

## 2. Backend Architecture (`backend/src/`)

### Entry & Bootstrap (Updated in Batch 01A)
- `src/config/index.js`: Loads `backend/.env` independent of CWD (skipped automatically when `NODE_ENV=test`), validates required/typed env vars via `loadConfig()`, supports comma-separated `CORS_ORIGIN`, `DB_NAME` (default `jmm_homes`), and throws sanitized `ConfigValidationError` (never prints secret values).
- `src/db/index.js`: Exports `resolveMongoConnection(mongoUri, dbName)` (preserves URI query strings and allows configurable `DB_NAME`), `classifyMongoError()`, `connectDB()`, `disconnectDB()`, and `getDatabaseState()`. Does not call `process.exit(1)` inside `connectDB()`.
- `src/app.js`: Exports `createApp(options)` without DB/server side effects, adds `GET /api/v1/health` (liveness) and `GET /api/v1/health/ready` (DB readiness `200`/`503`), and mounts the three v1 routers. (Centralized 404/error middleware remains scheduled for Batch 01B.)
- `src/index.js`: Calls `loadConfig()`, `connectDB()`, starts HTTP server, and handles `SIGINT`/`SIGTERM` graceful shutdown.

### Database Models (`src/models/`)
| Model | File | Fields | Constraints / Hooks |
| :--- | :--- | :--- | :--- |
| `Admin` | `admin.model.js` | `username` (String, unique, lowercase, trim, indexed), `password` (String) | `pre("save")` hashes password with `bcryptjs` (cost 10); methods `isPasswordCorrect`, `generateAccessToken` |
| `Project` | `project.model.js` | `name`, `description`, `location`, `category`, `status`, `coverImage` (all required Strings), `images` (`[String]`), `timeline` (String) | `timestamps: true`; no enums on `category` or `status`; no indexes |
| `Inquiry` | `inquiry.model.js` | `name` (required, `/^[A-Za-z\s]+$/`), `email` (required, regex + live `dns.resolveMx`), `phone` (optional String), `message` (required String), `isRead` (Boolean, default `false`) | `timestamps: true`; `isRead` is never exposed/updated by any route |

### API Endpoints

| Domain | Method & Path | Auth | Middleware | Controller | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Admins** | `POST /api/v1/admins/register` | Public (secret key) | None | `registerAdmin` | Checks `secretKey === process.env.ADMIN_REGISTRATION_SECRET`; `adminCount > 0` guard is commented out |
| **Admins** | `POST /api/v1/admins/login` | Public | None | `loginAdmin` | Returns `{ message, admin, accessToken }` |
| **Admins** | `POST /api/v1/admins/change-password` | `verifyJWT` | `verifyJWT` | `changeCurrentPassword` | Uses `admin.save({ validateBeforeSave: false })` |
| **Projects** | `GET /api/v1/projects/all` | Public | None | `getAllProjects` | Returns `{ count, data }` |
| **Projects** | `POST /api/v1/projects/create` | `verifyJWT` | `verifyJWT`, `upload.fields` | `createProject` | `coverImage` (max 1), `images` (max 10); uploads to Cloudinary |
| **Projects** | `GET /api/v1/projects/:projectId` | Public | None | `getProjectById` | Returns `{ data: project }` |
| **Projects** | `DELETE /api/v1/projects/:projectId` | `verifyJWT` | `verifyJWT` | `deleteProject` | Deletes MongoDB document only; Cloudinary assets remain |
| **Projects** | Update (`PUT`/`PATCH`) | — | — | **MISSING** | No project update endpoint exists |
| **Inquiries** | `POST /api/v1/inquiries/submit` | Public | None | `createInquiry` | Validates via Mongoose schema; returns 201 |
| **Inquiries** | `GET /api/v1/inquiries/all` | `verifyJWT` | `verifyJWT` | `getAllInquiries` | Sorted by `createdAt: -1` |
| **Inquiries** | `DELETE /api/v1/inquiries/:inquiryId` | `verifyJWT` | `verifyJWT` | `deleteInquiry` | Deletes inquiry by ID |
| **Inquiries** | Update / Mark Read | — | — | **MISSING** | No inquiry status/read update endpoint exists |

---

## 3. Frontend Architecture (`frontend/src/`)

### Provider & Routing Hierarchy
- `main.jsx`: Wraps `<App />` in `React.StrictMode` -> `AuthProvider` -> `ThemeProvider` -> `BrowserRouter`.
- `App.jsx`: Uses `<AnimatePresence mode="wait">` around `<Routes location={location} key={location.pathname}>`.
  - Public routes nested inside `<AnimatedPage><MainLayout /></AnimatedPage>`:
    - `/` -> `HomePage`
    - `/about` -> `AboutPage`
    - `/projects` -> `ProjectsPage`
    - `/projects/:projectId` -> `ProjectDetailPage`
    - `/contact` -> `ContactPage`
  - Standalone admin routes:
    - `/admin/login` -> `AdminLoginPage`
    - `/admin/register` -> `AdminRegisterPage`
    - `/admin/dashboard` -> `ProtectedRoute` -> `AdminDashboardPage`
  - **Missing:** No `*` catch-all 404 route.

### State & API Integration
- `AuthContext.jsx`: Initializes `token` from `localStorage.getItem('token')`. Updates `apiClient.defaults.headers.common['Authorization']` inside `useEffect([token])`. Exposes `{ token, login, logout }` (`admin` state is declared but unused).
- `ThemeContext.jsx`: Initializes `theme` from `localStorage.getItem('theme') || 'light'`, toggles `'light'`/`'dark'` class on `<html>`.
- `services/api.js`: Axios instance with `baseURL: \`${import.meta.env.VITE_BACKEND_URL}/api/v1\``. No request/response interceptors. Note that `AdminRegisterPage.jsx` bypasses `api.js` and imports `axios` directly.
- `utils/imageCompressor.js`: Wraps `browser-image-compression` (`maxSizeMB: 1`, `maxWidthOrHeight: 1920`, `useWebWorker: true`).

### Component Inventory
- **Layout & Navigation:** `MainLayout.jsx` (renders fixed `DotGridBackground` canvas + `Header` + `<Outlet />` + `Footer`), `Header.jsx`, `Footer.jsx`, `BackToTopButton.jsx`, `ThemeToggleButton.jsx`, `AnimatedPage.jsx`, `ProtectedRoute.jsx`.
- **Home (`components/home/`):** `HeroSection.jsx`, `ProjectSpotlight.jsx` (Swiper fade), `FeaturedProjects.jsx` (CSS marquee), `Testimonials.jsx` (Swiper pagination).
- **Projects & Shared UI:** `ProjectCard.jsx`, `RollingGallery.jsx` (3D CSS cylinder using `motion/react`), `SkeletonCard.jsx`, `SplitText.jsx` (GSAP ScrollTrigger + SplitText), `Counter.jsx` (Framer Motion `animate`), `Accordion.jsx`.
- **Admin (`components/admin/`):** `ProjectManager.jsx`, `InquiryViewer.jsx`, `SettingsManager.jsx`.
- **Unused / Orphaned Files:** `components/ProfileCard.jsx`, `components/ProfileCard.css`, `assets/sahil.png`, `assets/vedang.png`, `assets/vishal.png`, and dependency `react-before-after-slider-component`.
