# AZ Expedite — Online E-Signature Agreement System

Fully functional e-signature app for the **Carrier Dispatch Non-Binding Service Agreement** (5 pages) plus Limited Power of Attorney.

## Features

- Unique, hard-to-guess signing links per client (`/sign/{token}`)
- Original PDF preserved with fillable overlays (company, representative, MC #, signature, date)
- Draw or type electronic signature
- Terms + SMS consent required before submit
- Finalized locked signed PDF + audit trail
- Admin dashboard: create agreements, copy links, filter Pending/Signed/Expired, download PDFs

## Quick start

```bash
# If Node is not installed globally, use the bundled runtime:
export PATH="$(pwd)/.tools/node/bin:$PATH"   # from Portal root, after tools install

cd esign
cp .env.example .env   # or edit existing .env
npx prisma migrate dev
npm run db:seed
npm run dev
```

Open [http://localhost:3000/admin](http://localhost:3000/admin)

Client signing links look like: `http://localhost:3000/sign/<64-char-token>`

### Default admin (from `.env`)

- Email: `admin@azexpedite.com`
- Password: `ChangeMe123!`

## Environment

| Variable | Purpose |
|----------|---------|
| `DATABASE_URL` | SQLite path (`file:./dev.db`) |
| `ADMIN_EMAIL` | Seeded admin email |
| `ADMIN_PASSWORD` | Seeded admin password |
| `SESSION_SECRET` | JWT cookie secret (16+ chars) |
| `NEXT_PUBLIC_APP_URL` | Absolute URL for links (e.g. `http://localhost:3000`) |

## Workflow

1. Admin creates an agreement (optional company / MC / pricing / expiry).
2. Copy the unique link and send via WhatsApp or email.
3. Client opens the link (no account), fills fields, signs, submits.
4. System stamps the original PDF, stores it under `storage/signed/`, and writes audit events.
5. Admin (or client) downloads the signed PDF.

## Tech

Next.js 15 · Prisma 5 + SQLite · pdf-lib · PDF.js · bcrypt + jose sessions
