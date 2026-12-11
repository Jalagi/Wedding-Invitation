# Royal Telugu Wedding Invitation — Sangita & Prathamesh

An interactive luxury digital wedding invitation built with **React, Vite, TypeScript, Tailwind CSS, Framer Motion, GSAP ScrollTrigger, HTML5 Canvas, and Tesseract.js**.

## Key Features

- **Royal Telugu Cultural Theme**: Deep maroon velvet, antique gold foil, ivory parchment cards, custom Telugu Muggu/Kolam mandalas, mango leaf toranams, swaying temple bells, glowing brass diyas, sacred Kalash, banana leaves, and a GSAP-animated Kalyana Mandapam.
- **Temple Door Welcome Cover**: Starts with `"|| SHREE GANESHAYA NAMAH ||"`, gentle temple bell chime on user tap, and optional Web Audio ambient tanpura drone (never autoplays without user interaction).
- **Interactive Gold Foil Scratch Card**: Mouse + touch HTML5 Canvas scratch-to-reveal with sparkle particles and automatic completion at ~65% scratched.
- **Multilingual Support (`en`, `mr`, `te`)**: Instant switching across English, Marathi (`मराठी`), and Telugu (`తెలుగు`) while preserving proper names and venue addresses.
- **Wedding Invitation Manager (`#/admin`)**:
  - Protected owner portal (Supabase Auth when configured; prototype passcode `2027` when running without Supabase).
  - **Runtime Card Uploader**: Upload JPG/JPEG/PNG/PDF wedding cards, extract Marathi text via Tesseract.js (`mar+eng`), review/edit every extracted field, and confirm before publishing.
  - Edit couple details, venues, custom events (Haldi, Mehendi, Sangeet, Reception), translations, and view guest RSVPs.
- **WhatsApp & Mobile Sharing**: One-tap WhatsApp invitation sharing, link copy, and Web Share API support.

## Local Development

```bash
npm install
npm run dev
```

## Shared Multi-Device Persistence (Supabase)

To ensure edits made by the owner in `#/admin` appear to all wedding guests across devices:

1. Create a free Supabase project and run [`supabase/schema.sql`](supabase/schema.sql) in the SQL Editor.
2. Create an owner user in **Supabase Authentication → Users**.
3. Copy `.env.example` to `.env` and fill in:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`

> **Security Note**: Without Supabase configured, the app falls back to browser `localStorage` and a client-side prototype passcode (`VITE_ADMIN_PIN`), which is suitable only for local previewing—not secure multi-user production authentication.

## Deployment (Vercel / Netlify)

1. Push this repository to GitHub.
2. Import the repository in **Vercel** (or **Netlify**).
3. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Environment Variables (optional for static preview, required for shared live editing).
4. Deploy. `vercel.json` and `netlify.toml` are preconfigured for SPA routing.
