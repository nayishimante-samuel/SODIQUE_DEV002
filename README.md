# NesaHub — SAMUEL EDUCATION HUB

A free, public educational library for Rwanda with a secure administrator dashboard.

- **Public site:** books, notes, TVET notes, science notes, primary/secondary notes, TTC resources, past papers & exams, assessments, teaching resources, announcements, services, about, contact, privacy and terms.
- **No public account required:** visitors can read, preview PDFs, download, like, comment, share and report comments.
- **Admin only:** the administrator uploads content from a local computer or an online URL, moderates comments/messages, manages settings and views traffic/revenue reports.
- **Project name:** `NesaHub` appears in the page title and branding alongside `SAMUEL EDUCATION HUB`.

## Technology

| Layer | Stack |
| --- | --- |
| Frontend | React 19, React Router 7, Axios, Lucide icons, Vite, custom CSS |
| Backend | Node.js, Express, REST, JWT HTTP-only cookie, CSRF token, bcryptjs, Multer, Zod |
| Database | MySQL with Prisma ORM |
| Storage | Cloudinary when configured, otherwise local `backend/uploads` |
| Deployment | Vercel for frontend, Render/Railway/VPS for backend and hosted MySQL |

## Project structure

```text
backend/
  prisma/schema.prisma       Database schema
  prisma/seed.js             Real taxonomies, settings and initial administrator
  src/config/resources.js    Public/admin resource maps and upload keys
  src/controllers/           Public, admin, auth, dashboard and settings controllers
  src/middleware/            Auth, CSRF, rate limits, upload validation
  src/routes/                API routes
frontend/
  public/logo.svg            Default logo
  src/pages/                 Public pages
  src/components/            Header, footer, cards, comments, likes and sharing
  src/admin/                 Admin dashboard, CRUD, moderation and reports
  src/styles/index.css       Complete responsive design system
```

## Local setup

### Prerequisites

- Node.js 20 or newer
- MySQL 8 or MariaDB 10.4+ (MariaDB 10.4.32 verified locally)
- npm

### 1. Create the database

```sql
CREATE DATABASE samuel_education_hub CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 2. Configure and start the backend

```powershell
cd backend
npm install
copy .env.example .env
npm run prisma:generate
npx prisma db push
npm run db:seed
npm run dev
```

The backend runs on `http://localhost:5000`.

Important backend environment values:

```dotenv
DATABASE_URL="mysql://root:@localhost:3306/samuel_education_hub"
JWT_SECRET=<long-random-secret>
ADMIN_EMAIL=nayishimantesodique@gmail.com
ADMIN_INITIAL_PASSWORD=sodique2008@
CLIENT_URL=http://localhost:5173
```

The seed script creates real taxonomies (levels, classes, subjects, trades, TTC programmes, categories and settings) and **no fake books, notes, papers or announcements**. Content is added only by the administrator.

> The seed script sets the administrator password from `ADMIN_INITIAL_PASSWORD` and clears the forced password-change flag. Re-running the seed resets that password, so only run it during setup or when you intentionally want a reset.

### 3. Configure and start the frontend

```powershell
cd frontend
npm install
copy .env.example .env
npm run dev
```

The frontend runs on `http://localhost:5173`.

```dotenv
VITE_API_URL=http://localhost:5000/api
```

## Administrator access

The admin entry point is hidden in the footer:

- Click the **Admin** link **four times within 1.5 seconds**, or
- Focus it and press **Enter/Space four times**.

Sign in with:

```text
Email:    nayishimantesodique@gmail.com
Password: sodique2008@
```

All admin API routes are protected by an HTTP-only JWT cookie, CSRF double-submit token and `requireAdmin` role enforcement. Hiding the UI is not the only protection.

## Uploading resources

The administrator can upload:

- Books
- Past papers and exams
- Notes
- Assessments
- Teaching resources
- Announcements
- Images, taxonomies, services and site settings

For each file field the admin form provides both:

1. **Choose file from this computer** — uploaded through Multer.
2. **Or paste an online link** — for Cloudinary, Dropbox, Google Drive, a personal website or any direct `https://` file URL.

When both are supplied, the locally uploaded file is used. PDFs up to 25 MB and JPG/PNG/WebP images up to 5 MB are accepted.

For production, configure Cloudinary:

```dotenv
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
CLOUDINARY_FOLDER=samuel-education-hub
```

Without Cloudinary, uploads are written to `backend/uploads`, which is not persistent on ephemeral hosts such as Render's free tier or Vercel.

## Engagement and analytics

Every uploaded resource card and detail page shows:

- Likes (`ResourceLike`)
- Comments (with moderation and reporting)
- Download count
- Watch time (`watchSeconds`)
- Download button
- Share buttons
- PDF preview where available

Public traffic is recorded with `SiteVisit`. The admin dashboard and **Reports & analytics** page show visits, unique visitors, estimated revenue, RPM, popular pages, downloads by type, charts and CSV exports.

### Revenue estimate

```text
Estimated revenue USD = (visits / 1000) × adRpm
```

`adRpm` is configurable in **Admin → Website settings → Monetization**. This is an estimate based on traffic, not a guaranteed payout. Actual earnings require an approved ad network account, live ad placements and verified traffic.

## Production deployment

### Frontend on Vercel

- Root directory: `frontend`
- Build command: `npm run build`
- Output directory: `dist`
- Environment variable: `VITE_API_URL=https://your-backend-domain/api`

`frontend/vercel.json` rewrites client-side routes to `index.html` so direct links such as `/past-papers` and `/resource/books/slug` work.

### Backend on Render/Railway/VPS

- Install command: `npm install`
- Build command: `npm run prisma:generate`
- Start command: `npm start`
- Health check: `/health`

Required environment variables:

```dotenv
NODE_ENV=production
PORT=5000
API_BASE_URL=https://your-backend-domain
CLIENT_URL=https://your-frontend-domain
DATABASE_URL=mysql://USER:PASSWORD@HOST:3306/DB_NAME?sslaccept=strict
JWT_SECRET=<at-least-48-random-characters>
ADMIN_EMAIL=nayishimantesodique@gmail.com
ADMIN_INITIAL_PASSWORD=<strong-password>
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
```

Run migrations once against the production database:

```bash
npm run prisma:deploy
```

Then run the seed once to create taxonomies and the administrator. In production, change the administrator password from the dashboard immediately after setup and remove or rotate `ADMIN_INITIAL_PASSWORD`.

### Database backups

Schedule regular dumps of the MySQL database and keep Cloudinary or persistent storage backups for uploaded files. Export CSV reports from **Admin → Reports & analytics** before deleting old traffic data.

## Useful commands

```bash
# Backend
npm run prisma:validate
npm run prisma:generate
npm run db:seed
npm run db:studio
npm start

# Frontend
npm run dev
npm run build
npm run preview
```

## Troubleshooting

- **Cannot reach the server:** confirm the backend is running and `VITE_API_URL` points to it.
- **Database errors during seed:** check `DATABASE_URL`, MySQL credentials and that the database exists.
- **Admin login fails:** run `npm run db:seed` and confirm the email/password from `.env`.
- **Uploads disappear after restart:** configure Cloudinary or use persistent storage. Local `backend/uploads` is temporary on ephemeral hosts.
- **Revenue shows `$0`:** visits are recorded after public pages are opened; adjust RPM in admin settings. It remains an estimate.
