# Deploying CampusPin (free tier)

| Part | Host | Address |
| --- | --- | --- |
| Web (Next.js 16, `apps/web`) | Cloudflare Workers, through the OpenNext adapter (`@opennextjs/cloudflare`) | `https://campuspin.online`, `https://www.campuspin.online` |
| API (NestJS, `apps/api`) | Render, free web service | `https://api.campuspin.online` |
| Database (MySQL protocol, Prisma 7) | TiDB Cloud Starter (free) | private; only the API connects |

The browser and the Worker call the API at `https://api.campuspin.online/api/v1`. Only the API connects to the database.

Do the steps **in order**: database, then API, then web, then domains. Every value in `<angle brackets>` is
yours to fill in. Never commit a secret: secrets go in the Render dashboard only.

Templates:

- [`deploy/render.env.example`](deploy/render.env.example): every API variable for Render.
- [`deploy/cloudflare.env.example`](deploy/cloudflare.env.example): every web variable for Cloudflare.
- [`render.yaml`](render.yaml): the Render Blueprint.
- [`apps/web/wrangler.jsonc`](apps/web/wrangler.jsonc) and [`apps/web/open-next.config.ts`](apps/web/open-next.config.ts): the Cloudflare Worker setup.
- [`apps/web/.env.production`](apps/web/.env.production): public build-time values. It is committed and holds no secrets.

---

## 0. Before you start

1. **The domain must be a zone in your Cloudflare account.** Workers Custom Domains only work on a zone
   you own in Cloudflare. If `campuspin.online` is not there yet, add it (Cloudflare dashboard >
   *Add a domain*, Free plan). Then, at your registrar, replace the nameservers with the two that
   Cloudflare shows. Wait until the zone shows **Active**. Everything below assumes Cloudflare manages
   the DNS for `campuspin.online`.
2. Push the code to GitHub (`main`). Cloudflare and Render both build from the repository.
3. Have Node.js 24 and this repository on your computer. Step 1 runs the database migrations from
   your computer.

---

## 1. Database: TiDB Cloud Starter

### 1.1 Create the cluster

1. Go to <https://tidbcloud.com>, sign in, and create a cluster on the **Starter** (free) plan.
2. Pick the AWS region closest to the Render region. `render.yaml` uses Render **Singapore**, so pick
   **Singapore (ap-southeast-1)** if it is offered. The API sends several queries per page, so keeping
   them close matters more than closeness to the users.
3. Open the cluster, then **SQL Editor**, and run:

   ```sql
   CREATE DATABASE IF NOT EXISTS campuspin;
   ```

### 1.2 Get the connection string

1. Open the cluster, then **Connect**. Choose **Public** endpoint and **Connect With: Prisma**, then
   generate or reset the password. Copy the user (it looks like `xxxxxxxx.root`), the password and the host
   (it looks like `gateway01.<region>.prod.aws.tidbcloud.com`). The port is 4000.
2. Build the URL. `sslaccept=strict` is required: TiDB Cloud only accepts TLS. The other parameters
   give a remote database enough time and keep the pool small:

   ```text
   mysql://<TIDB_USER>:<TIDB_PASSWORD>@<TIDB_HOST>:4000/campuspin?sslaccept=strict&connect_timeout=10&pool_timeout=10&connection_limit=5
   ```

   URL-encode special characters in the password: `@` becomes `%40`, `:` becomes `%3A`, `/` becomes
   `%2F` and `#` becomes `%23`.

   The same URL serves both the Prisma CLI (migrations) and the API at runtime. The API's MariaDB
   driver adapter reads `sslaccept`, `connect_timeout`, `pool_timeout` and `connection_limit`, and
   uses Prisma's own names for them.

### 1.3 TiDB compatibility: what to know

The schema and the migrations were checked against TiDB's MySQL compatibility:

| Feature | Used by CampusPin | On TiDB |
| --- | --- | --- |
| Foreign keys | everywhere | Enforced (GA since TiDB v8.5). |
| `CHECK` constraints | the first migrations (ratings 1–5, latitude, and others) | **Parsed but not enforced** unless `tidb_enable_check_constraint` is ON. The API validates the same rules on every input, so the app behaves the same. The database just does not double-check. |
| `FULLTEXT` index plus `MATCH … AGAINST` | place search ranked by relevance (`places_name_description_idx`) | **Only TiDB Cloud Starter clusters in certain AWS regions** support FULLTEXT. Elsewhere, see 1.5. |
| `SELECT … FOR UPDATE`, `ON DUPLICATE KEY UPDATE`, `DATE_ADD`, `utf8mb4_unicode_ci` | listing credits, ratings, stats | Supported. |
| Spatial types, triggers, stored procedures | not used | n/a |

### 1.4 Run the migrations (from your computer, once per schema change)

`prisma migrate deploy` applies only migrations that have not run yet. It never resets and never
drops a database. **Never** run `npm run db:migrate` (that is `prisma migrate dev`), `prisma migrate
reset` or `prisma db push` against production.

PowerShell, from the repository root:

```powershell
# The URL lives only in this terminal session. It is not written to any file.
$env:DATABASE_URL = "mysql://<TIDB_USER>:<TIDB_PASSWORD>@<TIDB_HOST>:4000/campuspin?sslaccept=strict&connect_timeout=10&pool_timeout=10&connection_limit=5"

# Stop local dev servers first if you update dependencies (Windows locks files they use).
npm install
npm run build:packages

# 1) Look first: lists the migrations that would be applied. Changes nothing.
npm run db:migrate:status

# 2) Apply the pending migrations.
npm run db:migrate:deploy

# 3) Reference data: roles, permissions, categories, business types. Additive and safe to re-run.
#    It never creates the demo admin or demo data (the seed refuses that in production).
$env:NODE_ENV = "production"
npm run db:seed:reference

# 4) Clean up the terminal.
Remove-Item Env:DATABASE_URL, Env:NODE_ENV
```

On macOS or Linux, use `export DATABASE_URL="..."` and `export NODE_ENV=production`, then `unset` both.

> `apps/api/.env` still holds your **local** XAMPP URL. A `DATABASE_URL` set in the terminal takes
> precedence over the file, both for Prisma (`prisma.config.ts`) and for the seed. Check the target that
> `db:migrate:status` prints before running step 2.

Optional: load a region's real place data. This adds colleges and places and changes nothing else:
`npm run db:import:ahmednagar -w @platform/api`, or `db:import:pune`, or `db:import:nashik`, with the
same `$env:DATABASE_URL` set.

### 1.5 FULLTEXT search

Run this in the TiDB **SQL Editor** after step 1.4:

```sql
SHOW INDEX FROM places WHERE Key_name = 'places_name_description_idx';
SELECT id FROM places WHERE MATCH(name, description) AGAINST ('cafe') LIMIT 1;
```

- **Both work**: set `SEARCH_FULLTEXT=true` on Render to get relevance-ranked place search.
- **Otherwise**: keep `SEARCH_FULLTEXT=false`, which is the default in `render.yaml`. Search still finds
  the same places (it uses `LIKE` on name, description and address) and ranks them by name, distance
  and verified status. Only the text-relevance score is skipped.

**If `db:migrate:deploy` stops at `20260923141135_add_place_fulltext_search`** (TiDB rejected the
FULLTEXT index): that migration has only one statement, the index. A DDL statement that failed
changed nothing, so it is safe to mark the migration as applied without the index and continue:

```powershell
# Runs inside apps/api, where prisma.config.ts is. Uses the same $env:DATABASE_URL.
npm exec -w @platform/api -- prisma migrate resolve --applied 20260923141135_add_place_fulltext_search
npm run db:migrate:deploy
```

Then keep `SEARCH_FULLTEXT=false`. Do not use `migrate resolve` for any other migration without
reading what it contains first.

### 1.6 The first admin account

There is no admin bootstrap script yet. The demo seed admin is development-only. To create the first admin:

1. Once the site is live (step 4), register a normal account with your own email and verify it.
2. In the TiDB **SQL Editor**, grant it `SUPER_ADMIN`. This adds one row and changes nothing else:

   ```sql
   INSERT INTO user_roles (userId, roleId)
   SELECT u.id, r.id FROM users u JOIN roles r ON r.`key` = 'SUPER_ADMIN'
   WHERE u.email = '<your-email>';
   ```

3. Sign out and back in at `https://campuspin.online/admin/login`.

---

## 2. API: Render

### 2.1 Create the service from the Blueprint

1. <https://dashboard.render.com> > **New** > **Blueprint**. Connect GitHub and pick the `campuspin`
   repository on branch `main`. Render reads [`render.yaml`](render.yaml):
   - **Build:** `npm ci --include=dev && npm run build:packages && npm run build -w @platform/api`.
     This runs `prisma generate`, then `nest build`.
   - **Start:** `npm run start -w @platform/api`, which runs `node dist/main.js` in `apps/api`.
   - **Health check:** `/api/v1/health`.
   - **Node:** 24, from `NODE_VERSION`.
2. Render asks for the `sync: false` secrets. Enter them (see [`deploy/render.env.example`](deploy/render.env.example)):

   | Key | Value |
   | --- | --- |
   | `DATABASE_URL` | the TiDB URL from 1.2 |
   | `JWT_ACCESS_SECRET` | a random 48+ character value |
   | `JWT_REFRESH_SECRET` | a **different** random 48+ character value |
   | `EMAIL_FROM` | for example `CampusPin <your-sender@gmail.com>` |
   | `SMTP_USER` | the SMTP login (for Gmail: the address) |
   | `SMTP_PASS` | the SMTP password (for Gmail: an *app password*, which needs 2-Step Verification) |

   Generate each JWT secret with:

   ```powershell
   node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"
   ```

3. **Apply** the Blueprint. Wait for the first deploy to finish.

**Do not set `PORT`.** Render injects it, and the API binds `0.0.0.0` when `NODE_ENV=production`.

The API **refuses to start** in production if a JWT secret is missing or a placeholder, or if
`EMAIL_PROVIDER` is not `smtp`. The deploy log says exactly which one.

### 2.2 Check it

Replace `campuspin-api` below if Render gave the service another subdomain:

```text
https://campuspin-api.onrender.com/api/v1/health            -> 200, "API is running"
https://campuspin-api.onrender.com/api/v1/health/database   -> 200 when TiDB answers (503 + a reason otherwise)
```

If `/health/database` fails, the response tells you why. `ACCESS_DENIED` means the user or password
is wrong. `SERVER_UNREACHABLE` or `TIMEOUT` means the host or port is wrong, or `sslaccept=strict` is missing.

### 2.3 Custom domain `api.campuspin.online`

1. Render > `campuspin-api` > **Settings** > **Custom Domains** > **Add** `api.campuspin.online`.
   Render shows the target, for example `campuspin-api.onrender.com`.
2. Cloudflare > `campuspin.online` > **DNS** > **Add record**:
   - Type `CNAME`, Name `api`, Target = the `onrender.com` host that Render showed.
   - **Proxy status: DNS only (grey cloud).** Render issues the TLS certificate itself. `TRUST_PROXY=true`
     is set for exactly one proxy hop, Render's own.
3. Back in Render, click **Verify**. The certificate takes a few minutes.
4. Check `https://api.campuspin.online/api/v1/health`.

### 2.4 Free-plan behaviour (Render)

- The service **sleeps after about 15 minutes without traffic**. The next request wakes it, which takes
  up to about a minute. Pages that need the API are slow for that first visitor.
- **There is no persistent disk on the free plan.** `UPLOAD_DIR` and `PRIVATE_UPLOAD_DIR` live on the
  instance's disk, which is **wiped on every deploy, restart and sleep**. Uploaded photos and student ID
  images are therefore lost. Before relying on uploads in production, move image storage to object
  storage (for example Cloudflare R2), or use a paid Render instance with a disk. That is a code change
  this setup does not make.
- **Pre-deploy commands are not on the free plan.** That is why migrations run from your computer
  (1.4). Run them **before** pushing code that needs a new migration. Migrations here are additive.
- Cron jobs are not free. `npm run auth:purge-tokens` (it deletes expired tokens) can be run by hand from
  your computer now and then, with the production `DATABASE_URL` set in the terminal.

---

## 3. Web: Cloudflare Workers

The web app is **not** a static export. It uses server rendering, dynamic routes and redirects, so it
runs as a Worker through `@opennextjs/cloudflare`. `next build` runs first, then the adapter turns
`.next` into `.open-next/worker.js` plus static assets.

### 3.1 Why the build said "NEXT_PUBLIC_API_URL missing"

`apps/web/src/lib/env.ts` requires `NEXT_PUBLIC_API_URL`. Next.js **inlines** every `NEXT_PUBLIC_*`
value when it **builds**. A value added under the Worker's runtime *Variables and Secrets* is never
seen by `next build`. Two fixes are now in place:

- `apps/web/.env.production` (committed, public values only) provides `NEXT_PUBLIC_API_URL`,
  `NEXT_PUBLIC_SITE_URL` and `NEXT_PUBLIC_BRAND_NAME` to every production build.
- To change a value without a commit, set it under **Settings > Build > Build variables and secrets**.
  A variable from the dashboard overrides the file. Every change needs a new build.

### 3.2 Create the Worker from Git (Workers Builds)

1. Cloudflare dashboard > **Workers & Pages** > **Create** > **Import a repository**. Pick the `campuspin`
   GitHub repository.
2. Settings:

   | Setting | Value |
   | --- | --- |
   | Project / Worker name | `campuspin-web` (must equal `name` in `apps/web/wrangler.jsonc`) |
   | Production branch | `main` |
   | Root directory | `apps/web` |
   | Build command | `cd ../.. && npm ci && npm run cf:build -w @platform/web` |
   | Deploy command | `npx opennextjs-cloudflare deploy` |
   | Non-production branch deploy command | `npx opennextjs-cloudflare upload` (optional: preview versions) |

   The build installs the whole workspace from the repository root, using the root lockfile. Then it
   builds `packages/contracts` and `packages/api-client` (the web `prebuild`), runs `next build`, and
   writes `.open-next/`. The deploy command runs in `apps/web`, where `wrangler.jsonc` is.

3. **Settings > Build > Build variables and secrets**: add `NODE_VERSION` = `24`. The repository needs
   Node 24 or later. Add any optional `NEXT_PUBLIC_*` values from
   [`deploy/cloudflare.env.example`](deploy/cloudflare.env.example), such as the support email and the
   legal pages.
4. **Save and Deploy**. The Worker answers at `https://campuspin-web.<your-subdomain>.workers.dev`.

**Deploying from your computer** (optional, instead of Git): `npx wrangler login`, then
`npm run cf:build -w @platform/web` and `npm run cf:deploy -w @platform/web`. OpenNext does not
guarantee Windows support, so prefer Workers Builds, or use WSL.

### 3.3 Custom domains `campuspin.online` and `www.campuspin.online`

Do this after 2.3, so the API domain works first.

1. In Cloudflare DNS, check that **no** existing `A`, `AAAA` or `CNAME` record exists for
   `campuspin.online` (`@`) or `www`. A Custom Domain cannot be created on a hostname that already has a
   CNAME. Only remove records you know are unused, such as parking records from the registrar.
   Leave mail records (`MX`, `TXT`) alone.
2. Workers & Pages > `campuspin-web` > **Settings** > **Domains & Routes** > **Add** > **Custom domain** >
   `campuspin.online`. Cloudflare creates the DNS record and certificate itself.
3. Repeat for `www.campuspin.online`.
4. Optional, recommended for SEO: serve one canonical address. Cloudflare > **Rules** > **Redirect Rules**
   > template *Redirect from WWW to root*. This gives a 301 from `www.campuspin.online/*` to
   `https://campuspin.online/${1}`. `NEXT_PUBLIC_SITE_URL` already says `https://campuspin.online`.
   If you add the redirect, step 3 can be skipped. Cloudflare's template then uses a proxied DNS record
   for `www` instead.

The API's `CORS_ORIGINS` already allows both `https://campuspin.online` and `https://www.campuspin.online`.

### 3.4 Free-plan behaviour (Workers)

- 100,000 requests a day, then error 1027 until the next day.
- **10 ms of CPU time per request.** Waiting for the API does not count, but rendering does. Heavy
  server-rendered pages can hit the limit (error 1102). If that happens in Workers Logs (enabled in
  `wrangler.jsonc`), the Workers Paid plan raises the limit.
- No incremental cache is configured (`open-next.config.ts`). The `fetch(..., { next: { revalidate } })`
  results are not kept between requests, so pages always show fresh API data. To cache, add an R2 or KV
  incremental cache later (OpenNext docs: *Caching*).

---

## 4. End-to-end check

1. `https://api.campuspin.online/api/v1/health` returns 200, and `/api/v1/health/database` returns 200.
2. `https://campuspin.online` and `https://www.campuspin.online` load the home page.
3. In the browser dev tools **Network** tab, API calls go to `https://api.campuspin.online/api/v1/...`
   with no CORS errors.
4. Register an account. The verification email arrives (SMTP works). Sign in, then create the first
   admin (1.6).
5. Search for places. If search errors with `SEARCH_FULLTEXT=true`, set it to `false` (1.5).

## 5. Updating later

- **Code only:** push to `main`. Cloudflare rebuilds the web app. Render rebuilds the API when `apps/api`,
  `packages`, the lockfile or `render.yaml` changed (`buildFilter`).
- **A new Prisma migration:** run 1.4 (`db:migrate:status`, then `db:migrate:deploy`) against TiDB
  **first**, then push.
- **Changing a `NEXT_PUBLIC_*` value:** change it in `apps/web/.env.production` or in the Build
  variables, then rebuild.

## 6. Environment variables: reference

| Where | Variable | Required | Notes |
| --- | --- | --- | --- |
| Cloudflare (build) | `NEXT_PUBLIC_API_URL` | yes | `https://api.campuspin.online/api/v1` (in `.env.production`) |
| Cloudflare (build) | `NEXT_PUBLIC_SITE_URL` | yes | `https://campuspin.online` (in `.env.production`) |
| Cloudflare (build) | `NEXT_PUBLIC_BRAND_NAME` | no | `CampusPin` |
| Cloudflare (build) | `NODE_VERSION` | yes | `24` |
| Cloudflare (build) | `NEXT_PUBLIC_SUPPORT_EMAIL`, `NEXT_PUBLIC_LEGAL_*`, `NEXT_PUBLIC_GRIEVANCE_*` | no | legal pages and support (IT Rules 2021: publish the Grievance Officer) |
| Render | `NODE_ENV` | yes | `production` |
| Render | `DATABASE_URL` | yes, **secret** | TiDB URL with `sslaccept=strict` |
| Render | `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET` | yes, **secret** | two different values, 48+ characters each |
| Render | `EMAIL_PROVIDER`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE` | yes | `smtp`, `smtp.gmail.com`, `587`, `false` |
| Render | `EMAIL_FROM`, `SMTP_USER`, `SMTP_PASS` | yes, **secret** | sender and credentials |
| Render | `API_BASE_URL`, `WEB_BASE_URL`, `CORS_ORIGINS` | yes | in `render.yaml` |
| Render | `TRUST_PROXY` | yes | `true` |
| Render | `SEARCH_FULLTEXT` | no | `false` unless TiDB supports FULLTEXT (1.5) |
| Render | `SWAGGER_ENABLED` | no | `false`. Set `true` to publish `/api/docs`. |
| Render | `HOST` | no | defaults to `0.0.0.0` in production |
| Render | `PORT` | **do not set** | Render injects it |

The full list with defaults is in `apps/api/.env.example` and `apps/web/.env.example`.

## 7. Local commands that mirror the hosts

```powershell
npm ci
npm run build:packages
npm run build -w @platform/api                  # what Render runs (plus npm ci --include=dev)
npm run build -w @platform/web                  # plain next build
npm run cf:build -w @platform/web               # what Cloudflare runs (next build + OpenNext)
npm run cf:preview -w @platform/web             # run the built Worker locally in workerd
npm test                                        # unit tests, no database needed
```

## 8. Android app (APK, downloaded from the website)

The app is not on the Play Store. People download the APK from `https://campuspin.online/download`
(page: `apps/web/src/app/(public)/download/page.tsx`, numbers: `apps/web/src/constants/app-download.ts`).

### 8.1 The signing key: back it up

`apps/mobile/credentials/` holds `campuspin-release.jks` and `keystore.properties` (its passwords).
Both are git-ignored and exist only on the computer that made them. **Copy that folder to a safe
place (an encrypted USB drive or a password manager).** Android installs an update over the old
app only when it is signed with the same key: lose it, and every user has to uninstall and
reinstall (losing what the app stored on the phone).

### 8.2 Build a new version (Windows, no Android Studio)

One-time setup, already done on the build computer: JDK 17 (Temurin), Android SDK in
`D:\Android\Sdk` (platform 36, build-tools 36.0.0, NDK 27.1.12297006, CMake 3.22.1).

1. Raise the version in `apps/mobile/app.json` (`expo.version`, and add
   `"android": { "versionCode": N }` one higher than the last build).
2. In PowerShell:

```powershell
cd apps/mobile
$env:JAVA_HOME = 'C:\Program Files\Eclipse Adoptium\jdk-17.0.17.10-hotspot'
$env:ANDROID_HOME = 'D:\Android\Sdk'
$env:GRADLE_USER_HOME = 'D:\Devops\.gradle-home'   # keeps Gradle's cache off the C: drive
$env:NODE_ENV = 'production'                       # reads apps/mobile/.env.production (API URL)
$env:CI = '1'; npx expo prebuild --platform android --clean --no-install
git checkout -- package.json                       # prebuild rewrites the android/ios scripts
cd android; .\gradlew.bat assembleRelease --no-daemon
```

3. The APK is `apps/mobile/android/app/build/outputs/apk/release/app-release.apk` (about 48 MB).
   Rename it `campuspin-<version>.apk`, upload it (8.3), then update `version`, `fileName`,
   `sizeMb`, `sha256` (`certutil -hashfile <file> SHA256`) and `released` in `app-download.ts`.
   Version 1.0.0 is kept at `D:\Devops\campuspin-release\campuspin-1.0.0.apk`.
4. After the website serves the new APK: **Admin → Mobile app**, set **Latest version** to the new
   version and save. Installed apps that are older then ask, once, to update (they check on start
   and every hour). Set **Minimum version** only when older apps would break (for example after an
   API change they cannot handle): older apps then show only "Update required". The 1.0.0 APK
   already published does not have this check.

Version 1.0.0 has neither the update check nor the launch gate (Admin → Site access): before
launch, anyone who installs a 1.0.0 APK gets the full app. Build and upload the next version
before sharing the APK widely.

### 8.3 Notes

- The build targets real phones only (ARM: `armeabi-v7a`, `arm64-v8a`, set by
  `apps/mobile/plugins/with-release-signing.js`), Android 7.0 and newer.
- **Maps:** without a Google Maps API key the app shows a placeholder with an "Open map" button
  instead of the map (a release build with no key would crash on a map screen). To get real maps,
  create a key for "Maps SDK for Android" in Google Cloud, set `GOOGLE_MAPS_API_KEY` in the
  terminal before `expo prebuild`, and rebuild.
- **Where the APK lives (8.3):** Workers static assets allow at most 25 MiB per file, and the APK
  is about 48 MB, so it must NOT go in `apps/web/public/` (the deploy would fail; `*.apk` is
  git-ignored for that reason). Host it on one of:
  - **Cloudflare R2** (free up to 10 GB): R2 → Create bucket `campuspin-downloads` → upload the
    APK → Settings → Custom domain `downloads.campuspin.online` (or enable the r2.dev URL).
  - **GitHub Releases** (free): a release on the repository with the APK attached. Note that the
    repository owner name is visible in that link.
  Then set `NEXT_PUBLIC_APK_URL` (for example
  `https://downloads.campuspin.online/campuspin-1.0.0.apk`) under Cloudflare → Settings → Build
  variables, and redeploy. Until it is set, the download button says "coming soon".
- Size: native libraries are compressed (`expo.useLegacyPackaging`). R8 code shrinking
  (`android.enableMinifyInReleaseBuilds`) would make it smaller still but is off until a build is
  tested on a real phone.
- The app talks to `https://api.campuspin.online/api/v1` (`apps/mobile/.env.production`), so it
  works only once the API is deployed and that domain points at it.
