# Veltrix — Design

This document records the UI/UX decisions behind the Veltrix: brand, color, typography, layout, components, states, formatting rules and accessibility. 

> All prices, rates and balances in the mockups are **sample data**. The app shows live values from CoinGecko, CoinPaprika and the exchange-rate API.

PNG renders of every screen are in [`docs/screenshots/`](screenshots/) and shown in the [root README](../README.md). Mobile design is in [§8](#8-mobile).

---

## 1. Design principles

1. **Numbers first.** This is a market tool. Prices, changes and P&L are the content; chrome stays quiet so figures carry the visual weight.
2. **Never blank the screen.** When the API is slow, rate-limited or offline, keep the last cached values on screen, show how old they are, and offer one clear next step.
3. **State lives in the URL.** Search, sort, category, watchlist and currency are reflected in the link, so a view survives a reload and can be shared.
4. **Color is never the only signal.** Gains and losses always carry a `+` / `−` sign; status dots always sit next to words.
5. **Honest about simulation.** Paper trading is labelled "Simulated" everywhere it appears, and the footer says "Not financial advice".

---

## 2. Brand

| Element | Decision |
|---|---|
| Name | **Veltrix** |
| Logo mark | A rounded lime square (30×30, radius 8) holding a dark chevron "V" drawn with a 3px round-capped stroke. File: `public/veltrix-icon.svg`. |
| Wordmark | "Veltrix" set in Space Grotesk 700, 20px, letter-spacing −0.02em, beside the mark with a 10px gap. |
| Personality | Precise, calm, terminal-like; one bright accent on a near-black ground. |
| Coin icons | Neutral circles with the ticker (BTC, SOL…) instead of third-party logos. |

---

## 3. Color

Colors are defined as CSS custom properties on the root and redefined for the light theme. Components only reference tokens, never raw hex values.

### 3.1 Tokens

| Token | Dark | Light | Used for |
|---|---|---|---|
| `--bg` | `#0D0F12` | `#F4F5F2` | Page background, input fields, segmented-control track |
| `--surface` | `#15181D` | `#FFFFFF` | Cards, top bar |
| `--raised` | `#1D2128` | `#F0F1EE` | Hover rows, active segment, coin circles, skeletons, summary boxes |
| `--line` | `#272C34` | `#E1E3DE` | Borders, dividers, grid lines |
| `--text` | `#ECEEF1` | `#111317` | Primary text |
| `--muted` | `#A3ABB6` | `#545B65` | Secondary text, labels, table headers |
| `--faint` | `#8A929D` | `#6B727C` | Inactive icons, hover borders, cash segment |
| `--accent` | `#D4FF4F` | `#D4FF4F` | Brand lime: logo, primary buttons (as a **fill** only) |
| `--accent-ink` | `#D4FF4F` | `#4A6B00` | Accent used as **text/icon/outline** (darkened in light theme for contrast) |
| `--on-accent` | `#0D0F12` | `#111317` | Text on lime fills |
| `--gain` | `#3DD68C` | `#0B7A52` | Positive change, buy |
| `--loss` | `#FF8A65` | `#C2410C` | Negative change, sell, destructive, offline |
| `--warn` | `#FFC24B` | `#7A4F00` | Rate-limited / cached data |
| `--warn-bg` | `#2A2310` | `#FFF4D6` | Rate-limit banner background |
| `--bad-bg` | `#2E1611` | `#FDEBE4` | Offline banner background |
| `--info` | `#8CC4FF` | `#1D5FB8` | Backup-source notices |
| `--info-bg` | `#132033` | `#E6F0FC` | Backup-source banner background |
| `--buy-bg` | `#132A20` | `#E3F4EC` | BUY badge background |
| `--sell-bg` | `#2E1A13` | `#FCE9E1` | SELL badge background |

### 3.2 Rules

- **One accent.** Lime is reserved for the brand mark, primary actions, the active watchlist star and focus rings. Don't use it for decoration.
- **Lime is a fill, not a text color, in light mode.** On white it fails contrast; use `--accent-ink` for text and icons.
- **Gain/loss differ in lightness as well as hue** (teal-green vs coral/orange), and always come with a sign.
- **Allocation palette** (categorical, portfolio bar): `#D4FF4F`, `#6EA8FE`, `#FF9F43`, `#C792EA`, `#5EEAD4`, `#F472B6`; cash uses `--faint`. Segments are separated by a 2px gap and each has a labelled legend entry with its percentage.
- **No gradients, no glow effects.** The chart area fill is the line color at 8% opacity.

### 3.3 Themes

- Dark is the default for Markets and Portfolio; the Coin detail mockup is shown in light to demonstrate both.
- The theme toggle sits at the right of the top bar (sun icon in dark mode, moon icon in light mode) with an `aria-label` describing the action ("Switch to light theme").
- Respect `prefers-color-scheme` on first visit; remember the user's explicit choice after that.

---

## 4. Typography

Three Google Fonts (load via `next/font/google`: `Space_Grotesk`, `Inter`, `JetBrains_Mono`).

| Role | Family | Weights | Notes |
|---|---|---|---|
| Display / headings | **Space Grotesk** | 500, 600, 700 | Page titles, section headings, wordmark, empty-state titles |
| UI / body | **Inter** | 400, 500, 600 | Everything else: nav, labels, buttons, paragraphs |
| Numbers | **JetBrains Mono** | 400, 500 | Every price, %, market cap, quantity, date and URL. Always with `font-variant-numeric: tabular-nums` so digits align in columns |

Fallbacks: `Inter, system-ui, sans-serif` · `'JetBrains Mono', ui-monospace, monospace`.

### 4.1 Type scale

| Size | Weight | Family | Used for |
|---|---|---|---|
| 34px | 500 | Mono | Coin detail hero price |
| 32px | 600 | Space Grotesk, −0.02em | Page title (Markets, Paper portfolio, System states) |
| 30px | 600 | Space Grotesk, −0.02em | Coin name on detail page |
| 26px | 500 | Mono | KPI values (portfolio tiles, converter result) |
| 22px | 500 | Mono | Market summary stats |
| 20px | 700 | Space Grotesk, −0.02em | Wordmark |
| 18px | 600 | Space Grotesk | Empty-state titles; large input values (Mono 18) |
| 17px | 600 | Space Grotesk | Card / section headings |
| 16px | 400 | Mono | 24h change beside hero price |
| 14px | 400/500 | Inter | **Base body size**, table cells, buttons (line-height 1.45) |
| 13px | 400 | Inter | Secondary text, form help, summary rows |
| 12px | 500 | Inter | Labels, table headers, tags, footers, URL preview (Mono) |
| 11px | 400–600 | Inter / Mono | Micro text: "cached 14:02", chart axis labels, chip counts, BUY/SELL badge (600, +0.04em) |

Section captions on the States board: 12px, 600, uppercase, letter-spacing 0.06em, `--muted`.

---

## 5. Layout and spacing

### 5.1 Grid

- **Max content width:** 1360px, centered, 24px side padding.
- **Two-column pattern:** main column `flex: 999 1 640px; min-width: 0` plus a side rail `flex: 1 1 300px` (320px on detail/portfolio) inside a `flex-wrap: wrap` row with a 20–24px gap. At narrow widths the rail drops below the main column without media queries.
- **Stat tiles:** `grid-template-columns: repeat(auto-fit, minmax(180–200px, 1fr))`, 12px gap.
- **Wide tables** sit in an `overflow-x: auto` box with a `min-width` (Markets 940px, Holdings 820px, Ledger 720px), so phones scroll the table, not the page.
- **Top bar** wraps: logo + nav on one side, a flexible spacer, currency/theme controls on the other.

### 5.2 Spacing scale

4 · 6 · 8 · 10 · 12 · 14 · 16 · 18 · 20 · 24 · 28 · 32 · 40px

- Card padding: 16px (controls, stat tiles), 18px (side cards), 20px (chart card), 24px (empty states).
- Vertical rhythm between page sections: 20px.
- Page top padding: 24–28px; bottom 40px.

### 5.3 Radii

| Radius | Used for |
|---|---|
| 14px | Cards |
| 10px | Segmented-control track, inline summary boxes, toasts |
| 9px | Buttons, inputs |
| 8px | Logo mark, nav links, icon buttons, tooltip |
| 7px | Segment buttons |
| 6px | Skeleton bars, BUY/SELL badges |
| 999px | Chips, tags, status pill |
| 50% | Coin circles, status dots |

### 5.4 Sizes

- Buttons 40px high (primary CTA 46px); inputs 42–46px; segment buttons 34–36px.
- Star (watchlist) and delete buttons are 44×44 / 40×40 icon buttons.
- Table rows 62px (Markets), 58px (Holdings/Ledger); header row 44px.
- Icons: 16–18px inline, 22px in empty-state tiles; stroke 1.8–2.2px, round caps/joins.

---

## 6. Components

| Component | Spec |
|---|---|
| **Top bar** | `--surface`, bottom border. Logo → nav (Markets · Portfolio · Coins — links to the coin detail page) → spacer → `1 USD = Rs …` rate (Mono 12) → USD/PKR segmented control → theme toggle. Active nav item: `--raised` background + `aria-current="page"`. |
| **Button** | Default: `--surface` with `--line` border, 500 weight; hover darkens the border to `--faint`. **Primary:** lime fill, `--on-accent` text, 600 weight; disabled at 45% opacity. **Ghost:** transparent. Destructive actions use `--loss` text. |
| **Segmented control** | `--bg` track with 3px padding; active segment `--raised`/`--surface` with an inset 1px `--line` ring. Uses `aria-pressed`. Used for currency, sort key, chart range, buy/sell. |
| **Chip (category filter)** | Pill, 34px. Active = inverted (`--text` background, `--bg` text). Shows a count in Mono 11px. |
| **Tag** | 22px pill, `--line` border, `--muted` 12px text (e.g. "Simulated", "Layer 1", "Rank #5"). |
| **Card** | `--surface`, 1px `--line` border, 14px radius. No shadows. |
| **Input** | `--bg` fill, `--line` border, 9px radius; numeric inputs use Mono with `inputmode="decimal"`. Search has a leading 18px magnifier icon. Every input has a visible or `sr-only` label. |
| **Table** | Headers 12px `--muted`, right-aligned for numeric columns, left for text. Sortable headers are real `<button>`s with ↑/↓ and `aria-sort`. Row hover = `--raised`. |
| **Watchlist star** | Outline star in `--faint`; when pinned it is filled with `--accent-ink`. `aria-pressed` plus an `aria-label` like "Add Solana to watchlist". |
| **Sparkline** | 112×32, 1.6px stroke, `--gain`/`--loss`/`--muted` by direction, with an `aria-label` ("Solana 7-day trend, rising"). |
| **Status pill** | Dot + words ("Live · updated 12s ago"). Dot colors: live `--gain`, cached `--warn`, offline `--loss`, backup source `--info`. |
| **Banner** | Full-width strip under the top bar, `role="status"`: icon + bold lead ("Live prices paused.") + explanation with timestamp + optional action ("Retry now"). |
| **Weight bar** | 80×6px track in `--raised`, fill in `--accent-ink`, with the % beside it. |
| **BUY / SELL badge** | 24px, 11px 600 uppercase; BUY uses `--buy-bg`/`--gain`, SELL uses `--sell-bg`/`--loss`. |
| **Tooltip (chart)** | Inverted colors (`--text` bg, `--bg` text), 8px radius; date at 80% opacity over a Mono price. Flips to the left side past 80% of the chart width. |

---

## 7. Screens

Route paths below are suggestions; the design doesn't depend on them.

### 7.1 Markets (`/markets` — features 1, 2, converter)

1. Title "Markets" + subtitle + status pill.
2. Four summary tiles: Top-10 market cap, 24h volume, BTC share of top 10, gainers/losers — all computed from the listed coins.
3. **Controls card:** search (matches name, symbol **and** category); "Sort by" segmented control (Market cap · Price · 24h % · Volume) + direction button (High → low / Low → high); category chips (All · ★ Watchlist · Layer 1 · Stablecoins · Exchange · Payments · Meme); **share row** showing the current URL in Mono with a "Copy link" button that turns into "Link copied".
4. **Coins table:** ★ · # · Coin (circle, name, `SYM · Category`) · Price · 24h · Market cap · Volume 24h · Last 7 days · Trade. Coin name and Trade link to the detail page.
5. **Side rail:** USD↔PKR converter (amount input, swap button, large result, rate source note) and a paper-portfolio snapshot (total, unrealized P&L, top-3 weights, "Open portfolio").
6. Footer: data sources + "Not financial advice".

### 7.2 Coin detail (`/coin/[id]` — feature 3)

1. Breadcrumb (Markets / Solana), coin circle, name, tags (symbol, rank, category), hero price + 24h change, "On watchlist" toggle.
2. **Price history card:** range control **24H · 7D · 30D**; summary line "+x% over 7 days · low · high"; area/line chart with dashed horizontal grid, right-hand price axis, bottom time axis, hover crosshair + dot + tooltip. Footer line names the source and interval ("CoinGecko market_chart · 42 points, 4-hour interval") and cache age. Data must come from the API, never static arrays.
3. **Market stats grid:** market cap, 24h volume, 24h low/high, circulating supply, all-time high, distance from ATH.
4. **Paper trade ticket:** Buy/Sell, amount in USD, quick-fill 25/50/75/Max, a summary box (quantity, live price, cash available or coins held), inline validation, primary CTA that states the order ("Place paper buy · 1.1751 SOL"), confirmation with "View ledger" link.
5. **Your position:** holding, average entry, market value, unrealized P&L, portfolio weight.

### 7.3 Portfolio (`/portfolio` — feature 4)

1. Title + "Started with $10,000 in paper cash · saved in this browser only"; Export JSON; Reset portfolio (destructive style).
2. KPI tiles: Total value, Unrealized P&L (% large, amount small), Paper cash (+ share), Holdings (+ entry count).
3. **Allocation bar** + legend (every holding and cash, with %).
4. **Holdings table:** Asset · Quantity · Avg entry · Live price · Value · Weight · Unrealized P&L (% over amount).
5. **Log an entry form:** Buy/Sell, coin select, quantity, price (with "Use live price"), total, validation, CTA "Log buy of 1 SOL".
6. **Ledger:** newest first; Date · Side badge · Asset · Quantity · Price · Total · delete. Deleting a buy that a later sell depends on is blocked with an explanation.

**Calculation rules shown in the design:**
- Average entry = total cost of open quantity ÷ open quantity (sells reduce cost at the current average).
- Weight = holding market value ÷ (all holdings + cash).
- Unrealized P&L % = live price ÷ average entry − 1.
- Buys can't exceed paper cash; sells can't exceed the quantity held.

### 7.4 System states (feature 5)

| State | Treatment |
|---|---|
| Rate-limited | Warn banner: "Live prices paused. CoinGecko is rate-limiting requests. Showing cached prices from 14:02 (3 min ago). Retrying in 0:42." + Retry now. Each price cell gets "cached 14:02" in `--warn`. |
| Offline | Loss-tinted banner: "You're offline. Showing the last saved prices from 13:58. Paper trades still save to this browser." |
| Backup source | Info banner: "Using backup data source… prices come from CoinPaprika." + Dismiss. |
| Recovered | Neutral banner with check icon: "Back online. Prices refreshed at 14:05." Auto-hides after 4s. |
| First load (no cache) | Skeleton rows the same height as real rows (`aria-busy="true"`). |
| Chart range failed | Dashed placeholder in the chart area naming the failed range + "Try again" / "Show 7D instead". |
| Empty search | "No coins match “…”" + hint about searchable fields + Clear search. |
| Empty watchlist | Star icon + "Pin coins with the star… saved in the link" + Browse markets. |
| Empty portfolio | "Start with $10,000 in paper money" + primary "Log first trade". |

---

## 8. Mobile

Mobile screens are designed at **390 px** wide (iPhone 12–15 size). Below about 640 px the desktop layout switches to these patterns. The desktop pages still reflow on their own, but a phone gets a purpose-built layout.

### 8.1 Mobile patterns

| Desktop | Mobile |
|---|---|
| Top nav (Markets · Portfolio · Coins) | **Bottom tab bar** with three tabs: Markets · Portfolio · Coins (opens the coin screen). 52px targets, icon in a 44×28 pill; the active tab's pill is lime. Extra 22px bottom padding for the home indicator. Fixed to the bottom of the viewport. |
| Data tables | **List rows**: coin on the left, price + 24h change stacked on the right. Secondary facts collapse into one muted line (`1 · BTC · $1.91T`) that truncates with an ellipsis instead of wrapping. |
| Category chips that wrap | Chips in a **horizontal scroller** (no visible scrollbar; 16px inset on both sides) |
| Sort segmented control + header sorting | A **native `<select>`** (Market cap / Price / 24h change / Volume) + an icon button for direction |
| Share row with full URL | **Share** button in the sort row; the URL appears as muted Mono text at the bottom of the list |
| Side-rail trade ticket | **Sticky Buy / Sell bar** at the bottom of the coin page, which opens a **bottom sheet** |
| Inline "Log an entry" form | Floating **"+ Log entry"** pill above the tab bar, which opens a bottom sheet |
| Converter card in the rail | Its own **Convert** tab |
| Theme toggle + currency in top bar | Kept in the Markets top bar (USD/PKR segmented + theme icon) |
| Export / Reset buttons | A "⋯" overflow button in the Portfolio header |

### 8.2 Mobile sizing rules

- Side gutter **16px**; card padding 12–16px; section gap 14–16px.
- Every tap target is **at least 44px** (stars, icon buttons, segments 38px inside a 44px control); primary buttons 50px.
- Inputs use **16px text** or larger so iOS Safari doesn't zoom on focus. Numeric fields use `inputmode="decimal"`.
- Headers are sticky; the title bar is 60–64px.
- Type scale on mobile: page title 26px, hero price/total 32px, card headings 16px, list name 14px/600, secondary 12px, micro 10–11px.
- Sparklines shrink to 56×24 in list rows.

### 8.3 Mobile screens

**Markets:** sticky header (logo, USD/PKR, theme) → title + status → 2 stat tiles (market cap, volume) → search → category chip scroller → sort select + direction + Share → coin list (star, coin circle, name + `rank · SYM · market cap`, sparkline, price/24h) → share URL + source line → tab bar. Rate-limit and offline banners appear under the header as compact two-line strips.

**Coin detail:** header with back chevron, coin name and watchlist star → tags, hero price, 24h change → chart card (full-width 24H/7D/30D control; a live readout line above the chart shows the date and price under your finger; drag across the chart to scrub; three x-axis labels) → Your position → Market stats in a 2-column grid → sticky **Sell** (outlined, loss color) / **Buy** (lime) bar.

**Trade sheet:** dims the page with a scrim, slides up with a 20px top radius, a grabber handle and a close button. It contains Buy/Sell, the amount in USD (18px), 25 / 50 / 75 / Max chips, a summary box, an inline error and the primary CTA. On success it closes and shows a dark toast ("Bought 1.1751 SOL at $212.75 · Ledger").

**Portfolio:** header with logo, title and "⋯" → total value hero + unrealized P&L → paper cash / holdings tiles → allocation bar with a 3-column legend → holdings as stacked rows (name, `qty · avg`, value, P&L %, weight bar with "x% of portfolio") → ledger rows (BUY/SELL badge, quantity, `date · @ price`, total, delete) → floating "+ Log entry" → tab bar. The log-entry sheet has the same fields as the desktop form.

**Convert:** one large card. The amount you type (30px Mono) sits above a lime circular swap button that straddles the divider, with the result below on a raised background. Currency pills (`$ USD`, `Rs PKR`), quick amounts ($10 / $100 / $500 / $1,000, or Rs amounts when reversed), a rate card (rate, inverse, updated time) and a note about the rate's source.

---

## 9. Data formatting

| Value | Rule | Example |
|---|---|---|
| USD price ≥ 1 | `$` + 2 decimals, grouped | `$96,420.18` |
| USD price < 1 | `$` + 4 decimals | `$0.3812` |
| PKR | `Rs ` prefix, same decimal rules | `Rs 59,655.10` |
| Large amounts | Compact notation, max 2 decimals | `$1.91T`, `Rs 28.38T` |
| Percent change | Sign always shown, real minus `−` (U+2212), 2 decimals | `+5.84%`, `−1.12%` |
| Quantity | Up to 6 decimals, trailing zeros trimmed | `0.03`, `1,500` |
| Dates | ISO in the ledger; `Nov 26 14:00` / `14:00` on charts (UTC labelled) | `2026-11-28` |
| Timestamps | Always say how old data is | "updated 12s ago", "cached 14:02" |

Currency toggle converts **every** monetary value on the page (prices, caps, volumes, portfolio totals) using the live USD→PKR rate, which is displayed in the top bar.

---

## 10. URL state (feature 2)

Only non-default values are written to the URL:

| Param | Values | Default (omitted) |
|---|---|---|
| `q` | search text | empty |
| `cat` | `watchlist`, `layer 1`, `stablecoin`, `exchange`, `payments`, `meme` | all |
| `sort` | `mcap`, `price`, `change`, `volume` | `mcap` |
| `dir` | `asc` | `desc` |
| `watch` | comma-separated coin ids | none |
| `cur` | `pkr` | `usd` |

Example: `/markets?q=sol&sort=change&watch=btc,sol&cur=pkr`

---

## 11. Interaction

- Clicking a sortable header sorts by that column (descending first); clicking it again reverses the direction.
- Chart hover snaps to the nearest data point; leaving the chart returns the readout to the latest point.
- Form errors are inline (`role="alert"`, `--loss` text) and disable the primary button, which also restates the action.
- Confirmations appear inline (`role="status"`) with a link to the next logical place.
- Prices refresh by polling; the status pill shows the age of the data.

---

## 12. Accessibility

- Real `<button>`, `<a href>`, `<input>` + `<label>`, `<table>` with `<caption>`, `<output>` for computed values.
- Focus ring: 2px `--accent-ink` outline, 2px offset, on all interactive elements (`:focus-visible`).
- Icon-only buttons have `aria-label`; decorative SVGs are `aria-hidden="true"`; charts and sparklines have descriptive `role="img"` labels.
- Toggle groups use `aria-pressed`; sortable headers use `aria-sort`; banners use `role="status"`; loading regions use `aria-busy`.
- Text contrast targets WCAG AA 4.5:1, including the small `--muted` / `--faint` labels in both themes.
- Touch targets: 40–46px buttons, 44px star buttons.
- Status never depends on color alone (signs, words, icons).

---

## 13. Copy tone

- Short, plain sentences; say what happened, what you're seeing, and what to do ("Showing cached prices from 14:02… Retrying in 0:42.").
- Name the data source when it matters (CoinGecko, CoinPaprika).
- Use "paper" / "simulated" for anything involving trades or balances.
- Footer disclaimer on every page: "Educational paper trading. Not financial advice."

---

## 14. Reference CSS tokens

```css
:root {
  --bg: #F4F5F2; --surface: #FFFFFF; --raised: #F0F1EE; --line: #E1E3DE;
  --text: #111317; --muted: #545B65; --faint: #6B727C;
  --accent: #D4FF4F; --accent-ink: #4A6B00; --on-accent: #111317;
  --gain: #0B7A52; --loss: #C2410C; --warn: #7A4F00; --info: #1D5FB8;
  --warn-bg: #FFF4D6; --bad-bg: #FDEBE4; --info-bg: #E6F0FC;
  --buy-bg: #E3F4EC; --sell-bg: #FCE9E1;
}
.dark {
  --bg: #0D0F12; --surface: #15181D; --raised: #1D2128; --line: #272C34;
  --text: #ECEEF1; --muted: #A3ABB6; --faint: #8A929D;
  --accent: #D4FF4F; --accent-ink: #D4FF4F; --on-accent: #0D0F12;
  --gain: #3DD68C; --loss: #FF8A65; --warn: #FFC24B; --info: #8CC4FF;
  --warn-bg: #2A2310; --bad-bg: #2E1611; --info-bg: #132033;
  --buy-bg: #132A20; --sell-bg: #2E1A13;
}
```

---

