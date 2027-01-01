# APIs & External Services Used in Israel TripMap

This document lists every external API, map tile server, routing engine, weather/terrain service, deep-link integration, CDN library, and Browser Web API used in **Israel TripMap**, along with its purpose and where it is called in the codebase.

> **Zero Paid Keys Required:** Every default API active in this project is **100% free and keyless**. Optional personal API key slots are available in `js/config.js` only if you ever choose to add extra commercial layers.

---

## 1. Interactive Map Tile APIs (Active by Default — Free, No Key)

| Service / API | Endpoint Pattern | Purpose in Project | Used In |
| :--- | :--- | :--- | :--- |
| **Esri ArcGIS World Topo Map** | `https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}` | Default **"Clean Topo & Streets"** basemap showing roads, cities, parks, and terrain shading across Israel (works on both GitHub Pages `https://` and local `file://`). | `js/map.js` |
| **Esri ArcGIS World Street Map** | `https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}` | **"Detailed Roads"** basemap highlighting highway numbers (Route 1, Route 6, Route 90) and urban streets. | `js/map.js` |
| **Esri ArcGIS Light Gray Canvas** | `https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}` (+ `_Reference`) | **"Minimal Light"** clean neutral basemap so colored route lines and numbered stop pins stand out strongly. | `js/map.js` |
| **Esri ArcGIS World Imagery + Places** | `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}` (+ `World_Boundaries_and_Places`) | **"Satellite + Labels"** aerial photography overlaid with city and landmark names. | `js/map.js` |
| **OpenFreeMap Vector Tiles** | `https://tiles.openfreemap.org/styles/bright` | **"OpenFreeMap Vector"** sharp retina vector street map built from OpenStreetMap data (free, unlimited, no API key; active automatically on `https://` and `http://localhost`). | `js/map.js` |
| **OpenStreetMap Standard Tiles** | `https://tile.openstreetmap.org/{z}/{x}/{y}.png` | **"OpenStreetMap"** classic community street map layer in the map layer switcher on web origins (`https://` / `http://`). | `js/map.js` |

---

## 2. Road Routing, Points of Interest, Live Weather, Terrain Elevation & Location APIs (Free, No Key)

| API Name | Endpoint | Purpose in Project | Caching / Notes | Used In |
| :--- | :--- | :--- | :--- | :--- |
| **Overpass API (OpenStreetMap)** | `https://overpass-api.de/api/interpreter` *(with automatic failover to `lz4.overpass-api.de` & `overpass.kumi.systems`)* | Queries nearby traveler amenities within `950m` of trip stops (**Parking**, **Drinking Water**, **Restrooms**, **Viewpoints**, and **Cafes & Food**), filterable live on the map. | Cached for **30 minutes** in `sessionStorage` + memory; deduplicated & proximity-ranked per stop. | `js/overpass.js`, `js/map.js`, `js/app.js` |
| **RainViewer Weather Maps API v2** | `https://api.rainviewer.com/public/weather-maps.json` + `{host}{path}/256/{z}/{x}/{y}/2/1_1.png` | Live & past 2-hour animated precipitation radar overlay (rain + snow) directly on the map, toggled ON/OFF via the **Radar** filter button and controlled with a Play/Pause timeline scrubber. | Metadata refreshed every **8 minutes**; uses `maxNativeZoom: 7` upscaling and Universal Blue scheme `2` (`1_1` smooth+snow). | `js/radar.js`, `js/map.js`, `js/app.js` |
| **OSRM (Open Source Routing Machine)** | `https://router.project-osrm.org/route/v1/driving/{lng,lat;...}?overview=full&geometries=geojson` | Traces real driving road routes along Israel highways/streets between stops and calculates total driving distance (`km`) and road duration. | Cached in `sessionStorage` + memory; falls back to direct dashed stop-to-stop path if offline. | `js/map.js` |
| **Open-Meteo Weather Forecast API (Extended)** | `https://api.open-meteo.com/v1/forecast?latitude=...&longitude=...&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max,wind_speed_10m_max&forecast_days=7&timezone=auto` | Fetches **live temperature, feels-like, and wind speed** plus a **7-day daily forecast, exact sunrise & sunset times, peak UV index, and rain probability** for every stop in a single batch call—powering the 7-day forecast selector, stop popups, and filterable on-map weather callout badges. | Cached for **20 minutes** in `sessionStorage` (`tripmap_wx_v2_`) to keep trip & day switching instant. | `js/extras.js`, `js/map.js`, `js/app.js` |
| **Open-Meteo Elevation API** | `https://api.open-meteo.com/v1/elevation?latitude=...&longitude=...` | Fetches terrain altitude in meters (including below-sea-level points like `-420m` at the Dead Sea and `-210m` at the Sea of Galilee) to draw the interactive SVG **Elevation** profile chart. | Sampled up to ~40 points per route and cached in `sessionStorage`. | `js/extras.js` |
| **GeoJS IP Geolocation API** | `https://get.geojs.io/v1/ip/geo.json` | Approximate city-level network location fallback for the **My GPS** button *only* when user permission is granted (`POSITION_UNAVAILABLE` / `TIMEOUT`) on desktop/laptop computers without GPS hardware or Wi-Fi triangulation. | Free, CORS-enabled, keyless; never called if user denies location permission. | `js/map.js` |
| **Google Gemini API (`gemini-2.5-flash` via Cloudflare Worker)** | `https://tripmap-ai-guide.venshropmetra.workers.dev` -> `generativelanguage.googleapis.com` | Powers the floating trilingual (`EN` / `עב` / `РУ`) **AI Tour Guide** chat bubble grounded in the active trip, live Open-Meteo weather, Overpass POIs, all-trips catalog, and optional `data/guide-skill.md`. | `GEMINI_API_KEY` stored securely as an encrypted Cloudflare Secret; automatic offline FAQ fallback if offline. | `js/assistant.js`, `cloudflare-worker/worker.js`, `js/config.js` |

---

## 3. Optional Configurable APIs (Disabled Unless Key Added in `js/config.js`)

| Config Key in `js/config.js` | API Endpoint | Purpose When Configured |
| :--- | :--- | :--- |
| `OVERPASS_API_URL` | Custom Overpass `/api/interpreter` URL | Prepends a custom Overpass instance ahead of the default public mirrors (`overpass-api.de`, `lz4.overpass-api.de`, `overpass.kumi.systems`). |
| `RAINVIEWER_API_URL` | Custom RainViewer `weather-maps.json` URL | Overrides the default `https://api.rainviewer.com/public/weather-maps.json` metadata endpoint if desired. |
| `AI_WORKER_URL` | Cloudflare Worker URL (`https://tripmap-ai-guide.venshropmetra.workers.dev`) | Active endpoint connecting the floating AI Tour Guide widget to Google Gemini (`gemini-2.5-flash`). |
| `OPENROUTESERVICE_API_KEY` | `https://api.openrouteservice.org/v2/directions/{profile}/geojson` | Replaces OSRM with **OpenRouteService** (free tier: 2,000 requests/day) and supports `"driving-car"`, `"foot-hiking"`, or `"cycling-regular"` profiles. |
| `CARTO_API_KEY` | `https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png?key=...` | Unlocks the **CARTO Voyager** tile layer in the layer switcher. |
| `MAPTILER_API_KEY` | `https://api.maptiler.com/maps/{streets-v2\|outdoor-v2}/{z}/{x}/{y}.png?key=...` | Unlocks **MapTiler Streets** and **MapTiler Hiking Topo** layers. |
| `GOOGLE_MAPS_API_KEY` | `https://mt1.google.com/vt/lyrs={m\|y}&x={x}&y={y}&z={z}&key=...` | Unlocks **Google Streets** and **Google Hybrid** tile layers. |

---

## 4. External App Deep-Links & Media Services

| Integration | URL Format | Purpose in Project | Used In |
| :--- | :--- | :--- | :--- |
| **Waze Universal Deep-Link** | `https://waze.com/ul?ll={lat},{lng}&navigate=yes` | Opens turn-by-turn navigation directly to a stop inside the Waze phone app (or Waze Live Map on desktop). | `js/map.js`, `js/app.js` |
| **Google Maps Directions Link** | `https://www.google.com/maps/dir/?api=1&destination={lat},{lng}` | Opens turn-by-turn directions to a stop in Google Maps on iPhone, Android, or computer. | `js/map.js`, `js/app.js` |
| **WhatsApp Click-to-Chat** | `https://wa.me/{phone}?text={message}` | **Book / Ask** CTA button pre-filled with the selected trip title in English, Hebrew, or Russian. | `js/app.js`, `index.html` |
| **Wikimedia Commons `Special:FilePath`** | `https://commons.wikimedia.org/wiki/Special:FilePath/{file}?width={420\|1200}` | Serves `420px` compressed thumbnails and `1200px` full-screen lightbox photos for the 4 built-in sample Israel trips. | `data/trips.json`, `js/gallery.js` |

---

## 5. Frontend CDN Libraries & Browser Web APIs

- **Leaflet.js `1.9.4`** (`unpkg.com/leaflet@1.9.4`) — Interactive map engine, custom numbered markers, popups, polylines, and zoom/bounds controls.
- **MapLibre GL JS `4.7.1` + `@maplibre/maplibre-gl-leaflet`** (`unpkg.com`) — Renders OpenFreeMap vector tiles inside Leaflet.
- **Google Fonts API** (`fonts.googleapis.com`) — Loads *Plus Jakarta Sans* (English), *Heebo* (Hebrew RTL), and *Manrope* (Russian Cyrillic).
- **W3C Geolocation API** (`navigator.geolocation`) — Device GPS / Wi-Fi positioning for **My GPS** and distance to Stop 1.
- **Service Worker & Cache Storage API** (`sw.js`) — Offline PWA caching so travelers retain access to itineraries and visited map tiles in low-signal desert/hiking areas.
- **Web Share API & Clipboard API** (`navigator.share`, `navigator.clipboard`) — Native mobile share sheet and one-click shareable URL copying (`?trip=...&stop=...&lang=...`).
- **Web Storage API** (`localStorage`, `sessionStorage`) — Persists language selection (`EN`/`עב`/`РУ`), per-trip checked packing items, and cached road/weather/elevation responses.
