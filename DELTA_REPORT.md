# Delta Report & Version Monitoring — Israel TripMap

> **Current Active Version:** `v1.0.0`  
> **Release Status:** Live on GitHub Pages (`main`)  
> **Versioning Policy:** All new changes are logged under **Pending Delta (Next Version)** until an official version upgrade (`v1.0.1`, `v1.1.0`, `v2.0.0`, etc.) is announced.

---

## 1. Version Monitoring Summary

| Version | Date | Git Ref / PR | Status | Summary of Scope |
| :--- | :--- | :--- | :--- | :--- |
| **Pending** | 2027-01-01 | Working tree | *In Progress* | Added `DELTA_REPORT.md`, **Overpass API** filter bar, **RainViewer Radar API**, **Open-Meteo (Extended)** 7-day forecast/solar/UV/wind & map callouts, and live **Google Gemini AI Tour Guide Assistant** via Cloudflare Worker (`tripmap-ai-guide`). |
| **`v1.0.0`** | 2026-12-28 | `6bf172a` .. `0a4c576` (PR #1, PR #2) | **Released** | Initial full production release: responsive mobile/desktop map, real road routing, EN/HE/RU localization, photo lightbox, live weather, elevation chart, packing checklists, GPS locator, visual Trip Builder, offline PWA, and API documentation. |

---

## 2. Pending Delta (Awaiting Next Version Upgrade)

*Changes recorded after `v1.0.0` that will roll into the next version upon upgrade:*

### Added
- **`DELTA_REPORT.md`** — Introduced structured version monitoring table, commit traceability, file-level delta tracking, and pending-change buffer starting from `v1.0.0`.
- **`js/overpass.js` (Overpass API Client)** — Added OpenStreetMap Overpass API integration querying **Parking**, **Drinking Water**, **Restrooms**, **Viewpoints**, and **Cafes & Food** within `950m` of trip stops, including automatic failover across 3 public Overpass mirrors, 30-minute `sessionStorage` caching, duplicate filtering, and proximity ranking.
- **On-Map Nearby Places Filter Bar (`index.html`, `js/app.js`, `js/map.js`, `css/styles.css`, `js/i18n.js`)** — Added floating horizontally scrollable category filter pills with live item counts, individual category toggles, one-tap **Hide / All** filtering (`localStorage` persisted), localized EN/HE/RU POI popups (showing distance from nearest stop, Free/Paid & accessibility tags, opening hours, and Waze / Google Maps navigation buttons), and updated mobile Leaflet control spacing to prevent overlap.
- **`js/radar.js` (RainViewer Live Precipitation Radar Overlay & Filter)** — Integrated RainViewer Weather Maps API v2 (`weather-maps.json` + Universal Blue `1_1` smooth/snow radar tiles with `maxNativeZoom: 7` upscaling) in a dedicated non-blocking Leaflet `radarPane` (`zIndex: 350`), complete with an on-map **Radar** filter toggle button (`#rain-radar-btn`), past 2-hour flicker-free Play/Pause animation, frame scrubber slider, `LIVE` timestamp badge, rain/snow mini-legend, `×` close filter button, and trilingual (`EN` / `עב` / `РУ`) responsive mobile/desktop UI.
- **Open-Meteo (Extended) 7-Day Forecast, Solar/UV/Wind Metrics & Filterable Map Weather Callouts (`js/extras.js`, `js/map.js`, `js/app.js`, `index.html`, `css/styles.css`, `js/i18n.js`)** — Upgraded the Open-Meteo batch query to include `apparent_temperature`, `wind_speed_10m`, and 7-day `daily` (`temperature_2m_max/min`, `sunrise`, `sunset`, `uv_index_max`, `precipitation_probability_max`, `wind_speed_10m_max`); added an interactive **7-Day Forecast + Sunrise/Sunset/UV/Wind strip** in the trip overview, rich extended weather grids inside every stop's map popup, and floating per-stop weather callout pills on the map filterable ON/OFF via a new **Weather** toolbar button (`#weather-overlay-btn`).
- **`cloudflare-worker/worker.js` & `js/assistant.js` (Live Google Gemini AI Tour Guide Assistant)** — Added floating trilingual (`EN` / `עב` RTL / `РУ`) AI Tour Guide chat widget connected to `https://tripmap-ai-guide.venshropmetra.workers.dev` (`gemini-2.5-flash` with encrypted `GEMINI_API_KEY` Cloudflare Secret). Automatically bundles 3 context layers (active route/stops/live Open-Meteo weather/elevation/Overpass POIs, full trips catalog, and optional `data/guide-skill.md`), quick-tap starter chips, WhatsApp handoff, and offline fallback.

### Changed
- **`APIS.md`, `README.md`, `js/config.js`, `sw.js`** — Documented Overpass API, RainViewer Weather Maps API v2, Open-Meteo (Extended), and Google Gemini Cloudflare Worker (`AI_WORKER_URL`); added **Step 1 — Create the Admin Guide Skill (`data/guide-skill.md`)** template to `README.md`; updated the PWA Service Worker shell (`tripmap-shell-v6`) to cache `./js/assistant.js`; and linked `DELTA_REPORT.md` in `README.md`.

---

## 3. Version History & Full Delta Logs

### [`v1.0.0`] — 2026-12-28 *(Initial Production Release)*

#### Added — Core Architecture & UI
- **Responsive Phone & Computer Layout (`index.html`, `css/styles.css`):**
  - Desktop split-screen layout with fixed left itinerary panel (`420px`) and full-height interactive map.
  - Mobile full-screen map paired with a touch-draggable and tap-collapsible bottom sheet (`collapsed`, `half`, and `expanded` snap states).
  - Top navigation bar with brand header, quick trip selector dropdown, language switcher, and pre-filled WhatsApp **Book / Ask** CTA (`WHATSAPP_PHONE` configurable in `js/config.js`).
- **Interactive Map & Real Road Routing (`js/map.js`, `js/config.js`):**
  - Custom numbered teardrop stop pins (`1`, `2`, `3`…) dynamically styled in each trip's accent color with hover tooltips and rich popups.
  - Dual-stroke road route rendering via **OSRM** (with instant dashed stop-to-stop offline fallback, `sessionStorage` route caching, and optional **OpenRouteService** / **MapTiler** / **CARTO** / **Google Maps** API key slots in `js/config.js`).
  - Floating route metrics badge displaying total driving distance (`km`) and estimated drive time, plus **Fit Route** and **Israel** overview controls.
- **Two-Way Schedule ↔ Map Sync & Turn-by-Turn Navigation (`js/app.js`, `js/map.js`):**
  - Clicking a schedule stop flies the map to that pin and opens its popup; clicking a map pin highlights and scrolls to its schedule card.
  - Direct **Waze** and **Google Maps** navigation buttons on every stop popup and timeline card.
- **Previous-Trips Photo Gallery & Lightbox (`js/gallery.js`, `data/trips.json`):**
  - Full-screen photo viewer supporting mobile left/right touch swipe, swipe-down to close, keyboard navigation (`←`, `→`, `Esc`), bottom thumbnail filmstrip, and automatic offline SVG scenic postcard fallbacks.
- **Trilingual Localization — English, Hebrew (`RTL`) & Russian (`js/i18n.js`, `css/styles.css`):**
  - Instant `EN | עב | РУ` segmented switcher with `localStorage` persistence, full `[dir="rtl"]` layout mirroring for Hebrew, Slavic pluralization rules for Russian, and *Plus Jakarta Sans* / *Heebo* / *Manrope* font pairing.
  - Complete trilingual sample itineraries across 4 major Israel regions:
    1. *Masada Sunrise & Dead Sea* (Judean Desert)
    2. *Jerusalem Old City & Markets* (Jerusalem Hills)
    3. *Sea of Galilee & Golan Springs* (North & Golan)
    4. *Ramon Crater & Timna Desert* (Negev & South)
- **Search, Filters & Shareable Deep Links (`js/app.js`):**
  - Real-time keyword search (matching trip titles, regions, meeting points, and stop names/descriptions in EN/HE/RU) + dynamic **Region** chips and **Difficulty** filter.
  - URL state sync (`?trip=...&stop=...&lang=...`) and **Share Trip** button using native mobile Web Share API or clipboard copy with toast confirmation.
- **Live Weather, Elevation Chart, Packing Lists, GPS, Visual Builder & Offline PWA:**
  - **Live Stop Weather (`js/extras.js`):** Real-time temperature (`°C`) and sky condition badges per stop via **Open-Meteo** (cached for 20 minutes).
  - **Interactive Elevation Profile (`js/extras.js`):** SVG terrain curve via Open-Meteo Elevation API with `0m` sea-level marker (supporting `-420m` Dead Sea / `-210m` Kinneret) and clickable numbered stop nodes.
  - **Checkable Packing List & Traveler Tips (`js/extras.js`, `data/trips.json`):** Per-trip checklists saved in `localStorage` with live tab progress counter (`Packing (x/y)`).
  - **Live Traveler GPS (`js/map.js`):** **My GPS** button placing a pulsing blue user marker + accuracy circle and calculating live distance (`km`) to Stop 1.
  - **Visual Trip Builder (`js/builder.js`):** In-app form to create or edit trips, pick stop coordinates directly by clicking on the Israel map (**Pick on Map**), preview live, and download/copy `trips.json`.
  - **Installable Offline PWA & Deployment Docs (`manifest.webmanifest`, `sw.js`, `.nojekyll`, `favicon.svg`, `.gitignore`, `README.md`, `APIS.md`):** Network-first Service Worker with offline cache fallback for low-signal desert areas, social Open Graph tags, and complete API documentation.

#### Changed / Improved *(During `v1.0.0` Stabilization)*
- **Keyless Map Reliability (`js/map.js`, `index.html`):** Replaced keyless CARTO Voyager (which added `"API KEY REQUIRED"` watermarks) and raw `file://`-blocked OSM defaults with 4 free, keyless Esri ArcGIS basemaps (*Clean Topo & Streets*, *Detailed Roads*, *Minimal Light*, *Satellite + Labels*) plus **OpenFreeMap** vector tiles on `http://` and `https://`.
- **Mobile Image Bandwidth (`js/gallery.js`):** Configured `420px` lazy-loaded thumbnails with shimmer placeholders for cards/popups while loading full `1200px` images on demand in the lightbox.

#### Fixed *(During `v1.0.0` Stabilization)*
- **macOS / Desktop Geolocation Failure (`js/map.js`, `js/app.js`, `js/i18n.js`):** Resolved `"Could not access GPS location"` occurring after allowing browser permission on Macs/desktops by switching to multi-stage `watchPosition()` (`enableHighAccuracy: false` warm-up on computers without GPS chips; high-accuracy GPS first on phones), adding **GeoJS** approximate network location fallback when hardware positioning returns `POSITION_UNAVAILABLE` / `TIMEOUT`, and adding clear OS-level macOS Location Services diagnostics.

#### `v1.0.0` Commit & PR Traceability

| Commit | Date | Milestone Description |
| :--- | :--- | :--- |
| `6bf172a` | 2026-12-26 | Initial repository creation |
| `b48bdbe` | 2026-12-26 | Phase 1 — Responsive HTML/CSS layout, mobile bottom sheet & base Leaflet map |
| `8be1b50` | 2026-12-26 | Phase 2 — Numbered stop pins, road routing & `js/config.js` API key slots |
| `1159224` | 2026-12-26 | Keyless map tile fix + Phase 3–5 gallery lightbox, Waze/GMaps links, EN/HE/RU & filters |
| `2285aae` | 2026-12-26 | Merged PR #1 (`First-Setup`) into `main` for initial GitHub Pages deployment |
| `1ec92ac` | 2026-12-26 | Phase 6 — Live weather, elevation chart, packing checklist, Trip Builder & offline PWA |
| `d99cb57` | 2026-12-26 | Added `APIS.md` reference and multi-stage GPS positioning fix |
| `0a4c576` | 2026-12-28 | Merged PR #2 (`GitHub-Pages-deployement-and-new-features`) into `main` |

#### `v1.0.0` Baseline File Inventory

```text
TripMap/
├── index.html               # App shell, Open Graph metadata, modals & module loader
├── manifest.webmanifest     # PWA installable home-screen manifest
├── sw.js                    # Network-first Service Worker with offline cache fallback
├── favicon.svg              # Custom vector map-pin browser/app icon
├── .nojekyll                # Direct static asset serving on GitHub Pages
├── .gitignore               # OS & local IDE scratch file exclusions
├── README.md                # Setup, trip customization & local preview guide
├── APIS.md                  # Full inventory of all external & browser APIs used
├── DELTA_REPORT.md          # Version monitoring & release delta history
├── css/
│   └── styles.css           # Responsive desktop/mobile UI, RTL rules, lightbox & modals
├── data/
│   └── trips.json           # Trilingual (EN/HE/RU) itineraries, coordinates, photos & checklists
├── images/
│   └── trips/               # Folder for local previous-trip photos
└── js/
    ├── config.js            # Guide WhatsApp phone & optional external API key slots
    ├── i18n.js              # EN / HE (RTL) / RU translation engine & pluralization
    ├── map.js               # Leaflet basemaps, pins, popups, OSRM routing & multi-stage GPS
    ├── gallery.js           # Full-screen swipeable lightbox & thumbnail optimizer
    ├── extras.js            # Open-Meteo live weather, SVG elevation chart & packing list
    ├── builder.js           # Visual Trip Builder modal with click-on-map coordinate picker
    └── app.js               # App state, filters, deep links, tabs & module coordination
```

---

## 4. Versioning Guidelines (For Future Upgrades)

- **Patch (`v1.0.x`):** Bug fixes, text/translation tweaks, styling polish, or updating `trips.json` routes/photos without changing features.
- **Minor (`v1.x.0`):** New backward-compatible features (e.g., AI traveler assistant, 7-day forecast date picker, guide profile, calendar `.ics` export).
- **Major (`v2.0.0`):** Major architectural changes, backend database/CMS migration, or complete UI redesign.
