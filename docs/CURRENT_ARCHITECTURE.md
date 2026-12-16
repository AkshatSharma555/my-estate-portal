# Current Architecture (Baseline — Batch 00)

## 1. Repository Layout

```text
my-estate-portal/
├── .gitignore
├── README.md
├── backend/
│   ├── .env                  (gitignored)
│   ├── package.json
│   ├── package-lock.json
│   ├── public/.gitkeep       (note: public/temp/ does not exist locally)
│   └── src/
│       ├── index.js          (DB connect + HTTP listen)
│       ├── app.js            (Express app, CORS, body parsers, routes)
│       ├── config/index.js   (dotenv load + config export)
│       ├── db/index.js       (Mongoose connection)
│       ├── models/           (Admin, Project, Inquiry)
│       ├── routes/           (admin, project, inquiry routers)
│       ├── controllers/      (admin, project, inquiry handlers)
│       ├── middlewares/      (auth.middleware.js, multer.middleware.js)
│       └── utils/            (cloudinary.js)
└── frontend/
    ├── .env                  (gitignored)
    ├── index.html
    ├── package.json
    ├── package-lock.json
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── vite.config.js
    ├── eslint.config.js
    ├── public/logo.svg
    └── src/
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

### Entry & Bootstrap
- `src/config/index.js`: Resolves `../../.env` via `fileURLToPath` and exports `PORT`, `MONGO_URI`, `CLOUDINARY_*`, `CORS_ORIGIN`, `ACCESS_TOKEN_SECRET`, `ACCESS_TOKEN_EXPIRY`. (Note: `ADMIN_REGISTRATION_SECRET` is omitted from `config` and read directly via `process.env` in `admin.controller.js`.)
- `src/db/index.js`: Connects via `mongoose.connect(\`${config.MONGO_URI}/jmm_homes\`)`. Calls `process.exit(1)` on error.
- `src/app.js`: Redundantly runs `dotenv.config({ path: '../.env' })`. Configures `cors({ origin: config.CORS_ORIGIN || "http://localhost:5173", credentials: true })`, `express.json({ limit: "16kb" })`, `express.urlencoded({ extended: true, limit: "16kb" })`, `express.static("public")`. Mounts three v1 routers. No health check endpoint, no 404 handler, and no centralized error-handling middleware.
- `src/index.js`: Calls `connectDB()`, then `app.listen(PORT)` and attaches `app.on("error")`.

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
