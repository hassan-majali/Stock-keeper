# StockTrack — Progress & Completion Status

> Last updated: 2026-05-20
> Repo: https://github.com/hassan-majali/Stock-keeper

---

## Current Status: Core Build Complete — Awaiting API Keys

The full application is built, committed to GitHub, and runs locally.
Two external API keys are needed to activate news and AI features.

---

## What's Done ✅

### Infrastructure
- [x] Monorepo structure (npm workspaces — `backend/` + `frontend/`)
- [x] React + TypeScript + Vite + Tailwind CSS frontend
- [x] Express + TypeScript + Prisma ORM backend
- [x] SQLite database (local) with schema and seed
- [x] Git repo initialized and pushed to GitHub

### Authentication
- [x] JWT login with access token (in-memory) + refresh token (httpOnly cookie)
- [x] Auto session restore on page refresh via silent `/auth/refresh` call
- [x] 401 interceptor with token retry — skips auth endpoints (no redirect loops)
- [x] Protected routes — all pages require login
- [x] Default admin account seeded: `admin@stocktrack.com` / `Admin@1234!`

### UI / UX
- [x] Dark mode and Light mode with toggle (persisted to localStorage)
- [x] Responsive layout — sidebar on desktop, bottom tab nav on mobile
- [x] iOS and Android browser compatible (44px+ touch targets, safe-area aware)
- [x] Toast notifications for all user actions

### Dashboard
- [x] Portfolio total value card
- [x] Today's P&L card (amount + %)
- [x] Total P&L card
- [x] Gold and Silver live price per gram cards
- [x] Watchlist top movers (gainers + losers)
- [x] Market news feed (requires Alpha Vantage key — shows placeholder without it)

### Watchlist
- [x] Add US tickers (e.g. AAPL, NVDA, MSFT)
- [x] Add Saudi Tadawul tickers (e.g. 2222.SR, 1120.SR)
- [x] Live price + % change via yahoo-finance2 (no API key needed)
- [x] 52-week high/low range
- [x] Remove ticker from watchlist
- [x] Click ticker → opens detail page

### Ticker Detail Page
- [x] Live price, intraday change, 52W range, market state (Open/Closed)
- [x] **News Tab** — stock-specific news with sentiment badges (Bullish/Bearish/Neutral)
  - ⚠️ Requires `ALPHA_VANTAGE_API_KEY` to show articles
- [x] **AI Analysis Tab** — Claude gives BUY / SELL / HOLD recommendation
  - Short-term outlook (1–3 months)
  - Long-term outlook (1–2 years)
  - Confidence level (High / Medium / Low)
  - Frank reasoning + disclaimer
  - Results cached 30 min to save API cost
  - ⚠️ Requires `ANTHROPIC_API_KEY`

### AI Search
- [x] Natural language search bar (e.g. "AI companies in energy sector")
- [x] Claude returns matching tickers with company name + description
- [x] One-click add to watchlist from results
- [x] Example query chips for quick start
- ⚠️ Requires `ANTHROPIC_API_KEY`

### Portfolio Tracker
- [x] Add stock positions: ticker, market (US/Saudi), quantity, buy price, buy date
- [x] Add gold positions: grams + buy price per gram (USD)
- [x] Add silver positions: grams + buy price per gram (USD)
- [x] Live P&L per position (current price vs. buy price)
- [x] Period P&L switcher: Today / Week / Month / Year
- [x] Total portfolio value + total P&L summary
- [x] Remove any position

### Market Data (No API Key Needed)
- [x] Live stock quotes via `yahoo-finance2` — US and Saudi markets
- [x] Gold futures price (`GC=F`) converted to per-gram USD
- [x] Silver futures price (`SI=F`) converted to per-gram USD
- [x] 1-minute quote cache to respect Yahoo Finance rate limits
- [x] 5-minute metals cache

---

## What's Pending ⏳

### To Complete Immediately (Just Add Keys)

| Task | What to do |
|---|---|
| News feed | Add `ALPHA_VANTAGE_API_KEY` to `backend/.env` |
| AI stock analysis | Add `ANTHROPIC_API_KEY` to `backend/.env` |
| AI natural language search | Same — uses same `ANTHROPIC_API_KEY` |

**Where to get keys:**
- Alpha Vantage (free): https://www.alphavantage.co/support/#api-key
- Anthropic Claude: https://console.anthropic.com → API Keys (add ~$5 credit)

### Nice to Have (Future)
- [ ] Price sparkline charts on watchlist rows (intraday)
- [ ] Portfolio allocation pie chart
- [ ] Price alerts (notify when ticker hits a target price)
- [ ] Multi-user support (admin can add other users)
- [ ] Export portfolio to CSV/Excel
- [ ] Currency toggle (SAR ↔ USD conversion for Saudi holdings)
- [ ] Password change from settings page

### Deployment (When Ready)
- [ ] Deploy backend to Railway
  - Switch `DATABASE_URL` from SQLite → PostgreSQL
  - Set all env vars in Railway dashboard
  - Add `/health` endpoint already configured
- [ ] Deploy frontend to Vercel
  - Set `VITE_API_URL` to Railway backend URL
- [ ] Set strong `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` in production

---

## How to Run Locally

```bash
# 1. Add API keys (optional — app runs without them, just no news/AI)
# Edit: /Users/hassanal-majali/Desktop/My Documents/AI Products/stock-tracker/backend/.env

# 2. Start both servers
cd "/Users/hassanal-majali/Desktop/My Documents/AI Products/stock-tracker"
export NVM_DIR="$HOME/.nvm" && source "$NVM_DIR/nvm.sh"
npm run dev

# 3. Open browser
# http://localhost:5173
# Login: admin@stocktrack.com / Admin@1234!

# 4. Stop everything (free CPU)
lsof -ti:3001,5173 | xargs kill -9
```

---

## Key Files Reference

| File | Purpose |
|---|---|
| `backend/.env` | API keys and secrets — never committed |
| `backend/.env.example` | Template for required environment variables |
| `backend/prisma/schema.prisma` | Database schema |
| `backend/src/lib/yahooFinance.ts` | Stock + metals price fetching + cache |
| `backend/src/lib/alphaVantage.ts` | News API wrapper + cache |
| `backend/src/lib/claude.ts` | AI analysis + search via Claude API |
| `frontend/src/api/client.ts` | Axios + JWT interceptor |
| `frontend/src/context/ThemeContext.tsx` | Dark/light mode |

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + TypeScript + Vite + Tailwind CSS |
| UI Components | Radix UI primitives + custom shadcn-style components |
| State / Data | TanStack React Query (auto-refetch every 60s) |
| Backend | Express + TypeScript |
| ORM | Prisma v5 |
| Database | SQLite (local) → PostgreSQL (production) |
| Auth | JWT — access token in memory, refresh in httpOnly cookie |
| Market Data | yahoo-finance2 (free, no key) |
| News | Alpha Vantage NEWS_SENTIMENT API |
| AI | Anthropic Claude API (claude-sonnet-4-6) |
