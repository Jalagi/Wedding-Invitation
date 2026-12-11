# Royal Telugu Wedding Invitation — Sangita & Prathamesh

An interactive luxury digital wedding invitation built with **React, Vite, TypeScript, Tailwind CSS, Framer Motion, GSAP ScrollTrigger, HTML5 Canvas, Tesseract.js, and Vercel Serverless APIs**.

## Key Features

- **Royal Telugu Cultural Theme**: Deep maroon velvet, antique gold foil, ivory parchment cards, custom Telugu Muggu/Kolam mandalas, mango leaf toranams, swaying temple bells, glowing brass diyas, sacred Kalash, banana leaves, and a GSAP-animated Kalyana Mandapam.
- **Temple Door Welcome Cover**: Starts with `"|| SHREE GANESHAYA NAMAH ||"`, gentle temple bell chime on user tap, and plays the uploaded wedding song (*Kalyanam Vaibhogam*) on click with instant mute/unmute controls.
- **Interactive Gold Foil Scratch Card**: Mouse + touch HTML5 Canvas scratch-to-reveal with sparkle particles and automatic completion at ~65% scratched.
- **Multilingual Support (`en`, `mr`, `te`)**: Instant switching across English, Marathi (`मराठी`), and Telugu (`తెలుగు`) while preserving proper names and venue addresses.
- **Protected Wedding Invitation Manager (`#/admin`)**:
  - Server-authenticated owner portal (`/api/admin/*`) using signed `HttpOnly; SameSite=Strict` session cookies.
  - **Runtime Card Uploader**: Upload JPG/JPEG/PNG/PDF wedding cards validated with binary magic-byte checks, 10 MB limit, and EXIF-stripping Canvas sanitization; extract Marathi text via Tesseract.js (`mar+eng`), review/edit every extracted field, and confirm before publishing.
  - Edit couple details, venues, custom events (Haldi, Mehendi, Sangeet, Reception), translations, and view centralized guest RSVPs.
- **WhatsApp & Mobile Sharing**: One-tap WhatsApp invitation sharing, link copy, and Web Share API support.

## Local Development

```powershell
npm.cmd install
npm.cmd run dev
```

## Shared Multi-Device Persistence & Admin Auth (Vercel + Supabase)

See [`SECURITY_REPORT.md`](SECURITY_REPORT.md) for the complete server-side authentication and deployment checklist:

1. Create a Supabase project and run [`supabase/schema.sql`](supabase/schema.sql) in the SQL Editor, then add your owner email to `public.admin_users`.
2. Generate `ADMIN_PASSWORD_HASH` and `ADMIN_SESSION_SECRET` (see `.env.example`).
3. Set `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, and `ADMIN_SESSION_SECRET` in Vercel **Project Settings → Environment Variables** (never prefix secrets with `VITE_`).
4. Deploy to Vercel (`vercel.json` is preconfigured for `/api/*` endpoints, SPA routing, and HTTP security headers).
