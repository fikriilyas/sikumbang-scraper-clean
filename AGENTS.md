# Sikumbang Scraper - Agent Instructions

## Project Overview

This is a **monorepo-style project** with two independent parts:
- **`src/`** - TypeScript scraper (Node.js CLI) that fetches data from sikumbang.tapera.go.id
- **`web/`** - Next.js 14 frontend that displays scraped data

They share a **single SQLite database** but operate independently.

---

## Architecture

```
sikumbang.tapera.go.id
        │
        ▼ (scraper writes)
data/sikumbang.db ◄── shared SQLite DB
        │
        ├──► src/ (scraper process) — read/write
        │
        └──► web/ (Next.js) — read-only
```

**Important**: The scraper and web app are built/run separately. There is no shared build output.

---

## Database

- **Path**: `/home/joan/sikumbang-scraper/data/sikumbang.db`
- **Scraper access**: `src/db/client.ts` uses relative path, opens in write mode
- **Web access**: `web/lib/db.ts` uses **absolute path** (`/home/joan/sikumbang-scraper/data/sikumbang.db`), opens in **read-only mode** (`readonly: true`)
- **Schema**: `src/db/schema.sql` — tables: `lokasi`, `tipe_rumah`, `count_stok`, `kantor`

---

## Scraper Commands (root)

```bash
npm run scrape        # Run full scrape once (writes to DB)
npm run schedule     # Run scheduler (runs twice daily at 06:00 & 18:00 WIB)
npm run test         # Dry-run scrape (no DB writes)
npm run build        # Compile TypeScript → dist/
npm run query        # Query DB: show remaining subsidized homes
npm run stats        # Show DB statistics
```

### Scraper CLI Flags

```bash
tsx src/index.ts --dry-run          # No DB writes
tsx src/index.ts --pages 2          # Limit to N pages
tsx src/index.ts --delay 3000       # Delay between detail requests (ms)
```

### Scheduler

- Runs via `node-cron` (not system cron)
- Jadwal 1: `0 23 * * *` (06:00 WIB)
- Jadwal 2: `0 11 * * *` (18:00 WIB)
- Logs to `logs/scheduler-YYYY-MM-DD.log`
- Prioritizes new locations, refreshes 10 old locations per day

---

## Web Commands (web/)

```bash
cd web
npm run dev    # Development server (localhost:3000)
npm run build  # Production build (.next/)
npm run start  # Production server
```

The web app reads from the shared DB in read-only mode. No build step needed for scraper changes to take effect in web.

---

## Key Files

| File | Purpose |
|------|---------|
| `src/index.ts` | Main scraper entrypoint |
| `src/scheduler.ts` | Cron-based scheduled scraper |
| `src/scraper/homepage.ts` | Fetches list of locations |
| `src/scraper/detail.ts` | Fetches detail pages |
| `src/scraper/parser.ts` | HTML parsing logic |
| `src/db/client.ts` | DB connection (scraper side) |
| `src/db/repository.ts` | DB CRUD operations |
| `web/lib/db.ts` | DB connection (web side, read-only) |
| `web/app/page.tsx` | Main search/filter page |
| `web/app/api/lokasi/route.ts` | API endpoint for location data |

---

## Quirks & Gotchas

1. **DB path discrepancy**: Scraper uses relative path (`../../data/sikumbang.db` from `src/db/`), web uses absolute path. If you move the project, both must be updated.

2. **Web DB is read-only**: The Next.js API routes cannot write to the DB. All writes go through the scraper.

3. **Delay between requests**: The scraper uses 2000-2500ms delays to avoid rate limiting from sikumbang.tapera.go.id.

4. **Scheduler keeps process alive**: `npm run schedule` is a long-running process. Use `SIGINT`/`SIGTERM` to stop.

5. **No TypeScript compilation for web**: Next.js handles TypeScript automatically. The root `tsconfig.json` is only for the scraper.

6. **WAL mode**: The DB uses SQLite WAL mode (`PRAGMA journal_mode = WAL`) for concurrent read/write.

---

## Testing Changes

- **Scraper changes**: Run `npm run test -- --dry-run` to verify without writing to DB
- **Web changes**: `cd web && npm run dev` to test locally
- **No unit tests exist** — manual verification required

---

## If You Need to Modify the Scraper

1. The target URL is `https://sikumbang.tapera.go.id` (defined in `src/scraper/homepage.ts` and `src/scraper/detail.ts`)
2. HTML parsing is in `src/scraper/parser.ts` — likely where changes are needed if the source site changes
3. Add new CLI flags in `src/index.ts` if needed
