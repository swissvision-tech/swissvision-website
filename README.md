# SwissVision Home Optical Services

Booking site for SwissVision's private home and office eye care service in Lagos and Abuja.
Built with Next.js 16 (App Router, Server Actions) and Tailwind CSS v4.

## Pages

| URL | What it is |
|---|---|
| `/` | Home page: services, how the visit works, eyewear, corporate, locations, FAQ |
| `/book` | Appointment request form (`/book?service=family` etc. preselects a service) |
| `/privacy` | Privacy notice (template wording, so have it reviewed) |
| `/join/<CLINICIAN_INVITE_CODE>` | **Invite-only** clinician registration. Not linked anywhere, not in the sitemap, and marked `noindex` |

### The hidden clinician page
- Doctors receive the link `https://<your-domain>/join/<CLINICIAN_INVITE_CODE>`.
- Any other code returns a normal 404 (checked in `src/app/join/[code]/page.tsx`).
- The server action checks the code again, so the form can't be submitted without it.
- **To revoke all old links**, change `CLINICIAN_INVITE_CODE` and redeploy.
- The page is the Home Eye Care Practitioner Application & Onboarding form: personal details and emergency contact, qualifications and licence, clinical competence, equipment, availability and coverage, professional conduct, commercial terms, documents and a signed declaration. Questions and options live in `src/lib/clinician-schema.ts`.
- Documents (licence, CV, proof of identity, references, equipment photos) are uploaded from the applicant's browser **straight to Cloudinary**, so they never pass through Netlify. Files can be up to 10 MB each; large photos are resized in the browser first. The application email contains a private, signed link to each document.

### Document storage (Cloudinary)
1. Create a Cloudinary account and copy the **Cloud name**, **API key** and **API secret** (Settings → API Keys) into `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` and `CLOUDINARY_API_SECRET`.
2. In Cloudinary, go to **Settings → Security** and turn on **"Allow delivery of PDF and ZIP files"**. New accounts block PDF links until you do, so staff would not be able to open PDF licences and CVs.
3. Files are saved under `swissvision/practitioner-applications/` and tagged `practitioner-application`. They are stored as *authenticated* assets: not public, and viewable only through the signed links in the application email. Treat those emails as confidential, because anyone holding a link can open that document.
4. How it works: when the applicant submits, the site checks the invite code and signs one upload per file (fixed name, allowed file types only); the browser uploads to Cloudinary; the server then checks Cloudinary's signature on every upload before accepting the application.

## What happens when someone submits
1. Every field is validated on the server (`src/lib/booking-schema.ts`, `src/lib/clinician-schema.ts`).
2. The clinic gets a formatted email with all the details. **Reply-To** is set to the client, so staff can just hit reply.
3. The client gets a branded "we've received your request" email with a reference number (e.g. `SVH-7K3Q9P`).
4. Optionally, every submission is also POSTed as JSON to `SUBMISSIONS_WEBHOOK_URL`, for example a Google Apps Script that appends rows to a Google Sheet.

Spam protection: a hidden honeypot field and a minimum time to fill the form.

## Setup

```bash
npm install
cp .env.example .env.local   # then fill it in
npm run dev                  # http://localhost:3000
```

Without `SMTP_USER` / `SMTP_PASS`, emails are not sent. Submissions are printed to the server log instead, which is fine for local development.

### Email (Nodemailer via Gmail)
Emails are sent over SMTP with Nodemailer (`src/lib/notify.ts`). It is set up for Gmail for now:
1. Sign in to the Gmail account that will send the emails and turn on **2-Step Verification**.
2. Create an **App Password** at https://myaccount.google.com/apppasswords. Your normal Gmail password will not work.
3. Set `SMTP_USER` (the Gmail address), `SMTP_PASS` (the 16-character app password), `BOOKINGS_TO_EMAIL` and `CLINICIANS_TO_EMAIL`.

Things to know about Gmail:
- Emails always come **from** the Gmail address. `EMAIL_FROM` can only change the display name.
- Gmail allows about 500 emails a day. Each booking sends 2.
- **Moving to a domain mailbox later** (Zoho, Google Workspace, etc.): change `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER` and `SMTP_PASS`. No code changes are needed. Port 465 uses TLS; 587 uses STARTTLS.

If a recipient list is empty, emails go to `SMTP_USER` instead. If Gmail rejects the login, the visitor sees an error and can try again. Bookings are never silently lost.

**Checking email on the live site.** This logs in to Gmail with the server's settings and sends nothing. It shows which mail settings are present (never their values) and, if the login fails, Gmail's reason:

```sh
curl -X POST -H "x-check-key: <CLINICIAN_INVITE_CODE>" https://swissvision.netlify.app/api/mail-check
```

After changing environment variables on Netlify, redeploy: running functions keep the old values until then.

## Editing content
- **Phone numbers, addresses, email, WhatsApp number, services, time windows:** `src/lib/site.ts`
  - Set `whatsapp` (e.g. `"2347079740000"`) to show a "Message us on WhatsApp" button after booking.
- **Home page copy:** `src/app/(site)/page.tsx`
- **Photos:** see [IMAGE_PROMPTS.md](IMAGE_PROMPTS.md). Drop files into `public/images/`.
- **Logo:** `public/brand/` holds transparent versions cut from the supplied JPEG. A vector logo (SVG/AI/PDF) from the client would look sharper.

## Before launch
- [ ] Confirm the phone numbers, addresses and email in `src/lib/site.ts` (taken from swissglasses.com.ng)
- [ ] Add the WhatsApp business number
- [ ] Have the client approve the home page copy and FAQ answers
- [ ] Have the privacy notice reviewed (it collects health information, covered by the NDPA 2023)
- [ ] Add photos
- [ ] Set all environment variables on the host (Gmail app password, recipients, Cloudinary keys, a long random `CLINICIAN_INVITE_CODE`)
- [ ] In Cloudinary, allow delivery of PDF files (Settings → Security)
- [ ] Send one test booking and one test application on the live site

## Deploying
The site is hosted on Netlify, connected to this GitHub repo: every push to `main` is built by Netlify and
published to production. Build settings come from [netlify.toml](netlify.toml).

- **Environment variables** live on Netlify (Project configuration → Environment variables), not in GitHub.
- **After changing an environment variable**, redeploy: Netlify → Deploys → Trigger deploy.
  `NEXT_PUBLIC_SITE_URL` and `CLINICIAN_INVITE_CODE` are fixed at build time.
- Each production deploy uses 15 Netlify credits (300 a month on the free plan), so push to `main` in batches.
  For a change that doesn't need deploying (e.g. docs), put `[skip netlify]` in the commit message.

Outside Netlify, the app runs anywhere that runs Next.js 16, e.g. a VPS with `npm run build && npm start` (Node 20.9+).
