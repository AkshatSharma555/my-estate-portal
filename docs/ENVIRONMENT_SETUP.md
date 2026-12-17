# Environment Setup Guide — Estate Portal 2.0

## 1. Node.js Runtime Standard

- **Standardized Target Runtime:** **Node.js 22 LTS** (`>=22.12.0`, declared in [`.nvmrc`](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/.nvmrc) and `"engines"` in `backend/package.json` & `frontend/package.json`).
- **Why Node 22 LTS:**
  - Vite `7.x` requires Node `^20.19.0 || >=22.12.0`.
  - `vitest@5.x` specifies `^22.12.0 || ^24.0.0 || >=26.0.0` (excluding odd-numbered Current releases such as `v25.x`).
  - Node 22 LTS (`Jod`) is supported across Windows local development, GitHub Actions, Vercel, and Node hosting platforms.
- **Switching / Installing on Windows (Optional if running `v25.2.1`):**
  - Using `nvm-windows`: `nvm install 22.14.0` then `nvm use 22.14.0` (or `nvm install lts`).
  - Or download the **22.x LTS** installer from [nodejs.org](https://nodejs.org/).

---

## 2. Environment Files (Never Commit `.env`)

Copy the example templates and populate them locally:
- Backend: copy [`backend/.env.example`](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/backend/.env.example) -> `backend/.env`
- Frontend: copy [`frontend/.env.example`](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/frontend/.env.example) -> `frontend/.env`

Root [`.gitignore`](file:///c:/Users/DELL/OneDrive/Desktop/coding/Full%20Stack%20Projects/my-estate-portal/.gitignore) ignores `.env` and `.env.*` while explicitly tracking `!.env.example`, `!backend/.env.example`, and `!frontend/.env.example`.

---

## 3. Backend Environment Variables (`backend/.env`)

| Variable | Required | Default | Notes |
| :--- | :---: | :--- | :--- |
| `NODE_ENV` | No | `development` | Must be `development`, `test`, or `production`. |
| `PORT` | No | `8000` | Integer `1..65535`. |
| `MONGO_URI` | **Yes** | — | Valid `mongodb://` or `mongodb+srv://` URI. Query params (e.g. `?retryWrites=true`) are preserved. |
| `DB_NAME` | No | `jmm_homes` (or URI path) | Set `DB_NAME=jmm_homes` to preserve legacy data, or `DB_NAME=akshat_estates` for a fresh Estate Portal 2.0 dev database. |
| `ACCESS_TOKEN_SECRET` | **Yes** | — | Generate via `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`. |
| `ACCESS_TOKEN_EXPIRY` | No | `1d` | JWT expiry duration string. |
| `ADMIN_REGISTRATION_SECRET` | **Yes** | — | Strong random secret required for admin registration. |
| `CLOUDINARY_CLOUD_NAME` | **Yes** (non-test) | — | Cloudinary account cloud name. |
| `CLOUDINARY_API_KEY` | **Yes** (non-test) | — | Cloudinary API key. |
| `CLOUDINARY_API_SECRET` | **Yes** (non-test) | — | Cloudinary API secret. |
| `CORS_ORIGIN` | **Yes** in prod | `http://localhost:5173` | Single origin or comma-separated `http(s)://` origins (wildcard `*` rejected when credentials enabled). |

---

## 4. Configuring a Fresh `akshat_estates` Dev Database Safely

1. Keep `DB_NAME=jmm_homes` when working against existing legacy collections without altering production data.
2. To test or develop against a fresh database without touching `jmm_homes`, set `DB_NAME=akshat_estates` in your local `backend/.env`.
3. Never run automated test suites (`npm test`) against Atlas; tests run exclusively against isolated local `MongoMemoryServer` instances (`NODE_ENV=test`).

---

## 5. Frontend Environment Variables (`frontend/.env`)

| Variable | Required | Default | Notes |
| :--- | :---: | :--- | :--- |
| `VITE_BACKEND_URL` | **Yes** | — | Backend base URL without trailing slash (e.g. `http://localhost:8000`). |

---

## 6. MongoDB Atlas Troubleshooting

If startup fails with a DNS error (`ENOTFOUND` on `_mongodb._tcp.<cluster>`):
1. Check Atlas UI -> **Database / Clusters** to confirm the cluster is **Active** (not paused or deleted).
2. Check **Network Access** -> ensure your current IP (or dev range) is allowlisted.
3. Verify DNS SRV resolution locally: `Resolve-DnsName -Type SRV _mongodb._tcp.<cluster-host>`.
4. Update `MONGO_URI` directly in `backend/.env` (never paste credentials into chat or commit `.env`).
