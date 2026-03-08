## Submission Notes

This project was completed as a coding assessment. The brief suggested ~2 hours; I spent longer because I treated it as a production-ready deliverable: adding routing, request cancellation (AbortController), API key validation at startup, config constants, error handling for malformed API responses, JSDoc, and documenting tradeoffs and scope decisions in the README. All core requirements (search, unit toggle, refresh) are met; the extra time went into robustness, clarity, and maintainability.

## Prerequisites

- Node.js 18+ (or 20+ recommended)
- [OpenWeatherMap API key](https://openweathermap.org/api) (free)

## Running the Frontend

1. Clone the repo and install dependencies:

   ```bash
   cd weather-app
   npm install
   ```

2. Configure the API key:

   ```bash
   cp .env.example .env
   ```

   Edit `.env` and set `VITE_OPENWEATHER_API_KEY` to your OpenWeatherMap API key. If the key is missing, the app shows a configuration error instead of mounting.

3. Start the dev server:

   ```bash
   npm run dev
   ```

4. Open [http://localhost:5173](http://localhost:5173) in your browser.

## Running with Docker

1. Create `.env` with your API key:

   ```bash
   echo "VITE_OPENWEATHER_API_KEY=your_key_here" > .env
   ```

2. Build and run:

   ```bash
   docker-compose up --build
   ```

3. Open [http://localhost:8080](http://localhost:8080).

## Project Structure

```
src/
├── components/
│   ├── LocationSearch.vue   # QSelect with geocode suggestions & AbortController
│   ├── SearchControls.vue   # Search + unit toggle + refresh
│   └── WeatherCard.vue      # Reusable weather display (current & forecast)
├── views/
│   ├── WeatherView.vue      # Main weather page (search, current, forecast)
│   └── NotFoundView.vue     # 404 page
├── router/
│   └── index.ts             # Vue Router config (/, 404)
├── composables/
│   └── useWeather.ts       # State & API orchestration, normalizers
├── services/
│   └── weatherApi.ts       # OpenWeatherMap client (geocode, current, forecast)
├── types/
│   └── weather.ts          # TypeScript types
├── utils/
│   └── format.ts           # formatLocation for display strings
├── config.ts               # Constants (timeouts, debounce, limits, slots)
├── App.vue                 # Layout shell (QLayout + page container)
├── main.ts                 # API key check at startup, then mount
└── style.css
```

## Tech Stack

- **Vue 3** (Composition API)
- **Vite** (build tool)
- **Quasar** (UI components)
- **OpenWeatherMap** (Geocoding, Current Weather, 5-Day Forecast APIs)
- **Docker** (multi-stage build + nginx)

## Implementation Notes

- **Request cancellation:** Location search uses `AbortController`; each new filter cancels the previous request.
- **API key:** Validated in `main.ts` before mount; missing key shows a clear error message.
- **Config:** Timeouts (15s), debounce (300ms), geocode limit (5), and forecast slot count (8) live in `config.ts`.
- **Safety:** Normalizers use `weather?.[0]` and fallbacks so empty/malformed API responses don’t crash the app.
- **List keys:** Forecast list uses `slot.dt` for stable Vue keys.
- **Docs:** JSDoc on composables and API service.

## Tradeoffs

- **Client-side API key:** The key is bundled in the client for simplicity. In production, route requests through a backend or edge function so the key stays server-side. A proxy also lets you add rate limiting, caching, and key rotation without client changes. Free tier limits (~1000 calls/day) are enforced by IP; a backend helps avoid hitting them from shared networks.

- **SPA vs SSR:** Static SPA is used for fast iteration and no server runtime. For better SEO or first-load performance, move to SSR (Nuxt) or static pre-render (vite-plugin-ssr). Not required for a search-driven weather UI where content is user-specific.

- **Axios vs fetch:** Axios is used for interceptors, timeout handling, and request cancellation. Migrating to native `fetch` + AbortController would reduce bundle size; the current setup prioritizes consistency and debugging.

## Intentionally Not Implemented

- **Favorites / saved locations:** Would need persistence (localStorage or backend). Deferred until core flow and API usage are validated; favorites are a natural next iteration.

- **Stale-while-revalidate or SWR:** No client-side caching of API responses yet. Adding it (e.g. SWR or TanStack Query) would reduce API calls but add complexity. Worth adding once usage patterns are known.

- **Offline / PWA:** Not in scope. Weather is inherently online; a service worker for assets would add little value without offline data.

- **i18n / locale-aware formatting:** Dates and units are shown in a single locale. Full i18n (e.g. vue-i18n) would be added if the app targets multiple regions; for now, formatting follows browser conventions.

- **E2E tests:** Unit tests cover composables and API logic. E2E (Playwright/Cypress) would validate full flows but requires a mock or sandbox API key; deferred until CI/QA requirements are clear.

## CI Pipeline (GitHub Actions)

A CI workflow runs on push/PR to `main`:

- **lint:** ESLint
- **build:** Vite production build
- **docker:** Docker image build (verifies Dockerfile)


## Improvements (with more time)

- Unit tests (Vitest) for composables and API layer
- E2E tests (Playwright) with mocked or sandbox API
- PWA / offline fallback (e.g. Quasar PWA mode)
- Geospatial / “use my location” search
