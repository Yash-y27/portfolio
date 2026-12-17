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

To hide or reorder a section, change its row (from `/admin/sections` once Phase 4 lands). To add a new section
type, create a module with a `section.ts` (see `src/modules/skills/section.ts`) and add one line to the registry.

Public data is read through cached services (`"use cache"` with `cacheTag` per module and a one-day
`cacheLife`). Admin actions call `updateTag` for the module they change, so edits appear immediately.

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
npm run test:e2e          # Playwright on a production build, desktop and mobile
```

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
5. Security headers (CSP, frame denial, nosniff, HSTS) are set in `next.config.ts`.

## Deployment (summary; full checklist arrives in Phase 6)

1. Create a Supabase project. In Authentication settings, turn off "Allow new users to sign up", set the site
   URL and redirect URLs to your domain, and enable MFA for the owner.
2. `npx supabase link --project-ref <ref>` then `npx supabase db push` to apply migrations. Do not run `seed.sql`.
3. Create the owner: Authentication > Users > Add user, then in the SQL editor:
   `insert into public.admin_profiles (id, display_name) values ('<user id>', 'Your Name');`
4. Import the GitHub repo into Vercel and set the public variables and `CONTACT_IP_SALT` for Production and
   Preview. Do not add `SUPABASE_SECRET_KEY`.
