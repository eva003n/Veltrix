# Veltrix

A responsive financial market web app that brings together:

- **Live crypto market metrics:** price, 24h change, market cap and volume for the top coins
- **Interactive historical price charts:** per-coin price history over selectable time ranges
- **USD → PKR currency conversion:** live exchange rate applied to prices and a standalone converter
- **Paper-trading portfolio:** simulated buy and sell with a virtual balance, stored in the browser (`localStorage`), so you need no account and no real money

> **Status:** in development. The full UI is built from the design (desktop and mobile): Markets, Coin detail and Portfolio, with URL-saved search/sort/watchlist, USD/PKR display, dark/light themes, paper trading and a `localStorage` ledger. Market prices, chart history and the exchange rate are **sample data** in `src/lib/market.ts` until the live APIs are wired in.

## Feature requirements
- [ ] **1. Branded market workspace:** an original Veltrix brand identity and a responsive workspace with dark and light themes. It lists the top cryptocurrencies with live price, 24h change and market cap, and has a toggle to show values in USD or PKR.
- [ ] **2. Shareable filtered views:** search on more than one field, sort by category or metric, and pin coins to a watchlist. The search, sort and watchlist state live in the URL search parameters, so a filtered view survives a reload and can be shared as a link.
- [ ] **3. Interactive coin charts:** each coin's detail page has a price chart with a 24h, 7D or 30D range selector. The chart uses live history from the API, never static dummy arrays.
- [ ] **4. Paper portfolio ledger:** log simulated buy and sell entries, stored in `localStorage`. For each holding, track its weight in the portfolio, its average entry price and its live unrealized P&L %.
- [ ] **5. Caching, fallback and deploy:** cache market data on the server or the client. When the API rate-limits the app or the user goes offline, show a clear banner and keep displaying the last cached values. Deploy the app live on Vercel.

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
| Fonts | Space Grotesk, Inter and JetBrains Mono, self-hosted from `public/fonts/` |
| Testing | Vitest (installed; no tests yet) |
| Package manager | pnpm |
| Data sources | CoinGecko API, CoinPaprika API, an exchange-rate API (USD → PKR) |
| Persistence | Browser `localStorage` (portfolio, theme and display currency) |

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
│   │   ├── loading.tsx              # Skeleton while a route loads
│   │   ├── error.tsx                # Error boundary
│   │   ├── not-found.tsx            # 404 page
│   │   └── globals.css              # Tailwind, @font-face, theme tokens, shared component classes
│   ├── components/
│   │   ├── ui/                      # Shared pieces
│   │   │   ├── header.tsx           # Top bar: logo, nav, rate, currency, theme
│   │   │   ├── navbar.tsx           # Desktop nav (Markets · Portfolio · Coins)
│   │   │   ├── tab-bar.tsx          # Phone bottom tab bar
│   │   │   ├── logo.tsx             # Logo mark + wordmark
│   │   │   ├── currency-switcher.tsx # USD / PKR segmented control
│   │   │   ├── theme-toggle.tsx     # Dark/light toggle and no-flash theme script
│   │   │   ├── connection-banner.tsx # "You're offline" banner
│   │   │   ├── sheet.tsx            # Phone bottom sheet (native <dialog>)
│   │   │   ├── bits.tsx             # Coin badge, star, sparkline, status pill, badges, rows
│   │   │   ├── button.tsx, footer.tsx, page-skeleton.tsx, inline-script.tsx
│   │   ├── markets/                 # Markets table/list, converter, portfolio snapshot
│   │   ├── coins/                   # Coin view, price chart (Recharts), trade ticket
│   │   └── portfolio/               # Portfolio view, log-entry form
│   └── lib/
│       ├── market.ts                # Coin data, rate, price history (SAMPLE: swap for API calls)
│       ├── portfolio.ts             # Ledger store + book maths (avg entry, weight, P&L)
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
| `COINGECKO_API_URL` | Base URL for CoinGecko (market data, historical prices) |
| `COINPAPRIKA_API_URL` | Base URL for CoinPaprika (fallback / extra market data) |
| `EXCHANGE_RATE_API` | Endpoint for the USD → PKR exchange rate |

Real values go in `.env.local` at the repo root, which git ignores. Never commit real keys.

## Test results

_No automated tests yet. Vitest is installed, and test files will go in `tests/`. This section will hold the test command and results once tests are added._

## Known limits
- **Rate limits:** free tiers of CoinGecko and CoinPaprika throttle requests, so data may be briefly stale or temporarily unavailable.
- **Not real-time ticks:** prices refresh by polling, not over a streaming/WebSocket feed.
- **Portfolio is per-browser:** it lives in `localStorage`, so it doesn't sync across devices and clearing site data erases it.
- **Paper trading only:** no real orders, fees or slippage are simulated.
- **Exchange rate:** USD → PKR comes from a third-party API and may lag the official interbank rate.
- **Not financial advice.** This is an educational project.
