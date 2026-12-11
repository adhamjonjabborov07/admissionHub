# UniPath — University Admissions Guide & Fit Calculator

UniPath is a bilingual/trilingual (**Uzbek Latin default**, Russian, English) university admissions guide and approximate fit calculator built specifically for high-school applicants and parents in Uzbekistan.

> **Important Disclaimer:** *Bu taxminiy moslik darajasi. Rasmiy qaror universitet tomonidan qabul qilinadi.* (This is an approximate fit level. Official admission decisions are made by the university.) UniPath never displays acceptance probability percentages.

---

## 1. Quick Start (Local Development)

**Prerequisites:** Node.js 20+ and npm 10+. No paid services or external API keys are required.

```bash
# 1. Copy environment variables (already pre-configured in .env for local SQLite)
cp .env.example .env

# 2. Install dependencies
npm install

# 3. Generate Prisma client, push schema / run migrations, and seed 12 universities + admin
npm run db:setup

# 4. Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Useful Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Next.js dev server |
| `npm run build` | Build production bundle |
| `npm run lint` | Run ESLint checks |
| `npm test` | Run Vitest unit tests (`lib/fit.test.ts`, `lib/validations.test.ts`) |
| `npm run test:e2e` | Run Playwright E2E smoke tests (`e2e/smoke.spec.ts`) |
| `npm run db:setup` | Generate Prisma Client, push schema, and seed a local database |
| `npm run db:refresh-catalog` | Update QS rankings and audited admissions data in an existing database |
| `npm run bot:telegram` | Start the UniPath Telegram worker |
| `npx tsx scripts/validate-seed.ts` | Validate seeded universities & admin integrity |

---

## 2. Environment Variables

Configure these in `.env` (see `.env.example`):

| Variable | Description | Default / Example |
| --- | --- | --- |
| `DATABASE_URL` | Prisma database connection string | `"file:./dev.db"` |
| `NEXTAUTH_URL` | Public URL of the app | `"http://localhost:3000"` |
| `NEXTAUTH_SECRET` | Random secret (>= 8 chars, 32+ recommended in prod) | `"your-random-32-char-secret"` |
| `ADMIN_EMAIL` | Seeded admin login email | `"admin@unipath.uz"` |
| `ADMIN_PASSWORD` | Unique seeded admin password for production. Use at least 12 characters. | Set in the deployment environment |
| `UNIPATH_URL` | Public website URL for the Telegram worker | `https://your-unipath-site.example` |
| `TELEGRAM_BOT_TOKEN` | BotFather token for the Telegram worker | Set in the worker's secret environment |

Seeded demo accounts for `npm run dev`:
- **Admin:** `admin@unipath.uz` / `AdminPassword2025!` (or whatever is set in `.env`)
- **Demo Student:** `student@unipath.uz` / `Student123!`

---

### Refresh an existing catalog

Run `npm run db:refresh-catalog` with the deployment's `DATABASE_URL` before starting the new release. The command applies QS 2027 rankings, verified local admissions updates and corrected official links. It preserves account, bookmark, review and checklist records and is safe to rerun. New databases get these changes from the regular seed. Production needs its own database and a fresh `NEXTAUTH_SECRET`.

### Start the Telegram worker

Set `TELEGRAM_BOT_TOKEN` and `UNIPATH_URL` as environment variables on an always-on Node.js worker with project dependencies installed, then run `npm run bot:telegram`. Use the public HTTPS website URL so users can open links on their phones. Run one worker per bot token. Telegram long polling requires any existing webhook for that token to be removed first.

Students can type a university name or use `/universitet`, `/yozgi` and `/kalkulyator`. The worker uses the live university catalog and the same summer program list as the website. If a bot token has been shared, revoke it in BotFather and set the replacement in the worker's environment.

## 3. Project Architecture

```text
├── app/
│   ├── page.tsx                     # Home (ISR, Uzbek default, search, stats, FAQ)
│   ├── universities/                # Directory (server-side filter/sort/pagination) & [slug] detail
│   ├── profile/                     # 4-step student profile wizard (guest localStorage + cloud sync)
│   ├── calculator/                  # Live What-If simulator + Recharts comparison chart
│   ├── compare/                     # Up to 4 universities side-by-side with diff highlighting
│   ├── saved/                       # Saved list, chronological deadlines, checklist progress
│   ├── auth/                        # Login, Register, Forgot Password (stub)
│   ├── admin/                       # Role-protected Admin Dashboard, CRUD, Users, Audit Log
│   ├── api/                         # Route handlers (auth, profile, merge, saved, checklist, admin/*)
│   └── summer-programs/            # Official summer programs for school students
├── components/
│   ├── ui/                          # Accessible Tailwind + CVA primitives (44px touch targets)
│   ├── layout/                      # Navbar, MobileTabBar, CommandPalette (Cmd/Ctrl+K), Providers
│   ├── university/                  # UniversityCard, FitBadge, DataStatusBadge, Timeline, SourceBox
│   ├── profile/ calculator/ compare/ saved/ admin/
├── lib/
│   ├── fit-config.ts                # Single source of truth for margins, conversion tables & weights
│   ├── fit.ts                       # Pure fit calculation engine
│   ├── fit.test.ts                  # 29 unit tests for fit logic & edge cases
│   ├── validations.ts               # Zod schemas for every form and API route
│   ├── auth.ts                      # NextAuth Credentials + bcrypt + server session guards
│   ├── universities-query.ts        # Shared server-side filter/sort/pagination query
│   └── ics.ts                       # RFC 5545 .ics calendar generator
├── messages/                        # uz.json (default), ru.json, en.json
└── prisma/                          # schema.prisma, migrations/, seed.ts
```

---

## 4. How to Add or Update a University

### Option A: Admin Panel (Recommended)
1. Sign in as an `ADMIN` user at `/auth/login`.
2. Navigate to `/admin/universities`.
3. Click **Add University** or **Edit** on any row.
4. Every edit is validated with Zod, logged in `DataChangeLog` (field, old value, new value, editor email, timestamp), and triggers `revalidatePath` so public pages update immediately.
5. You can also bulk export (`JSON` / `CSV`) or bulk import (`JSON` array).

### Option B: Seed Script (`prisma/seed.ts`)
Add or update an entry in `UNIVERSITIES_SEED` inside `prisma/seed.ts`, then run:
```bash
npm run db:seed
npx tsx scripts/validate-seed.ts
```

---

## 5. Data Verification Checklist

Before marking any university as `VERIFIED` (either in `prisma/seed.ts` or via the inline **Verify** action in `/admin/universities`):

1. **Open the official admissions / tuition page** of the university (never rely on third-party aggregators alone).
2. **Copy the exact URL** of that page into `sourceUrl`.
3. **Never guess missing numbers:** If acceptance rate, living cost, application fee, or a minimum test cutoff is not explicitly published on the official page, leave it `null`.
4. **Update `lastVerifiedAt`** to the exact date you checked. Records older than 180 days automatically display a staleness warning (`>6m`).
5. **Set `dataStatus = "VERIFIED"`** only after confirming the core numbers; otherwise keep `dataStatus = "UNVERIFIED"` so users see the *"Ma'lumot tasdiqlanmagan / Rasmiy saytda tekshiring"* badge.

---

## 6. Switching to PostgreSQL / Supabase

The database commands select the Prisma provider from `DATABASE_URL`. A `file:` URL uses SQLite. A `postgresql://` or `postgres://` URL uses PostgreSQL with the same models.

1. Set `DATABASE_URL` in your shell to the direct PostgreSQL connection string for the target database, including TLS parameters required by your host.
2. Apply the schema and load any missing universities:
   ```bash
   npm run db:push
   npm run db:seed -- --initial-catalog
   ```
   The initial catalog seed can be rerun after an interruption. It preserves existing universities and accounts. To move existing SQLite records, export and migrate them separately before switching the deployment.

---

## 7. Deploying to Vercel

1. Prepare the hosted PostgreSQL database using the commands above.
2. Configure `DATABASE_URL` and `NEXTAUTH_SECRET` in the Vercel environment for the deployment. A pooled PostgreSQL URL can be used for the app if your provider supplies one. Use a strong random auth secret and keep it stable across deployments.
3. Set `NEXTAUTH_URL` to the public HTTPS URL in the production environment.
4. Set the Vercel Build Command to `npm run build` and deploy a revision that includes the PostgreSQL build scripts. The build generates Prisma Client, verifies that the homepage's catalog tables and columns are readable, and checks that the university catalog is populated.
5. Check that `/api/health` returns HTTP 200 with a positive university count, then check `/`, `/api/auth/session`, and `/api/universities?compact=1`.

---

## 8. Known Limitations

- **Forgot Password (`/auth/forgot`):** Intentionally implemented as a rate-limited stub without an external SMTP/email API key so the app runs zero-cost out of the box.
- **Rate Limiter (`lib/rate-limit.ts`):** Uses an in-memory sliding window suitable for single-instance/dev deployments; in multi-region serverless production, back it with Redis/Upstash.
- **Currency Normalization:** Local Uzbek university tuition fees published officially in UZS (e.g., WIUT, IUT, MDIST, NUUz) are stored in approximate USD equivalents for budget comparison; exact UZS amounts are documented in the scholarship/overview notes and should be re-checked at each intake.
- **Data Freshness:** University deadlines and contract tables change annually; admins should review `/admin` regularly to refresh any records marked stale (`>6m`) or `UNVERIFIED`.
