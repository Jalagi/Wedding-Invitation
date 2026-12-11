# Production Deployment Guide — Royal Telugu Wedding Invitation

This guide deploys your finalized, security-hardened wedding invitation (including the **Madurai Meenakshi Amman Temple Gopurams**, **background wedding song**, and **server-authenticated `/api/*` endpoints**) to your **existing** GitHub repository and **existing** Vercel project without changing your production URL or overwriting Git history.

- **Existing GitHub Repository**: `https://github.com/Jalagi/Wedding-Invitation.git` (branch `main`)
- **Existing Vercel Project**: `wedding-invitation` (Team: `Jalagi Wedding`)

---

## 1. Verify Local Build & Exclusion of Secrets

Your `.gitignore` already excludes `.env`, `.env.*` (except `.env.example`), `.vercel`, `node_modules`, and `dist`. Never commit real keys or passwords.

Check what will be committed:
```powershell
git status
```
Confirm there is **no** `.env` file listed under untracked or staged files.

---

## 2. Configure Supabase (Required for Admin Edits, Card Archival & Multi-Device RSVPs)

1. Open your Supabase project (create a free project at [supabase.com](https://supabase.com) if you haven't yet).
2. Open **SQL Editor** → paste and run [`supabase/schema.sql`](supabase/schema.sql).
3. Add your owner email to the allowlist table (replace with your real email):
   ```sql
   insert into public.admin_users (email)
   values ('your-owner-email@example.com')
   on conflict do nothing;
   ```
4. *(Optional if using Supabase Auth in addition to password hash)* Create the same email under **Authentication → Users → Add user**.
5. From **Project Settings → API**, note down:
   - **Project URL** → `SUPABASE_URL`
   - **`service_role` secret key** → `SUPABASE_SERVICE_ROLE_KEY` (**server-only — NEVER prefix with `VITE_`**)

---

## 3. Generate Server Admin Credentials Locally

Run this once in PowerShell (replace `YOUR_STRONG_PASSWORD` with a strong private password; **do not commit the output**):

```powershell
node -e "const c=require('crypto');const s=c.randomBytes(16).toString('hex');console.log('ADMIN_PASSWORD_HASH=' + s + ':' + c.scryptSync('YOUR_STRONG_PASSWORD', s, 64).toString('hex'));console.log('ADMIN_SESSION_SECRET=' + c.randomBytes(32).toString('hex'));"
```

Save the generated `ADMIN_PASSWORD_HASH` and `ADMIN_SESSION_SECRET` temporarily to paste into Vercel.

---

## 4. Configure Environment Variables in Your Existing Vercel Project

Open **Vercel Dashboard** → **Jalagi Wedding** → **`wedding-invitation`** → **Settings → Environment Variables** and add these **Server-Only** variables (apply to **Production** and **Preview**):

| Variable Name | Required? | Purpose |
|---|---|---|
| `SUPABASE_URL` | **Required for DB/RSVPs** | Supabase Project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | **Required for DB/RSVPs** | Server-only Supabase `service_role` key |
| `ADMIN_EMAIL` | **Required for Admin** | Owner email address allowed to log in |
| `ADMIN_PASSWORD_HASH` | **Required for Admin** | `salt:scrypt_hex` generated in Step 3 |
| `ADMIN_SESSION_SECRET` | **Required for Admin** | 64-char random hex secret for signing `HttpOnly` cookies |
| `VITE_TRANSLATION_API_URL` | Optional | Public HTTPS LibreTranslate-compatible URL (never put API keys here) |

> **Important**: Never create `VITE_ADMIN_PIN`, `VITE_SUPABASE_SERVICE_ROLE_KEY`, or any secret variable starting with `VITE_`.

---

## 5. Verify Vercel Project Settings (Keep Existing Project & Domain)

In **Settings → Build and Deployment** (already configured in [`vercel.json`](vercel.json)):
- **Framework Preset**: `Vite`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Node.js Version**: `20.x` or `22.x` (24.x also supported)

Do **not** create a new Vercel project—pushing to `main` automatically deploys to your existing `wedding-invitation` project and preserves your existing `.vercel.app` domain.

---

## 6. Push Final Code to GitHub (Automatic Vercel Deployment)

Run these commands inside `c:\Users\venug\OneDrive\VSvenu\weddingCard`:

```powershell
git add -A
git commit -m "Harden security with server-side auth and add Madurai temple gopurams"
git push origin main
```

### How Automatic Deployment & Redeployment Work
- Every `git push origin main` triggers an automatic production build and deployment on your existing Vercel project (~45 seconds).
- **Important**: If you added or changed **Environment Variables** in Vercel *after* a deployment finished, go to **Vercel → Deployments → `...` on the latest deployment → Redeploy** so the serverless functions load the new environment variables.

---

## 7. Post-Deployment Verification Checklist

After Vercel shows **Ready** on your existing production URL (`https://<your-existing-domain>.vercel.app`):

1. **Public Guest Experience (Desktop & Mobile Phone)**:
   - Open `https://<your-existing-domain>.vercel.app` in an **incognito** mobile/desktop browser (no login).
   - Tap **OPEN INVITATION** → verify temple doors open and *Kalyanam Vaibhogam* plays; test the **Sound On / Sound Off** mute toggle.
   - Scratch the gold foil card (~65%) → verify names & date reveal.
   - Scroll to **Kalyana Mandapam** and **Closing Shrine** → verify both **Madurai Meenakshi Gopurams** fade in smoothly with subtle parallax and do not block text or buttons.
   - Switch languages (`EN` / `मराठी` / `తెలుగు`), verify **Tap to view** phone masking, Google Maps **Get Directions**, and **Share on WhatsApp**.
   - Submit a test RSVP → confirm success message.
2. **Unauthorized Admin & API Checks**:
   - Visit `GET https://<your-existing-domain>.vercel.app/api/admin/rsvps` directly in a browser or `curl -i` → confirm HTTP **`401 Unauthorized`**.
   - Visit `PUT https://<your-existing-domain>.vercel.app/api/admin/wedding` without auth → confirm HTTP **`401 Unauthorized`**.
3. **Admin Login, Editing, Upload & Logout**:
   - Open `https://<your-existing-domain>.vercel.app/#/admin` → verify only the login screen renders before signing in.
   - Sign in with `ADMIN_EMAIL` + your password → confirm the Wedding Invitation Manager opens and your test RSVP appears under **RSVPs**.
   - Edit a test field (or test uploading a `.jpg`/`.png`/`.pdf` card under **Upload Card (OCR)**) → click **Save Changes** → verify updates appear on the public page; also try uploading a `.svg` or `>10 MB` file and confirm it is rejected.
   - Click **Sign Out** → refresh `/#/admin` and verify the session is cleared.
4. **Security Headers Check**:
   Run in PowerShell:
   ```powershell
   curl.exe -I https://<your-existing-domain>.vercel.app/
   ```
   Verify the response headers include `Content-Security-Policy`, `Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, and `X-Robots-Tag: noindex, nofollow`.
