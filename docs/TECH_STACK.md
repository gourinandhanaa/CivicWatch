# CivicWatch — Tech Stack

Each section below says **what** the technology is, **where** it lives in the repo, and **how** CivicWatch uses it. Layers go from the user's screen down to the database.

```
 Layer 1  Presentation   React · React Router · Tailwind · MUI · Heroicons/React-Icons · Toastify
 Layer 2  Client state   Redux Toolkit · react-redux · Axios · js-cookie · jwt-decode
 Layer 3  API / server   Node.js · Express · CORS · cookie-parser · dotenv
 Layer 4  Security       JWT · bcrypt · crypto (SHA-256) · validator · role middleware
 Layer 5  Data           MongoDB · Mongoose
 Layer 6  Integrations   Cloudinary · Multer · Nodemailer
 Layer 7  Tooling/Deploy Create React App · nodemon · npm scripts · Render
```

---

## Layer 1 — Presentation (browser UI)

| Tech | Version | Where | How it's used |
|---|---|---|---|
| **React** | 19 | `frontend/src` | Builds the UI as function components with hooks (`useState`, `useEffect`). The whole app is a single-page app mounted from `index.js`. |
| **React Router DOM** | 7 | `App.js`, `ProtectedRoute.js`, `RoleBasedRedirect.jsx` | Declares every URL (`/login`, `/user/dashboard`, `/admin/reports/:id` …). Nested routes with `<Outlet/>` give the user pages a shared `UserLayout`. `ProtectedRoute` wraps route groups and redirects by login state and role. |
| **Tailwind CSS** | 3 (via PostCSS) | `tailwind.config.js`, `postcss.config.js`, `index.css`, class names in JSX | Utility classes style everything (e.g. `bg-gradient-to-b from-blue-50`, `grid md:grid-cols-3`), giving responsive layouts without hand-written CSS. |
| **Material UI (MUI)** + **Emotion** | 7 / 11 | `@mui/material`, `@mui/icons-material` | Ready-made components and icons where a richer widget is useful. Emotion is MUI's required styling engine. |
| **Heroicons / React Icons** | 2 / 5 | components & pages | Icon sets for buttons, cards and navigation. |
| **React-Toastify** | 11 | `<ToastContainer/>` in `App.js` | Pop-up success/error messages ("Report submitted", "Invalid password"). |

**Reusable pieces:** `StatCard`, `DashboardCard`, `ConfirmationModal`, `LoadingSpinner`, `RefreshButton`, `AddReportButton`, `UserNavbar`.

---

## Layer 2 — Client state & networking

| Tech | Where | How it's used |
|---|---|---|
| **Redux Toolkit** (`@reduxjs/toolkit`) + **react-redux** | `redux/store.js`, `redux/slices/*` | Single global store with three slices — `auth`, `user`, `admin`. `createAsyncThunk` wraps each API call and automatically produces pending/fulfilled/rejected states that components use for spinners and errors. |
| **Axios** | `services/api.js`, `utils/axiosConfig.js`, slices | HTTP client. `services/api.js` creates an instance with `baseURL = REACT_APP_API_URL`, `withCredentials: true` (sends the cookie) and a request interceptor adding `Authorization: Bearer <token>` from `localStorage`. |
| **localStorage** (browser) | `authSlice`, `ProtectedRoute` | Persists the JWT so a refresh keeps you logged in; `loadUser` re-fetches the profile on reload. |
| **js-cookie**, **jwt-decode** | dependencies | Cookie helper and JWT decoder available for reading token data client-side. |
| **redux / redux-thunk** | dependencies | Underlying packages RTK builds on. |

**Data flow:** component → `dispatch(thunk)` → Axios → API → response → slice reducer updates state → `useSelector` re-renders the component.

---

## Layer 3 — API server

| Tech | Where | How it's used |
|---|---|---|
| **Node.js** | runtime | Runs the backend as a single JavaScript process (`node backend/server.js`). |
| **Express 4** | `backend/app.js`, `routes/`, `controllers/` | HTTP framework. `app.js` registers middleware and mounts three routers: `/api/v1/auth`, `/api/v1/issue`, `/api/v1/admin`. Controllers hold business logic; routes only map URL → middleware chain → controller. |
| **CORS** | `app.js` | Allows the React origin (`http://localhost:3000`) to call the API with credentials. |
| **cookie-parser** | `app.js` | Parses the `token` cookie so the auth middleware can read it. |
| **express.json / urlencoded** | `app.js` | Parses JSON and form bodies. |
| **dotenv** | `server.js`, `seeder.js` | Loads secrets and settings from `backend/config/config.env` into `process.env`. |
| **Custom error handling** | `utils/errorhandler.js`, `middlewares/catchAsyncError.js`, `middlewares/error.js` | `ErrorHandler` carries an HTTP status; `catchAsyncError` forwards async rejections to Express so every error returns the same `{success:false,message}` JSON. |
| **APIFeatures** | `utils/apiFeatures.js` | Reusable search / filter / pagination for issue queries (`?keyword=`, `?severity[gte]=3`, `?page=2`). |

---

## Layer 4 — Authentication & security

| Tech | Where | How it's used |
|---|---|---|
| **jsonwebtoken (JWT)** | `userModel.getJwtToken`, `middlewares/authenticate.js`, `utils/jwt.js` | On login a signed token (`{id}`, expiry from `JWT_EXPIRES_TIME`) is issued. Each protected request is verified and `req.user` is loaded from the DB. |
| **httpOnly cookie** | `utils/jwt.js` | Token is also set as a cookie (`httpOnly`, `SameSite=Lax`, `secure` in production) so scripts can't read it. |
| **bcrypt / bcryptjs** | `userModel` (`bcrypt`), `authController` (`bcryptjs`) | Salted password hashing (10 rounds) in a `pre('save')` hook; `bcrypt.compare` at login. |
| **crypto** (Node built-in) | `authController`, `userModel` | Generates random 32-byte email-verification and 20-byte reset tokens; SHA-256 hashes them so only hashes are stored. |
| **validator** | `userModel` | Validates email format. |
| **Role middleware** | `authenticate.js` | `isAuthenticatedUser` → `isVerifiedUser` → `authorizeRoles('admin')` form the access-control chain on each route. |

---

## Layer 5 — Data

| Tech | Where | How it's used |
|---|---|---|
| **MongoDB** | `DB_LOCAL_URL` | Document database with three collections: `users`, `issues`, `verifications`. Documents suit the nested `reporters[]` and `images[]` arrays on an issue. |
| **Mongoose 8** | `config/database.js`, `models/*` | ODM: defines schemas with validation (required, enum, min/max, maxlength), the `ref: 'User'` relationships, schema hooks/methods (password hashing, token generation), a **text index** on issues, and the queries used by controllers (`find`, `findOne`, `countDocuments`, `populate`-style lookups, `Promise.all` for dashboard counts). |

---

## Layer 6 — External services & file handling

| Tech | Where | How it's used |
|---|---|---|
| **Multer** | `middlewares/upload.js`, routes | Parses `multipart/form-data` for avatar (`single`) and issue photos (`array('images', 5)`). |
| **multer-storage-cloudinary** | `upload.js` | Storage engine: files go **directly to Cloudinary** (folder `CivicWatchIssues`, jpg/png/jpeg), never to the server disk. The resulting URL is saved on the issue/user. |
| **Cloudinary** | `utils/cloudinary.js` | Cloud image hosting/CDN, configured via `CLOUDINARY_*` env vars. |
| **Nodemailer** | `utils/email.js` | Sends transactional email over SMTP (`SMTP_*` env vars): email-verification links and password-reset links. Any SMTP provider works (Mailtrap for dev, Gmail/SendGrid for prod). |

---

## Layer 7 — Tooling, build & deployment

| Tech | Where | How it's used |
|---|---|---|
| **Create React App** (`react-scripts` 5) | `frontend/package.json` | Dev server (`npm start`, port 3000), production build (`npm run build`), Jest test runner. Provides the `REACT_APP_*` env mechanism and a dev `proxy` to `localhost:8000`. |
| **Testing Library** (`@testing-library/*`) | frontend devDeps | Installed for component tests (none written yet). |
| **web-vitals** | frontend | Standard CRA performance reporting hook. |
| **nodemon** | root `package.json` | Auto-restarts the API on file changes in development. |
| **npm scripts** | root `package.json` | `start`, `dev`, `prod`, `seeder` (load sample issues), `build`, `render-build`. |
| **Render** | `render-build` script | Build command for hosting the app on Render (install root + frontend, build React). |
| **Git / GitHub** | repo | Source control; `.env` and `node_modules` are git-ignored. |

---

## How the layers work together — one request

*A citizen submits a pothole report:*

1. **UI (L1)** — `NewReport` form collects title, location, pincode, severity and photos; Toastify will show the result.
2. **State/network (L2)** — dispatches `createNewReport`; Axios sends `multipart/form-data` to `POST /api/v1/issue/new` with the Bearer token.
3. **Server (L3)** — Express matches the route and runs its middleware chain.
4. **Security (L4)** — `isAuthenticatedUser` verifies the JWT and loads the user.
5. **Files (L6)** — Multer + Cloudinary upload the photos and return URLs.
6. **Data (L5)** — controller checks for a duplicate, then Mongoose saves/updates the `Issue` in MongoDB.
7. **Back up the stack** — JSON response → Redux slice updates → React re-renders → a success toast appears.

---

## Version summary

| Area | Package | Version |
|---|---|---|
| Frontend | react / react-dom | ^19.1 |
| | react-router-dom | ^7.6 |
| | @reduxjs/toolkit / react-redux | ^2.8 / ^9.2 |
| | axios | ^1.10 |
| | @mui/material | ^7.1 |
| | react-toastify | ^11 |
| | react-scripts | 5.0.1 |
| Backend | express | ^4.18 |
| | mongoose | ^8.15 |
| | jsonwebtoken | ^9.0 |
| | bcrypt / bcryptjs | ^6.0 / ^3.0 |
| | multer / multer-storage-cloudinary | ^2.0 / ^4.0 |
| | cloudinary | ^1.41 |
| | nodemailer | ^7.0 |
| | dotenv / validator / cors / cookie-parser | ^16.5 / ^13.15 / ^2.8 / ^1.4 |
| Dev | nodemon | ^3.1 |

> Note: the root `package.json` also lists `react`/`react-dom` 18 and the `crypto` npm package (Node already has `crypto` built in). Both are unnecessary on the backend and can be removed.
