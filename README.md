# Veltrix

A responsive financial market web app that brings together:

- **Live crypto market metrics:** price, 24h change, market cap and volume for the top coins
- **Interactive historical price charts:** per-coin price history over selectable time ranges
- **USD → PKR currency conversion:** live exchange rate applied to prices and a standalone converter
- **Paper-trading portfolio:** simulated buy and sell with a virtual balance, stored in the browser (`localStorage`), so you need no account and no real money

**Live demo:** <https://veltrix-pi-three.vercel.app/>

> **Status:** in development. The full UI is built from the design (desktop and mobile): Markets, Coin detail and Portfolio, with URL-saved search/sort/watchlist, USD/PKR display, dark/light themes, paper trading and a `localStorage` ledger. Prices, chart history and the USD → PKR rate are **live from CoinGecko**: fetched on the server through the official SDK and cached in the browser with TanStack Query. A CoinPaprika fallback isn't built yet.

## Feature requirements
- [x] **1. Branded market workspace:** an original Veltrix brand identity and a responsive workspace with dark and light themes. It lists the top cryptocurrencies with live price, 24h change and market cap, and has a toggle to show values in USD or PKR.
- [x] **2. Shareable filtered views:** search on more than one field, sort by category or metric, and pin coins to a watchlist. The search, sort and watchlist state live in the URL search parameters, so a filtered view survives a reload and can be shared as a link.
- [x] **3. Interactive coin charts:** each coin's detail page has a price chart with a 24h, 7D or 30D range selector. The chart uses live history from the API, never static dummy arrays.
- [x] **4. Paper portfolio ledger:** log simulated buy and sell entries, stored in `localStorage`. For each holding, track its weight in the portfolio, its average entry price and its live unrealized P&L %.
- [x] **5. Caching, fallback and deploy:** cache market data on the server or the client. When the API rate-limits the app or the user goes offline, show a clear banner and keep displaying the last cached values. Deploy the app live on Vercel.

## Routes

| Path | Page | Nav label |
|---|---|---|
| `/` | Markets overview | Markets |
| `/portfolio` | Paper portfolio | Portfolio |
| `/coins` | Redirects to the default coin (`/coins/bitcoin`) | Coins |
| `/coins/[id]` | Coin detail, by CoinGecko id (`/coins/solana`) | Coins |

## Screenshots

These are design mockups rendered from the UI/UX design canvas. Every price, rate and balance in them is sample data. The full spec is in [`docs/DESIGN.md`](docs/DESIGN.md).

Desktop shots are 1440 px wide. Mobile shots are 390 px wide, rendered at 2x (780 px).

### Desktop

| Screen | Preview |
|---|---|
| Markets (dark) | ![Markets, dark](docs/screenshots/desktop-markets.png) |
| Markets (light) | ![Markets, light](docs/screenshots/desktop-markets-light.png) |
| Markets, rate-limited | ![Markets with rate-limit banner](docs/screenshots/desktop-markets-rate-limited.png) |
| Coin detail (light) | ![Coin detail](docs/screenshots/desktop-coin-detail.png) |
| Portfolio | ![Portfolio](docs/screenshots/desktop-portfolio.png) |
| System states | ![System states](docs/screenshots/desktop-system-states.png) |

### Mobile

| Markets | Coin detail | Trade sheet |
|---|---|---|
| ![Mobile markets](docs/screenshots/mobile-markets.png) | ![Mobile coin detail](docs/screenshots/mobile-coin-detail.png) | ![Mobile trade sheet](docs/screenshots/mobile-coin-trade-sheet.png) |

| Portfolio | Log entry sheet | Converter |
|---|---|---|
| ![Mobile portfolio](docs/screenshots/mobile-portfolio.png) | ![Mobile log entry sheet](docs/screenshots/mobile-portfolio-log-entry.png) | ![Mobile converter](docs/screenshots/mobile-converter.png) |

Screenshot files are named `<device>-<screen>[-<variant>].png`.

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router, Cache Components), React 19, TypeScript |
| Styling | Tailwind CSS 4 |
| Icons | Lucide (`lucide-react`) |
| Charts | Recharts |
| Data fetching | TanStack Query (browser cache, polling, retries) + `@coingecko/coingecko-typescript` (server) |
| Fonts | Space Grotesk, Inter and JetBrains Mono, self-hosted from `public/fonts/` |
| Testing | Vitest (installed; no tests yet) |
| Package manager | pnpm |
| Data sources | CoinGecko API (markets, price history and the USD → PKR rate) |
| Persistence | Browser `localStorage` (portfolio, theme, display currency and the last good market data) |

## Project structure

```
Veltrix/
├── src/
│   ├── app/                         # App Router: routes, layouts, global styles
│   │   ├── layout.tsx               # Root layout: metadata, theme script, header, offline banner, tab bar
│   │   ├── page.tsx                 # /              Markets
│   │   ├── portfolio/page.tsx       # /portfolio     Paper portfolio
│   │   ├── coins/page.tsx           # /coins         Redirects to the default coin
│   │   ├── coins/[id]/page.tsx      # /coins/[id]    Coin detail
│   │   ├── api/                     # Route handlers the browser fetches (call CoinGecko server side)
│   │   │   ├── markets/route.ts     # GET /api/markets[?ids=a,b]   top coins, or the given ids
│   │   │   ├── coins/[id]/chart/route.ts # GET /api/coins/:id/chart?range=24h|7d|30d
│   │   │   └── rate/route.ts        # GET /api/rate                PKR per USD
│   │   ├── loading.tsx              # Skeleton while a route loads
│   │   ├── error.tsx                # Error boundary
│   │   ├── not-found.tsx            # 404 page
│   │   └── globals.css              # Tailwind, @font-face, theme tokens, shared component classes
│   ├── components/
│   │   ├── providers.tsx            # TanStack Query client provider
│   │   ├── ui/                      # Shared pieces
│   │   │   ├── header.tsx           # Top bar: logo, nav, rate, currency, theme
│   │   │   ├── navbar.tsx           # Desktop nav (Markets · Portfolio · Coins)
│   │   │   ├── tab-bar.tsx          # Phone bottom tab bar
│   │   │   ├── logo.tsx             # Logo mark + wordmark
│   │   │   ├── currency-switcher.tsx # USD / PKR segmented control
│   │   │   ├── theme-toggle.tsx     # Dark/light toggle and no-flash theme script
│   │   │   ├── connection-banner.tsx # "You're offline" banner
│   │   │   ├── data-state.tsx       # Live status pill, "prices paused" banner, load error card
│   │   │   ├── rate-text.tsx        # Live "1 USD = Rs …" in the top bar
│   │   │   ├── sheet.tsx            # Phone bottom sheet (native <dialog>)
│   │   │   ├── bits.tsx             # Coin badge, star, sparkline, status pill, badges, rows
│   │   │   ├── button.tsx, footer.tsx, page-skeleton.tsx, inline-script.tsx
│   │   ├── markets/                 # Markets table/list, converter, portfolio snapshot
│   │   ├── coins/                   # Coin view, price chart (Recharts), trade ticket
│   │   └── portfolio/               # Portfolio view, log-entry form
│   └── lib/
│       ├── market.ts                # Shared types and constants (Coin, ranges, categories)
│       ├── coingecko.ts             # Server only: CoinGecko SDK calls + in-memory cache + error mapping
│       ├── queries.ts               # TanStack Query keys, options and hooks (useTopCoins, useCoin, …)
│       ├── portfolio.ts             # Ledger store + book maths (avg entry, weight, P&L)
│       ├── use-book.ts              # Ledger + live prices → holdings, cash, P&L
│       ├── watchlist.ts             # Pinned coins store
│       ├── currency.ts              # Display currency store
│       ├── local-store.ts           # Shared localStorage store hook
│       ├── format.ts                # Money, %, quantity, date formatting rules
│       ├── use-money.ts             # Formatters bound to the chosen currency
│       └── online.ts                # Online/offline hook
├── public/
│   ├── favicon/                     # Favicons and web manifest
│   ├── fonts/                       # Self-hosted .woff2 files
│   └── veltrix-icon.svg
├── docs/
│   ├── DESIGN.md                    # UI/UX spec
│   └── screenshots/                 # Design renders used in this README
├── tests/                           # Test files (empty for now)
├── .env.example                     # Placeholder environment keys (copy to .env.local)
├── .nvmrc                           # Node version (24.22.2)
├── next.config.ts
├── package.json
├── pnpm-lock.yaml
├── pnpm-workspace.yaml
├── tsconfig.json                    # `@/*` resolves to `src/*`
└── README.md
```

## Setup & run

**Prerequisites:** Node.js 24.22.2+ (pinned in `.nvmrc`) and pnpm (`corepack enable` installs the version pinned in `package.json`).

```bash
# 1. Clone the repo
git clone <repo-url>
cd Veltrix

# 2. Install dependencies
pnpm install

# 3. Create your local env file and fill in the values
cp .env.example .env.local

# 4. Start the dev server
pnpm dev
```

Open <http://localhost:3000>.

### Other scripts

Run these from the repo root.

| Command | What it does |
|---|---|
| `pnpm build` | Production build |
| `pnpm start` | Serve the production build |
| `pnpm lint` | Run ESLint and auto-fix what it can |

### Environment variables

| Key | Purpose |
|---|---|
| `COINGECKO_DEMO_API_KEY` | CoinGecko demo-plan key (free, about 30 calls a minute). Optional: without it the app uses CoinGecko's keyless public API, which has a lower shared limit. Server only; never prefix it with `NEXT_PUBLIC_`. |

Real values go in `.env.local` at the repo root, which git ignores. Never commit real keys.

## Test results

_No automated tests yet. Vitest is installed, and test files will go in `tests/`. This section will hold the test command and results once tests are added._

## Known limits
- **Rate limits:** CoinGecko's free tier throttles requests. The server caches each call (markets 60 s, 24h chart 5 min, 7D/30D charts 30 min, rate 10 min) and the browser keeps the last good prices with a "Live prices paused" banner when a refresh is rate-limited.
- **Saved prices can be up to a day old:** the browser saves the last good market, chart and rate data in `localStorage` (for up to 24 hours), so a reload while offline or rate-limited shows those prices, marked as paused, instead of an empty page. They're replaced as soon as a fresh fetch succeeds.
- **Server cache is per instance:** it lives in memory, so each serverless instance warms its own copy. Responses also carry `s-maxage` so a CDN can share them.
- **No backup source yet:** if CoinGecko is down, the app shows the last prices it has; the CoinPaprika fallback isn't built.
- **Not real-time ticks:** prices refresh by polling, not over a streaming/WebSocket feed.
- **Portfolio is per-browser:** it lives in `localStorage`, so it doesn't sync across devices and clearing site data erases it.
- **Paper trading only:** no real orders, fees or slippage are simulated.
- **Exchange rate:** USD → PKR is derived from CoinGecko's BTC-based exchange rates, so it may lag the official interbank rate.
- **Not financial advice.** This is an educational project.
