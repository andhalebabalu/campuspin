# CampusPin

Places (messes, PGs, libraries, xerox, cafés…) around Indian colleges, plus a verified student
community, a campus buy & sell, and tools for local businesses. Launch: 1 Jan 2027 (IST); until
then a "Launching soon" gate is on (see Site access below).

## Layout

| Path | What | Notes |
|---|---|---|
| `apps/api` | NestJS 12 API, Prisma 7, MySQL (TiDB in production) | Feature modules in `src/modules/<name>/`, shared HTTP pieces in `src/common/`, DB/email/storage/config in `src/infra/` |
| `apps/web` | Next.js 16 (App Router), React 19, Tailwind 4 | Routes in `src/app/`, UI by feature in `src/features/<name>/`, API calls in `src/services/`, shared UI in `src/components/` |
| `apps/mobile` | Expo / React Native app (Expo Router) | **Not an npm workspace**: own `package-lock.json`, links the packages with `file:` |
| `packages/contracts` | zod schemas + types shared by API, web and mobile | Every request/response shape lives here, nowhere else |
| `packages/api-client` | Typed fetch client (response envelope, errors, refresh) | Used by web and mobile |
| `docs/` | Design notes written Sept–Oct 2026 | Background only; the code wins where they disagree |
| `DEPLOYMENT.md` | Current production setup (TiDB, Render, Cloudflare, APK) | Up to date |

Nested instructions: `apps/web/AGENTS.md` (Next.js 16 differs from older versions: read
`node_modules/next/dist/docs/` before Next-specific code) and `apps/mobile/AGENTS.md` (Expo rules).

Do not open: `apps/api/prisma/data/*.json` (2 MB of imported OpenStreetMap data),
`apps/api/src/generated/` (Prisma client), `package-lock.json`, `.next/`, `dist/`.

## Commands (from the repo root)

```bash
npm run dev              # builds packages, then contracts+client watch, API :3001, web :3000
npm run typecheck        # all workspaces (builds packages first)
npm run lint
npm test                 # unit tests, no database (vitest everywhere, not jest)
npm run test:e2e:db      # API end-to-end tests against a real MySQL (needs apps/api/.env)
npm run build            # packages → API → web
npm run build:packages   # after editing packages/*: the apps read their dist/
npm run db:validate      # Prisma schema
npm run cf:build -w @platform/web   # the Cloudflare (OpenNext) build CI runs
```

One API test file: `cd apps/api && npx vitest run src/modules/<x>/<file>.spec.ts`.
Mobile (in `apps/mobile`): `npx tsc --noEmit`, `npx expo lint`, `npx expo start`.

Env: `apps/api/.env` (from `.env.example`), `apps/web/.env.local` (`NEXT_PUBLIC_API_URL`). The web
app never touches the database.

## How a feature is wired

1. **Contract**: add the zod schema + inferred type to `packages/contracts/src/<area>.ts` (exported
   from `index.ts`), then `npm run build:packages`.
2. **API**: controller validates with `@Body({ schema })` / `@Query({ schema })`, sets the success
   text with `@ResponseMessage('…')`; every response is wrapped as `{ success, data, message }`.
   Errors: throw `AppException` (`src/common/http/app-exception.ts`) with an `ErrorCode` from
   contracts. Access: routes need a login unless `@Public()`; staff routes use
   `@Permissions('<resource>.<action>')` (keys in `packages/contracts/src/rbac.ts`). Staff actions
   write an audit entry (add new action names to `src/modules/audit/audit-actions.ts`).
   Business rules that need no database go in `<module>-rules.ts` with a plain unit test.
3. **Web**: a function in `src/services/<area>.service.ts` calling `apiClient` from
   `src/lib/api/client.ts` with the contract schema. Raw `fetch` is blocked by lint. Paths in
   `src/constants/routes.ts`, brand text in `src/constants/brand.ts`.
4. **Mobile**: same pattern in `apps/mobile/src/services/`. Keep its `zod` version equal to the root
   one, or the shared schemas stop type-checking.

## Database

- Schema: `apps/api/prisma/schema.prisma`; migrations in `apps/api/prisma/migrations/`.
- New migration: edit the schema, write `prisma/migrations/<timestamp>_<name>/migration.sql`, apply
  it locally with `npm run db:migrate:deploy`, then check nothing is missing: in `apps/api`,
  `npx prisma migrate diff --from-config-datasource --to-schema prisma/schema.prisma --script`
  prints "This is an empty migration" when the database matches the schema.
- Production (TiDB): only `db:migrate:status` then `db:migrate:deploy`, run before pushing the code
  that needs it. Never `prisma migrate dev`/`reset`, never drop or truncate production data.
- Seed: `npm run db:seed` (reference data + clearly labelled demo data), `db:purge-demo` removes demo.

## Deployment

Web on Cloudflare Workers via OpenNext (`apps/web/wrangler.jsonc`), API on Render (`render.yaml`),
database on TiDB Cloud. Push to `main` deploys both. When the web needs a new API field, deploy the
API first. Android APK is built locally and offered on the website `/download` page.

## Site access (pre-launch)

`apps/web/src/proxy.ts` asks the API (`GET /site/status?ip=`) whether a visitor's IP may see the
platform; others get `/site-closed` (launching / maintenance page). Staff manage the mode, allowed
IPs and early-access requests in Admin → Site access. `/admin`, the legal pages and shared student
portfolios (`/p/<slug>`) are always open (list in `apps/web/src/lib/site-access/gate.ts`).

## Conventions

- TypeScript strict, ESM (`.js` in API relative imports), Prettier (`.prettierrc.json`).
- Plain, specific UI copy; no invented reviews, testimonials or numbers presented as real.
- Stock photos only for marketing sections (credited in `apps/web/public/images/CREDITS.md`), never
  as photos of a real place.
- Git: commit only what the task changed, staging explicit paths (never `git add -A`; the tree often
  holds unrelated work in progress); don't run Prettier over the whole repo.
