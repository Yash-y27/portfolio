# Portfolio with Admin CMS

A database-driven personal portfolio (public site at `/`) with a private admin dashboard (`/admin`), built as one
Next.js app on Supabase. All content lives in Postgres; nothing is hardcoded in components.

**Status:** Phase 3 of 6 complete (public website). Phase 4 adds the admin dashboard. See the
[architecture plan](https://claude.ai/artifact/MUWGtQGkyv9Nb5VdTVXCpw) for the full design.

## Stack

| Area       | Choice                                                                                     |
| ---------- | ------------------------------------------------------------------------------------------ |
| Framework  | Next.js 16.5 (App Router, Cache Components, `proxy.ts`), React 19.3, TypeScript 6.0 strict |
| UI         | Tailwind CSS 4.3, shadcn/ui (new-york), Lucide icons                                       |
| Backend    | Supabase: Postgres 17, Auth, Storage; `@supabase/ssr` cookie sessions                      |
| Validation | Zod 4 (React Hook Form arrives with the admin forms in Phase 4)                            |
| Tests      | Vitest 5 + React Testing Library, pgTAP (`supabase test db`), Playwright 1.66 + axe        |
| Hosting    | Vercel (app), Supabase free tier (data), GitHub Actions (CI)                               |

## Project layout

```text
supabase/migrations/   SQL migrations: the only way the schema changes
supabase/tests/        pgTAP tests for RLS, storage and the contact function
supabase/seed.sql      sample content for local development only
src/app/               routes (thin); src/proxy.ts refreshes sessions and guards /admin
src/modules/           feature modules: profile (hero), projects, education, skills, contact, settings, sections
src/lib/               env parsing, Supabase clients, auth (requireAdmin, adminAction), errors
src/components/ui/     shadcn/ui components
tests/integration/     Vitest against the local Supabase stack
tests/e2e/             Playwright specs (desktop and mobile)
scripts/               local env writer and admin-account script
```

## Local setup

Requirements: Node.js 22.12+ (24 LTS recommended), Docker, npm.

```bash
npm install
npm run db:start          # starts local Supabase in Docker, applies migrations and seed
npm run env:local         # writes .env.local from the running stack
ADMIN_PASSWORD='choose-a-long-password' npm run admin:create -- you@example.com "Your Name"
npm run dev               # http://localhost:3000
```

`npm run db:reset` rebuilds the local database from migrations and seed. After changing a migration, run
`npm run db:types` to regenerate `src/lib/supabase/database.types.ts`.

## How the homepage works

`src/app/(public)/page.tsx` never names a section. It reads the enabled rows of `site_sections` in
`display_order`, looks each `key` up in `src/modules/sections/registry.ts`, validates the row's `config` with
that section's Zod schema, loads its published data, and renders its component. Rows with no registered code
are skipped and logged; a section with nothing published, or whose data fails to load, is left out.

To hide, rename or reorder a section, use `/admin/sections`. To add a new section
type, create a module with a `section.ts` (see `src/modules/skills/section.ts`) and add one line to the registry.

Public data is read through cached services (`"use cache"` with `cacheTag` per module and a one-day
`cacheLife`). Admin actions call `updateTag` for the module they change. A prerendered page (such as a project page)
may serve one stale copy while it regenerates; the next request shows the change.

## Admin dashboard

Sign in at `/admin/login` with the owner account (there is no sign-up page). From the sidebar you can:

- edit Projects, Skills, Skill categories, Experience, Education, Certifications, Services and Testimonials
  (create, edit, publish or unpublish, move up or down, delete);
- edit your Profile and Site settings, including social links;
- show, hide, rename and reorder homepage sections;
- read, archive and delete contact messages;
- turn on two-step sign-in with an authenticator app (Site > Two-step sign-in). Do this first in production.

Every content type is described once in `src/modules/<module>/admin/resource.ts` (fields, Zod schema, list
columns, cache tags) and registered in `src/modules/admin/registry.ts`. The list page, the form, validation,
uploads and cache refresh are generic, so adding a content type means adding one resource file.

Uploads go straight from the browser to Supabase Storage as the signed-in admin: Storage policies allow
admins only, and the buckets limit type and size (images up to 5 MB, PDFs up to 10 MB). Files get random
names. Before a file path is saved, the server reads the file's first bytes and refuses (and deletes) any
file whose content is not the image or PDF its name claims. When a file is replaced or its item is deleted,
the old file is removed.

## Environment variables

See `.env.example`. Never commit `.env*` files (they are git-ignored).

| Variable                               | Where                  | Purpose                                       |
| -------------------------------------- | ---------------------- | --------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`             | App (public)           | Supabase project URL                          |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | App (public)           | Publishable key; RLS protects the data        |
| `NEXT_PUBLIC_SITE_URL`                 | App (public)           | Canonical URL for metadata and auth redirects |
| `CONTACT_IP_SALT`                      | App (server)           | Salt for hashing visitor IPs (rate limiting)  |
| `SUPABASE_SECRET_KEY`                  | Scripts and tests only | Bypasses RLS. **Never set on Vercel.**        |

## Testing

```bash
npm run lint              # ESLint, zero warnings allowed
npm run typecheck         # next typegen + tsc --noEmit
npm test                  # unit and component tests (Vitest, jsdom)
npm run test:db           # pgTAP: RLS, storage and contact-function tests
npm run test:integration  # Vitest against local Supabase (needs db:start + env:local)
npm run test:e2e          # Playwright on a production build: public site (desktop, mobile), then admin
npm run test:coverage     # unit + integration with coverage thresholds (90% lines, statements, functions; 80% branches)
npm run security:secrets  # scan tracked files for keys, tokens and env files
npm run security:audit    # npm audit: production deps at moderate, all deps at high
npm run security:tests    # after the JSON reports exist: every "(security)" test ran and passed
```

Security tests have `security` in their name (usually a `describe("... (security)")` block). In CI,
`security:tests` reads the Vitest and Playwright JSON reports in `reports/` and fails if any security test was
skipped, failed or is missing.

The admin tests create a throwaway admin account with `SUPABASE_SECRET_KEY` (local stack only) and delete it
afterwards.

To run Playwright with an installed Google Chrome instead of downloading Chromium: `PW_CHANNEL=chrome npm run test:e2e`.

CI (`.github/workflows/ci.yml`) runs all of the above on every pull request and push to `main`.

## Security model (summary)

1. **Postgres RLS** is the final authority. Anonymous users read published rows only; only rows in
   `admin_profiles` can write. Contact messages are inserted only through `submit_contact_message()`, which
   validates input and rate-limits per hashed IP (5 per 10 minutes, 20 per day, 100 per hour overall).
2. **`requireAdmin()`** verifies the JWT with `getClaims()` and checks `admin_profiles` in every admin page,
   Server Action and protected Route Handler. `adminAction()` makes that step impossible to skip.
3. **`proxy.ts`** refreshes the session cookie and redirects signed-out visitors from `/admin`. It is a
   convenience, not a security boundary.
4. Public sign-up is disabled. The owner account is created once with the script above (locally) or the
   Supabase dashboard (production).
5. Sign-in gives one generic message for every failure, signs a non-admin account straight back out, and only
   redirects to `/admin` paths afterwards. After 5 failed passwords or codes in 15 minutes from one (hashed)
   IP, sign-in is refused; Supabase Auth adds its own per-IP limit.
6. **Two-step sign-in (TOTP).** Once the owner adds an authenticator app, `is_admin()` in Postgres and
   `requireAdmin()` both refuse a password-only session (`aal1`) until the code is entered, so a leaked
   password alone cannot read drafts or change anything.
7. Admin search terms are stripped to safe characters, stored file paths must match `<folder>/<uuid>.<ext>`,
   uploads are checked by their real bytes, and visitor messages are shown as plain text.
8. Security headers are built in `src/lib/security-headers.ts` (CSP, frame denial, nosniff, HSTS, COOP,
   CORP, Permissions-Policy). Scripts keep `'unsafe-inline'` because nonces would switch off Partial
   Prerendering; see the comment in that file.
9. A test (`src/security/action-audit.test.ts`) imports every Server Action file and fails if an exported action
   was not built with `adminAction()`, except the sign-in actions on an explicit allow list.

## Deployment (Supabase + Vercel, free tiers)

Do these once, in order. Nothing here needs `SUPABASE_SECRET_KEY` on Vercel.

**1. Merge to `main`.** Merge the open pull requests in order, so `main` has every phase.

**2. Create the Supabase project** at [supabase.com](https://supabase.com) (free plan). Note the database
password. Then in the dashboard:

- Authentication > Sign In / Providers: turn **off** "Allow new users to sign up".
- Authentication > URL Configuration: set Site URL to your site address (for example
  `https://your-name.vercel.app`); add it later if you do not know it yet.
- Authentication > Multi-Factor: make sure TOTP (authenticator app) is enabled.

**3. Create the tables, policies and storage buckets** from your computer, in the project folder:

```bash
npx supabase login
npx supabase link --project-ref <project-ref>   # the id in your Supabase project URL
npx supabase db push --remote                   # applies supabase/migrations; never run seed.sql here
```

This also creates the homepage sections. Your profile, projects and the rest are added from `/admin`.

**4. Create your admin account.** Authentication > Users > Add user > Create new user (your email, a long
password, "Auto Confirm User" on). Copy the user's id, then in SQL Editor run:

```sql
insert into public.admin_profiles (id, display_name) values ('<user id>', 'Your Name');
```

**5. Deploy on Vercel.** At [vercel.com](https://vercel.com) (Hobby plan), Add New > Project > Continue with GitHub, then
click Import next to this repository in the list. Don't paste the repository URL instead: Vercel then copies the
code into a new repository and deploys that copy, so later merges here never reach the site (fix it under
Project Settings > Git). Before the first deploy, add these Environment Variables (Production and Preview):

| Variable                               | Value                                                                                                    |
| -------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`             | Supabase > Project Settings > API: Project URL                                                           |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase > Project Settings > API Keys: publishable key (`sb_publishable_...`)                           |
| `NEXT_PUBLIC_SITE_URL`                 | Your site address, for example `https://your-name.vercel.app`                                            |
| `CONTACT_IP_SALT`                      | A random 64-character string: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |

Never add `SUPABASE_SECRET_KEY` to Vercel. Deploy, then put the final address in `NEXT_PUBLIC_SITE_URL` and in
Supabase's Site URL, and redeploy.

**6. First sign-in.** Open `/admin/login`, sign in, and go straight to Site > Two-step sign-in to add your
authenticator app. Then fill in Profile, Settings and your content, and publish each item.

**7. Protect the repository.** In GitHub > Settings > Branches, require the `checks` job before merging to
`main`, and turn on secret scanning with push protection.
