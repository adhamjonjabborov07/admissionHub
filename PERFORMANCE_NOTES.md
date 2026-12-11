# UniPath performance measurements

## December 10, 2026 production audit

The pre-change mobile results are preserved in [docs/performance-baseline.json](docs/performance-baseline.json). The starting working tree had a missing detail component and a syntax error in the scholarship query, so a fresh production baseline could not run before those fixes. The saved baseline did not contain INP samples or per-route database traces.

The after run used an isolated Next.js production build, a SQLite copy seeded with all 116 universities, and Lighthouse mobile simulated throttling. This is a one-run local sample per route. Lighthouse script transfer includes scripts requested during the audit. A separate Chromium pass records compressed JavaScript requested through the load event and individual observed input samples. These lab input samples cannot establish field INP. Prisma counts are from sequential, signed-out production requests after the server readiness check and may include warm cache hits.

| Route | Perf score | LCP (ms) | CLS | TTFB (ms) | Lighthouse script transfer (kB) | Initial JS gzip after (kB) | DB queries after |
|---|---:|---:|---:|---:|---:|---:|---:|
| `/` | 68 → 85 | 3345 → 1320 | 0 → 0 | 1139 → 126 | 184.9 → 172.2 | 164.2 | 0 / 0 ms |
| `/universities` | 72 → 70 | 1319 → 2430 | 0 → 0 | 214 → 163 | 191.2 → 184.2 | 175.8 | 0 / 0 ms |
| `/universities/mit` | 74 → 84 | 1344 → 945 | 0 → 0 | 83 → 75 | 203.8 → 189.5 | 167.1 | 2 / 3 ms |
| `/calculator` | 76 → 82 | 1243 → 1197 | 0 → 0 | 112 → 70 | 299.1 → 186.4 | 177.3 | 0 / 0 ms |
| `/compare` | 92 → 97 | 1093 → 957 | 0 → 0.001 | 112 → 51 | 191.6 → 176.6 | 168.3 | 0 / 0 ms |
| `/profile` | 93 → 73 | 829 → 1045 | 0.027 → 0 | 108 → 132 | 196.8 → 180.0 | 171.6 | 0 / 0 ms |

The Lighthouse gate failed. The landing met the LCP, CLS, TTFB, accessibility, and SEO thresholds. The catalog was the only route above its LCP target. Compare met the performance-score target, and every route exceeded its JavaScript budget.

Profile, calculator, detail, and catalog showed lab interaction samples below 200 ms. Field INP remains unmeasured. Observed samples were `/` no qualifying event, `/universities` 96 ms, `/universities/mit` 32 ms, `/calculator` 24 ms, `/compare` no qualifying event, `/profile` 32 ms.

The slowest SQL statement in the sampled routes selected structured scholarships and took 3 ms. The university lookup used by the same scholarship request rounded to 0 ms. Build-time reads, authenticated profile reads, and cache misses outside the recorded request windows are excluded.

Machine-readable results are in [Lighthouse](docs/performance-after.json), [browser diagnostics](docs/performance-browser.json), and [database diagnostics](docs/performance-db.json).

The bundle analyzer confirmed that React and Next.js dominate the common startup chunks. The chart library still exists in an asynchronous chunk and now loads when the user opens the chart. The index endpoint is prerendered, and the build enumerates all 116 detail slugs. Cookie-dependent rendering still applies to the shared authenticated and localized UI. The public service worker caches static resources and the public catalog, and routes interrupted offline navigations to the offline page.

Browser screenshots cover the public routes at 360, 390, 768, and 1280 px, with dark-mode captures of the main flows. See [docs/screenshots](docs/screenshots).

Lint and the production build passed. Vitest passed 51 tests. Playwright passed 13 tests and skipped the duplicate mobile screenshot run. The map grid was corrected after the main audit, then rebuilt and recaptured at all four widths. The follow-up browser scan found zero remaining overflow or page errors in the tested public routes.

The data report counted 4 universities with structured scholarships, 2 with institution-published acceptance rates, and 94 with a licensed campus photo. The link checker reached 208 of 228 URLs, encountered access or rate limits for 18, and timed out on 2 (Toronto and Webster Tashkent).

## Earlier historical measurements

## 1. Root Causes Diagnosed
1. **Dev mode vs Production server compilation:** In `npm run dev`, Next.js compiles routes lazily on first navigation (`Compiled / in 17.2s (1216 modules)` -> `GET / 200 in 19302ms`; `Compiled /calculator in 9.6s (1917 modules)` -> `GET /calculator 200 in 10259ms`), making localhost feel slow compared to `npm run build && npm run start` (`Ready in 874ms`).
2. **Client `/api/auth/session` waterfall on every page mount:** `SessionProvider` previously started in `loading` state and fetched `/api/auth/session` on every navigation before `Providers` could hydrate guest/user state (`GET /api/auth/session` logged up to `6297ms`–`9862ms` during dev compilation).
3. **Heavy RSC payloads (`getAllUniversities`) on `/compare`, `/saved`, and `/calculator`:** Loading all `116` full `UniversitySummary` records (including `admissionSteps`, `requirements`, `deadlines`, descriptions) inflated HTML RSC payloads.
4. **Full RSC round-trips on filter/search/sort:** `UniversitiesExplorer.tsx` previously called `router.push(...)` on every filter change instead of filtering a compact preloaded index (`CompactUniversityIndexItem`).
5. **Uncached heavy Prisma queries & missing indexes:** List/detail queries lacked `unstable_cache` tags and DB indexes on `rankPosition`, `tuitionMinUSD`, `slug`, and `majorCategory`.
6. **Static Recharts import on `/calculator`:** Importing `recharts` synchronously added >100 kB to initial route JS.
7. **Webfont swap layout shift & synchronous checklist mount (`CLS = 0.106`):** `display: 'swap'` reflowed headings on `/universities/[slug]` and `checklist` initialized empty before `useEffect`.

## 2. Fixes Applied
- **Server Session Hydration (`app/layout.tsx` & `components/layout/Providers.tsx`):** Resolved `getServerSession(authOptions)` inside `RootLayout` and passed `session={session}` with `refetchOnWindowFocus={false}` and `refetchWhenOffline={false}`, eliminating client `/api/auth/session` waterfalls on navigation.
- **Lean Compact Index Across All List/Tool Routes:** Switched `/`, `/universities`, `/majors`, `/compare`, `/saved`, and `/calculator` to `CompactUniversityIndexItem` (`getCompactUniversityIndex`), sending `8`–`24` initial items in SSR HTML and lazily hydrating the full `116`-item index via `/api/universities?compact=1` (`Cache-Control: public, s-maxage=300`) with `window.history.replaceState` URL sync (~150ms search debounce).
- **Server-Side Caching & DB Indexes:** Cached `getCompactUniversityIndex`, `getUniversityBySlug`, and `getAllUniversities` with `unstable_cache(..., { tags: ['universities'] })`, invalidated via `revalidateTag('universities')` on admin mutations, and indexed `University` (`slug`, `country`, `type`, `dataStatus`, `rankPosition`, `tuitionMinUSD`) and `Program` (`universityId`, `majorCategory`).
- **Dynamic Import & Pagination:** Lazy-loaded `CalculatorChart` (Recharts) via `next/dynamic({ ssr: false })`, paginated `/universities` and `/majors` at `24` items/page, and applied `React.memo` + `[content-visibility:auto]` on offscreen cards.
- **Zero-CLS Self-Hosted Fonts with Local Fallback:** Configured `Inter_Tight`, `Inter`, and `JetBrains_Mono` via `next/font/google` with `display: 'optional'` and explicit `fallback` font stacks, avoiding external blocking requests and webfont layout shifts.
- **No Blur/Heavy Shadows & Optimistic UI:** Zero `backdrop-blur`/`filter: blur` rules in app/components, `loading.tsx` skeletons on routes, `React.startTransition` on guest hydration, and in-flight deduplication on Save toggles.

## 3. Measured Results (`localhost`, `2026-12-02`)

### Before / Baseline vs Production After Fixes

#### A. Dev Mode (`npm run dev` on port `3102`) vs Production (`npm run build && npm run start` on port `3100`)
| Route | Dev Cold HTTP | Dev Warm HTTP | Dev Browser `load` | **Prod Cold HTTP** | **Prod Warm HTTP** | **Prod Browser `load`** |
|---|---:|---:|---:|---:|---:|---:|
| `/` (Home) | 19,313 ms | 408 ms | 951 ms | **356 ms** | **96 ms** | **264 ms** |
| `/universities` | 6,034 ms | 161 ms | 1,214 ms | **435 ms** | **78 ms** | **177 ms** |
| `/majors` | 2,294 ms | 431 ms | 1,261 ms | **116 ms** | **82 ms** | **158 ms** |
| `/universities/mit` (Detail) | 5,505 ms | 149 ms | 1,215 ms | **170 ms** | **58 ms** | **155 ms** |
| `/calculator` | 10,264 ms | 146 ms | 802 ms | **183 ms** | **74 ms** | **129 ms** |
| `/compare` | 2,168 ms | 278 ms | 1,280 ms | **146 ms** | **66 ms** | **182 ms** |
| `/saved` | 3,524 ms | 284 ms | 822 ms | **184 ms** | **103 ms** | **139 ms** |
| `/profile` | 3,652 ms | 105 ms | 916 ms | **143 ms** | **66 ms** | **103 ms** |

- Dev server terminal logs showed first-hit module compilation bottlenecks (`Compiled / in 17.2s`, `GET / 200 in 19302ms`; `Compiled /calculator in 9.6s`, `GET /calculator 200 in 10259ms`; `GET /universities 200 in 6027ms`; `GET /universities/mit 200 in 5488ms`).
- Production server started cleanly (`✓ Ready in 874ms`) and opened every route on `localhost` in **103 ms – 264 ms** (`0.10 s – 0.26 s`, well under `1.5 s`).

#### B. Production Bundle Sizes (`next build`)
- Shared First Load JS: `87.6 kB`
- `/`: `1.93 kB` (`160 kB` First Load JS)
- `/universities`: `5.86 kB` (`164 kB` First Load JS)
- `/universities/[slug]`: `9.21 kB` (`147 kB` First Load JS)
- `/majors`: `8.02 kB` (`155 kB` First Load JS)
- `/calculator`: `9.98 kB` (`161 kB` First Load JS)
- `/compare`: `6.18 kB` (`132 kB` First Load JS)
- `/saved`: `4.27 kB` (`138 kB` First Load JS)

#### C. Mobile Lighthouse Audit (Earlier Pre-Session-Hydration Pass, 4x Throttled Mobile)
- `/universities/mit`: Performance `99`, FCP `1.3 s`, LCP `1.3 s`, TBT `130 ms`, CLS `0.000`
- `/majors`: Performance `84`, FCP `1.1 s`, LCP `1.1 s`, TBT `620 ms`, CLS `0.000`
- `/`: Performance `79`, FCP `1.2 s`, LCP `1.2 s`, TBT `930 ms`, CLS `0.000`
- `/universities`: Performance `75`, FCP `1.3 s`, LCP `1.3 s`, TBT `1,320 ms`, CLS `0.000`

#### D. Extended 9-Tab & Map Release Cold-Start Production Latencies (`next start -p 3100`)
- `/`: `200` in `952 ms` (`138 KB`)
- `/universities`: `200` in `919 ms` (`246.5 KB`)
- `/majors`: `200` in `659 ms` (`198.9 KB`)
- `/map`: `200` in `497 ms` (`124.7 KB`)
- `/universities/mit`: `200` in `571 ms` (`69.4 KB`)
- `/universities/mit/programs/computer-science-engineering-course-6-3`: `200` in `408 ms` (`66.7 KB`)
- `/essays/submit`: `200` in `455 ms` (`72.8 KB`)
- `/calculator`: `200` in `571 ms` (`119.5 KB`)
- First Load JS: `/universities/[slug]` `150 kB`, `/universities/[slug]/programs/[programSlug]` `139 kB`, `/map` `137 kB`, `/essays/submit` `120 kB` (Leaflet, markercluster, and 6 non-initial detail tabs lazy-loaded on demand via `next/dynamic`).

## December 2026 catalog release

| Production measurement | Before | After |
| --- | ---: | ---: |
| Universities catalogue first-load JavaScript | 165 kB | 150 kB |
| Majors first-load JavaScript | 156 kB | 141 kB |
| Calculator first-load JavaScript | 162 kB | 147 kB |
| Compact catalog response transferred with gzip support | 215,379 bytes | 24,344 bytes |

First-load JavaScript is the Next.js build estimate. Transfer size is from localhost using the same gzip-capable HTTP client. The updated catalog is slightly larger before compression because it contains the QS 2027 data. Local HTTP response timings varied between routes and runs.
