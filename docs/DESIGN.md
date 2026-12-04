# CivicWatch — Design Document

> A community issue tracker. Citizens report local problems (potholes, broken street lights, water leaks, garbage); administrators triage them and mark them resolved.

---

## 1. Problem & Goals

Local civic problems usually go unreported or get reported many times with no visibility into what happened next. CivicWatch provides one place where:

- **Citizens** report an issue with a description, location, pincode, severity and photos, then track its status.
- **Admins** see every report, filter and search them, change status, and manage users.
- **Duplicates collapse** — if several people report the same problem, they are attached to one issue instead of creating clutter.

### Non-goals (current version)
Maps/geolocation, push notifications, public (logged-out) browsing of reports, comments/voting, and multi-tenant municipalities are not implemented.

---

## 2. Users & Roles

| Role | How obtained | Can do |
|------|--------------|--------|
| **Visitor** | — | See the landing page, register, log in, reset password |
| **User (citizen)** | Register + verify email | Create reports, view/delete own reports, personal stats, edit profile/avatar, change password |
| **Admin** | Promoted by an existing admin (`role: "admin"`) | Everything a user's data allows, plus: dashboard stats, view/search/filter all reports, update report status, list/view/update/delete/promote users |

New accounts are always `user`. Admin is a field on the user document, enforced in the API by middleware (see §6).

---

## 3. System Overview

```
 ┌──────────────────────┐        HTTPS / JSON         ┌────────────────────────┐
 │  React SPA (browser) │ ──────────────────────────▶ │  Express API (Node.js) │
 │  Redux · Router · UI │ ◀────────────────────────── │  /api/v1/{auth,issue,  │
 └──────────────────────┘     cookie + Bearer JWT     │          admin}        │
                                                      └───┬──────────┬─────────┘
                                                          │          │
                                          Mongoose        │          │  SMTP / HTTPS
                                                          ▼          ▼
                                                  ┌────────────┐  ┌──────────────┐
                                                  │  MongoDB   │  │ Nodemailer →  │
                                                  │ users,     │  │ mail server   │
                                                  │ issues,    │  ├──────────────┤
                                                  │ verifications│ │ Cloudinary   │
                                                  └────────────┘  │ (images)      │
                                                                  └──────────────┘
```

It is a classic **three-tier MERN application**:

1. **Presentation** — React single-page app (`frontend/`).
2. **Application** — Express REST API (`backend/`).
3. **Data & external services** — MongoDB, an SMTP provider, Cloudinary.

In development the two apps run separately (React on `:3000`, API on `:8000`, CORS allows `http://localhost:3000` with credentials). The repo root also has `build` / `render-build` scripts that build the React app for deployment.

---

## 4. Data Model

### 4.1 `User` (`backend/models/userModel.js`)
| Field | Notes |
|-------|-------|
| `name`, `email` | email unique, validated with `validator.isEmail` |
| `password` | min 6 chars, `select: false` (never returned by default), hashed with bcrypt in a `pre('save')` hook |
| `role` | `"user"` (default) or `"admin"` |
| `isVerified` | `false` until email is confirmed |
| `avatar` | image URL (Cloudinary) |
| `resetPasswordToken`, `resetPasswordTokenExpire` | SHA-256 hash of the emailed token; 30-minute expiry |
| `createdAt` | |

Instance methods: `getJwtToken()`, `isValidPassword()`, `getResetToken()`.

### 4.2 `Verification` (`backend/models/verificationModel.js`)
A **pending registration**. Holds `name`, `email`, `password`, `avatar`, `tokenHash`, `tokenExpire`. A real `User` is only created once the emailed link is clicked, so unverified sign-ups never pollute the users collection.

### 4.3 `Issue` (`backend/models/issueModel.js`)
| Field | Notes |
|-------|-------|
| `title` (≤100), `description` (≤1000), `location`, `pincode` | required |
| `category` | `Road · Sanitation · Electricity · Water · Other` |
| `status` | `Pending` (default) → `In Progress` → `Resolved` |
| `severity` | number 1–5 |
| `images[]` | `{ image: <Cloudinary URL> }` |
| `reporters[]` | everyone who reported this issue: `{ user, reporterName, reporterMobile }` |
| `reportedBy` | the original reporter (`ref: User`), used for delete permission |
| `createdAt` | |

A text index covers `title`, `description`, `location`, `pincode`.

### Relationships
```
User 1 ──── * Issue         (Issue.reportedBy: original reporter)
User * ──── * Issue         (Issue.reporters[]: everyone who reported it)
Verification                (standalone, temporary; becomes a User)
```

---

## 5. Key Flows

### 5.1 Registration & email verification
1. `POST /auth/register` → API deletes any older pending record for that email, stores a `Verification` doc (with a SHA-256 hash of a random 32-byte token, 24h expiry) and emails a link: `FRONTEND_URL/verify-email?token=…&email=…`.
2. User clicks the link → React `VerifyEmail` page calls `GET /auth/verify-email`.
3. API hashes the token, finds the matching unexpired `Verification`, creates the `User` with `isVerified: true`, deletes the pending record and returns a JWT.
4. Only the **hash** is stored, so a database leak cannot be used to verify accounts.

### 5.2 Login & session
1. `POST /auth/login` checks email/password (bcrypt) and `isVerified`.
2. `sendToken` signs a JWT and returns it **both** as an `httpOnly` cookie (`secure` in production, `SameSite=Lax`) **and** in the JSON body.
3. The SPA keeps the token in `localStorage` and sends `Authorization: Bearer <token>`; the API accepts either the header or the cookie.
4. On page reload, `ProtectedRoute` dispatches `loadUser` (calls `/auth/myprofile`) to restore the session.

### 5.3 Forgot / reset password
`POST /auth/password/forgot` emails a link with a random token (hash stored, 30 min expiry) → `POST /auth/password/reset/:token` sets the new password and logs the user in.

### 5.4 Reporting an issue (with duplicate merging)
`POST /issue/new` (multipart, up to 5 images):
1. Images stream straight to Cloudinary through `multer-storage-cloudinary` (folder `CivicWatchIssues`, jpg/png/jpeg only).
2. The API looks for an existing issue with the **same title + location + description**.
   - **Found, same user already in `reporters`** → `409 You have already reported this issue`.
   - **Found, different user** → append the reporter and the new images to the existing issue (`200`).
   - **Not found** → create a new issue with the caller as `reportedBy` and first reporter (`201`).
3. The number of reporters on an issue acts as a natural "how many people care" signal for admins.

### 5.5 Admin triage
Admin dashboard → `GET /admin/stats` (totals, pending, resolved, resolution rate, 5 newest users & reports). Reports list → `GET /issue?keyword=&page=` (4 per page). Detail page → `GET /issue/admin/:id`; status change → `PUT /issue/admin/:id`.

---

## 6. Security & Access Control

Three composable Express middlewares (`backend/middlewares/authenticate.js`):

| Middleware | Purpose |
|-----------|---------|
| `isAuthenticatedUser` | Reads JWT from `Authorization: Bearer` or `token` cookie, verifies it, loads the user into `req.user` |
| `isVerifiedUser` | Rejects (403) accounts whose email isn't verified |
| `authorizeRoles('admin')` | Rejects (403) callers whose role isn't allowed |

Routes combine them, e.g. `router.get('/stats', isAuthenticatedUser, authorizeRoles('admin'), getAdminStats)`.

The frontend mirrors this with `ProtectedRoute allowedRoles={[…]}` and `RoleBasedRedirect`, but **the API is the source of truth** — UI guards are only for UX.

Other measures: bcrypt password hashing, `select:false` on password, hashed one-time tokens with expiry, `httpOnly` cookie, CORS restricted to the frontend origin, request-body validation via Mongoose schema rules.

---

## 7. API Reference (base `/api/v1`)

**Auth** (`/auth`)
| Method & path | Access | Purpose |
|---|---|---|
| `POST /register` | public | Start registration, send verification email |
| `GET /verify-email` | public | Confirm email, create user |
| `POST /login` · `GET /logout` | public | Session |
| `POST /password/forgot` · `POST /password/reset/:token` | public | Password recovery |
| `GET /myprofile` | verified user | Current user |
| `PUT /password/change` | verified user | Change password |
| `PUT /update-profile` | verified user | Update name/avatar (multipart `avatar`) |
| `GET /admin/users`, `GET/PUT/DELETE /admin/user/:id` | admin | User management |

**Issues** (`/issue`)
| Method & path | Access | Purpose |
|---|---|---|
| `POST /new` | user | Create/merge a report (≤5 images) |
| `GET /my-reports` | user | The caller's reports |
| `GET /user/stats` | user | The caller's report counts |
| `GET /` | user | List/search/filter/paginate issues |
| `DELETE /:id` | user | Delete a report (reporter only) |
| `GET /admin` · `GET/PUT /admin/:id` | admin | List, read, update an issue |

**Admin** (`/admin`)
| Method & path | Access | Purpose |
|---|---|---|
| `GET /stats` | admin | Dashboard numbers |
| `GET/PUT/DELETE /users/:id`, `PUT /users/:id/promote` | admin | User management / promotion |

### Search, filter, pagination
`backend/utils/apiFeatures.js` is a small chainable query builder: `search()` (case-insensitive regex on title/description/pincode via `?keyword=`), `filter()` (direct match like `?status=Pending`, and operators like `?severity[gte]=3`), `paginate(n)` (`?page=2`).

### Response & error shape
Success: `{ success: true, ... }`. Errors: `{ success: false, message }`, produced by `ErrorHandler` + `catchAsyncError` (async errors are forwarded to Express' error handler, so controllers need no try/catch).

---

## 8. Frontend Design

### Pages (React Router)
- **Public:** Welcome, Login, Register, ForgotPassword, ResetPassword, VerifyEmail, NotAuthorized
- **User** (inside `UserLayout` with `UserNavbar`): Dashboard, MyReports, NewReport, Profile, Settings
- **Admin:** AdminDashboard, AdminReports, AdminReportDetails, AdminUsers, AdminProfilePage, AdminSettings
- **Shared:** ChangePassword

### State management
Redux Toolkit store with three slices:
| Slice | Owns |
|---|---|
| `auth` | current user, `isAuthenticated`, loading/error; thunks: login, register, loadUser, logout, forgot/change password, update profile, upload avatar |
| `user` | the citizen's stats and reports; thunks: fetchUserStats, fetchMyReports, createNewReport, deleteReport |
| `admin` | admin stats, all reports, selected report, users; thunks for every admin operation |

Components dispatch async thunks; thunks call the API via Axios; slices store results; components read with `useSelector`.

### Reusable components
`StatCard`, `DashboardCard`, `ConfirmationModal`, `LoadingSpinner`, `RefreshButton`, `AddReportButton`, `UserNavbar`, `ProtectedRoute`, `RoleBasedRedirect`.

### Feedback
`react-toastify` toasts for success/error messages.

---

## 9. Repository Layout

```
CivicWatch/
├── package.json            # backend deps + scripts (start, dev, seeder, build)
├── backend/
│   ├── server.js           # load env, connect DB, start HTTP server
│   ├── app.js              # Express app, middleware, route mounting
│   ├── config/             # database.js (+ config.env, not committed)
│   ├── routes/             # auth.js · issue.js · admin.js
│   ├── controllers/        # authController · issueController · adminController
│   ├── models/             # userModel · issueModel · verificationModel
│   ├── middlewares/        # authenticate · upload · error · catchAsyncError
│   ├── utils/              # jwt · email · cloudinary · apiFeatures · errorhandler · seeder
│   └── data/               # issues.json seed file
├── frontend/
│   └── src/
│       ├── App.js          # all routes
│       ├── pages/          # Auth · User · Admin · shared pages
│       ├── components/     # reusable UI
│       ├── redux/          # store.js + slices/
│       ├── services/api.js # Axios instance with auth interceptor
│       └── utils/          # axiosConfig
└── docs/                   # this document and TECH_STACK.md
```

---

## 10. Configuration

Backend `backend/config/config.env` (never commit):
`PORT` (default 8000), `NODE_ENV`, `DB_LOCAL_URL`, `FRONTEND_URL`, `JWT_SECRET`, `JWT_EXPIRES_TIME`, `COOKIE_EXPIRES_TIME`, `SMTP_HOST/PORT/USER/PASSWORD/FROM_NAME/FROM_EMAIL`, `CLOUDINARY_CLOUD_NAME/API_KEY/API_SECRET`.

Frontend `frontend/.env`: `REACT_APP_API_URL=http://localhost:8000/api/v1` (CRA also proxies to `:8000`).

---

## 11. Known Limitations & Suggested Next Steps

These are observations from reading the code, listed so future work can be prioritised:

1. **Hard-coded CORS origin** (`http://localhost:3000`) in `app.js` — make it `FRONTEND_URL` for deployment.
2. **Duplicate detection is exact-match** on title+location+description; near-duplicates (typos, different wording) are not merged. A geo/pincode + text-similarity check would help.
3. **Admin issue update accepts the whole request body** (`findByIdAndUpdate(req.params.id, req.body)`); restrict it to `status` (and other intended fields).
4. **Seed data mismatch** — `data/issues.json` doesn't match the current `Issue` schema (no `pincode`, `reportedBy`, `reporters[]`), so `npm run seeder` will fail validation until updated.
5. **Tokens in `localStorage`** are exposed to XSS; since an `httpOnly` cookie is already issued, relying on it alone would be safer.
6. **`register` stores the raw password in `Verification`** until verified (it is hashed only when the `User` is created); hash it before storing.
7. **Routes defined twice** — user management exists under both `/auth/admin/*` and `/admin/users/*`, and the frontend admin thunks call `POST /admin/users` which has no backend route.
8. **No automated tests, rate limiting, or Helmet** — add before production.
9. **`backend/data/` contains MongoDB data-files** (WiredTiger) committed to git; remove them and git-ignore the folder.
