# Security Audit & Independent Verification Report — Royal Telugu Wedding Invitation

**Audit & Verification Date:** 2026-12-11  
**Scope:** Full-stack audit and verification across React/Vite frontend, Admin Dashboard, `localStorage` usage, Wedding Card OCR Uploader, Vercel Serverless API endpoints (`api/`), Supabase SQL/RLS schema, environment configuration, `.gitignore`, `dist/` production bundle, and HTTP security headers (`vercel.json`, `netlify.toml`, `index.html`).

---

## 1. Independent Verification Results (`PASS` / `FAIL` / `NOT TESTED`)

| # | Verification Check | Result | Evidence & Exact Scope Observed |
|---|--------------------|--------|---------------------------------|
| 1 | **Production Build & Typechecks** | **PASS** | `npx.cmd tsc -p tsconfig.api.json --noEmit` (`NodeNext` ESM resolution, `0` errors), `npm.cmd run build` (`vite build` succeeded, generated `dist/`), and `npm.cmd run lint` (`oxlint`: `0` errors, `0` warnings across 39 files). |
| 2 | **Admin Access Without Logging In** | **PASS** | `GET /api/admin/session` against local production HTTP server returned `200` with `{ "authenticated": false }`; forged `royal_admin_session` cookies returned `{ "authenticated": false }`. `AdminDashboard.tsx` fails closed on the server session gate and renders only the login form until `/api/admin/login` succeeds. *(Visual browser DOM click-through in Chrome was **NOT TESTED** because Chrome remote debugging `DevToolsActivePort` was unavailable.)* |
| 3 | **Every Admin API Endpoint Without Authentication** | **PASS** | Real HTTP `fetch()` calls against local production server returned **`401 Unauthorized`** with no cookies AND with forged cookies for all 4 protected routes: `GET /api/admin/wedding`, `PUT /api/admin/wedding`, `GET /api/admin/rsvps`, and `POST /api/admin/upload-card`. Wrong password on `POST /api/admin/login` returned `401`. |
| 4 | **Unauthorized Wedding-Detail Editing** | **PASS** *(Local HTTP)* / **NOT TESTED** *(Live Supabase)* | `PUT /api/admin/wedding` without valid server cookie returned **`401 Unauthorized`**. `supabase/schema.sql` restricts `wedding_invitations` write policy to emails present in `public.admin_users`. Live hosted Supabase Postgres RLS execution was **NOT TESTED** because no live Supabase credentials exist in this local environment. |
| 5 | **Invalid and Oversized File Uploads** | **PASS** | Authenticated HTTP `POST /api/admin/upload-card` rejected `image/svg+xml` (`400`), spoofed `<svg>` claiming `image/png` (`400`), spoofed text claiming `application/pdf` (`400`), and `> 10 MB` PNG (`400`/`413`), while accepting valid PNG magic bytes (`200`). Client `validateUploadedCardFile()` rejected `> 10 MB`, `.svg`, and spoofed `.jpg` magic bytes. |
| 6 | **Public Exposure of Private Uploaded Files** | **PASS** *(Config & Bundle)* / **NOT TESTED** *(Live Storage)* | `api/admin/upload-card.ts` and `supabase/schema.sql` configure bucket `'private-wedding-cards'` with `public: false` and return only `objectKey` (no public URL). `public/` and `dist/` contain zero uploaded private card files. Direct HTTP fetch against a live Supabase Storage bucket URL was **NOT TESTED** without live Supabase credentials. |
| 7 | **Secret Scan Across Frontend Build & Git-Tracked Files** | **PASS** | `npm.cmd audit` reported `0 vulnerabilities`. Scans of `dist/` and `git ls-files` found zero private keys, JWTs, `service_role` keys, `ADMIN_PASSWORD_HASH`, `ADMIN_SESSION_SECRET`, `VITE_ADMIN_PIN`, or `DEMO_PASSCODE` values, and confirmed `.env` is excluded by `.gitignore` (`.env.example` only is tracked). |
| 8 | **Guest-Facing Invitation Pages & Public APIs** | **PASS** *(HTTP & Assets)* / **NOT TESTED** *(Live Browser DOM)* | Real HTTP requests against local server serving `dist/` + `api/` returned `200` for `/` (`index.html` with `Sangita` and `noindex, nofollow`), `/audio/wedding-song.mp3`, `/og-wedding-card.png`, and `GET /api/public/wedding`; `POST /api/public/rsvp` validated invalid bounds (`400`). Live Chrome interactive rendering (scratch canvas, language switch, audio click) was **NOT TESTED** because Chrome remote debugging was unavailable. |
| 9 | **Security Headers in Production Configuration** | **PASS** *(Config & Local HTTP)* / **NOT TESTED** *(Live Vercel Edge)* | Verified `vercel.json` (`/((?!api/).*)` rewrite) and local server response headers include `Content-Security-Policy`, `Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, and `X-Robots-Tag: noindex, nofollow`. `netlify.toml` and `dist/index.html` (`noindex, nofollow`) verified. Live `vercel.app` HTTP response headers are **NOT TESTED** until deployed. |

---

## 2. Identified Vulnerabilities & Severity Levels

| # | Finding | Severity | Location Before Fix | Status |
|---|---------|----------|---------------------|--------|
| 1 | **Client-Side-Only Admin Auth & Hardcoded Default Passcode (`2027`)** — Prototype fallback read `VITE_ADMIN_PIN` (defaulting to `'2027'`) directly in browser JS and hinted it in UI text, allowing anyone inspecting the JS bundle to unlock Admin. | **Critical** | `src/components/AdminDashboard.tsx` | **Fixed & Verified** |
| 2 | **Missing Server-Side Authorization & Admin API Endpoints** — No backend endpoints existed to enforce authentication before mutating wedding data, viewing guest RSVPs, or accepting uploaded cards. | **Critical** | Missing `api/` layer | **Fixed & Verified** |
| 3 | **Overly Permissive Supabase RLS Policies** — Policies granted `ALL` on `wedding_invitations` and `SELECT` on `wedding_rsvps` to `to authenticated using (true)`. | **High** | `supabase/schema.sql` | **Fixed (SQL reviewed; live Postgres NOT TESTED)** |
| 4 | **Untrusted `localStorage` Persistence for Content & RSVPs** — `storageService.ts` trusted `localStorage` overrides for wedding data and stored guest RSVPs locally in unauthenticated client storage. | **High** | `src/services/storageService.ts` | **Fixed & Verified** |
| 5 | **Insecure File Upload Validation** — Lacked binary magic-byte checks, 10 MB size cap, SVG rejection, EXIF stripping, and private bucket enforcement. | **High** | `src/components/WeddingCardUploader.tsx`, `src/services/ocrService.ts` | **Fixed & Verified** |
| 6 | **`.env` Files Not Excluded in `.gitignore`** — `.gitignore` did not exclude `.env` or `.env.*` or `.vercel`. | **High** | `.gitignore` | **Fixed & Verified** |
| 7 | **Vercel SPA Rewrite Intercepting `/api/*` Routes** — `"source": "/(.*)"` rewrote all paths to `/index.html`, breaking `/api/*` routes. | **Medium** | `vercel.json` | **Fixed & Verified** |
| 8 | **Exposure of Personal Phone Numbers & Unindexed Family PII** — Raw 10-digit mobile numbers appeared in public `tel:` links and Marathi card text without masking or `noindex`. | **Medium** | `src/components/WeddingDetails.tsx`, `src/components/FamilyInvitation.tsx`, `index.html` | **Fixed & Verified** |
| 9 | **Missing Security Headers & Unvalidated External URLs** — Lacked CSP/HSTS/X-Frame-Options/X-Content-Type-Options and `javascript:` URL rejection on `publicUrlOverride` / `VITE_TRANSLATION_API_URL`. | **Medium** | `vercel.json`, `netlify.toml`, `src/components/ClosingSection.tsx`, `src/services/translationService.ts` | **Fixed & Verified** |
| 10 | **Raw Auth Error Exposure & No Rate Limiting** — Raw error messages could surface to clients, and login/RSVP lacked rate limiting. | **Low / Medium** | `src/components/AdminDashboard.tsx`, `api/` | **Fixed & Verified** |

---

## 3. Fixes Implemented

- **Server-Side Auth & Cookies (`api/_lib/auth.ts`)**: Node `crypto.scryptSync` + `timingSafeEqual` password verification (or Supabase Auth + `ADMIN_EMAIL` allowlist) issuing HMAC-SHA256 signed `HttpOnly; SameSite=Strict` cookies (`Secure` in production).
- **Protected Admin Endpoints (`api/admin/*.ts`)**: `login.ts`, `logout.ts`, `session.ts`, `wedding.ts`, `rsvps.ts`, and `upload-card.ts` all enforce `requireAdminSession()` before reading/mutating data.
- **Public Guest Endpoints (`api/public/*.ts`)**: `wedding.ts` (`GET`) and `rsvp.ts` (`POST` with rate limit and strict input validation).
- **Upload & XSS Validation (`src/utils/security.ts`, `api/_lib/validation.ts`, `src/services/ocrService.ts`)**: Binary magic-byte verification (JPEG, PNG, PDF), 10 MB limit, SVG/HTML rejection, Canvas EXIF stripping, `http(s)` URL checks, and `<` `>` / control-char stripping.
- **PII & SEO Privacy (`WeddingDetails.tsx`, `FamilyInvitation.tsx`, `index.html`)**: Masked contact numbers behind `"Tap to view"`, redacted 10-digit numbers from public Marathi card text, and added `noindex, nofollow`.
- **Database Hardening (`supabase/schema.sql`)**: Email allowlist table `public.admin_users`, `CHECK` constraints on `wedding_rsvps`, and private bucket `private-wedding-cards` (`public = false`).

---

## 4. Remaining Risks & Deployment Instructions

1. **Bundled Contact Numbers in Static Fallback (`src/data/weddingData.ts`)**: While masked in the UI until clicked, `9021610187` and `8856022912` remain in the static fallback data (`weddingData.ts`) so the `"Tap to view"` guest button works without a backend. Remove `contactNumbers` from `weddingData.ts` if you want zero phone digits in the JS bundle.
2. **Per-Instance Serverless Rate Limiting (`api/_lib/rateLimit.ts`)**: Rate-limit counters reside in memory per serverless instance; pair with Vercel Firewall or Redis if sustained distributed brute-force traffic occurs.
3. **Production Environment Variables Required**:
   - Run [`supabase/schema.sql`](supabase/schema.sql) in Supabase SQL Editor and insert your owner email into `public.admin_users`.
   - Generate server secrets locally:
     ```powershell
     node -e "const c=require('crypto');const s=c.randomBytes(16).toString('hex');console.log('ADMIN_PASSWORD_HASH=' + s + ':' + c.scryptSync('YOUR_STRONG_PASSWORD', s, 64).toString('hex'));console.log('ADMIN_SESSION_SECRET=' + c.randomBytes(32).toString('hex'));"
     ```
   - Set `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, and `ADMIN_SESSION_SECRET` in Vercel **Environment Variables** (never prefix secrets with `VITE_`).
   - Push to GitHub and verify on the live Vercel URL:
     - `curl -i https://<your-app>.vercel.app/api/admin/rsvps` returns `401`.
     - `curl -I https://<your-app>.vercel.app/` includes `Content-Security-Policy`, `Strict-Transport-Security`, `X-Frame-Options: DENY`, and `X-Robots-Tag: noindex, nofollow`.
