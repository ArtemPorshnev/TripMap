# Israel TripMap

Responsive (phone + desktop) interactive map website for guided trips across Israel—showing routes, numbered stops, arrival times, stay durations, previous-trip photos, and one-tap Waze / Google Maps navigation in **English (`EN`)**, **Hebrew (`עב` RTL)**, and **Russian (`РУ`)**.

---

## Features

- **Phone & Desktop Ready:** Fixed sidebar + full map on computers; full-screen map + draggable/collapsible bottom sheet on phones.
- **100% Free Interactive Map & Real Road Routing:** Powered by Leaflet, public ArcGIS basemaps, OpenFreeMap vector tiles, and OSRM road directions (no paid API key required).
- **Nearby Traveler Essentials (Overpass API):** Filterable OpenStreetMap pins around stops for **Parking**, **Drinking Water**, **Restrooms**, **Viewpoints**, and **Cafes & Food**—with one-tap category toggles and **Hide / All** controls directly on the map.
- **Live Precipitation Radar (RainViewer API):** Toggleable live & past 2-hour animated rain/snow radar overlay on the map with Play/Pause animation, frame scrubber, and one-tap show/hide filtering.
- **Extended Weather, 7-Day Forecast & Solar Times (Open-Meteo):** Interactive 7-day forecast switcher, exact sunrise & sunset times, wind speed, peak UV warnings, rain probability, and filterable per-stop weather callout pills directly on the map.
- **Two-Way Map ↔ Schedule Sync:** Click any timeline stop to fly to its map pin and open its popup, or tap any pin to highlight and scroll to its schedule card.
- **Waze & Google Maps Navigation:** Direct turn-by-turn links on every stop.
- **Swipeable Photo Lightbox:** Mobile touch swipe, keyboard navigation, lazy-loaded thumbnails, and offline scenic fallback cards.
- **Trilingual (`EN` / `עב` / `РУ`) + Deep Links:** Share any route directly via URL (e.g. `?trip=dead-sea-masada&lang=he`).

---

## Quick Configuration

### 1. Set Your Friend's WhatsApp Number
Open `js/config.js` and enter his phone number in international format (digits only, no `+`):

```js
WHATSAPP_PHONE: "972501234567",
```

Clicking **Book / Ask** will open a WhatsApp chat directly with him, pre-filled with the selected trip name in the visitor's active language.

### 2. Add or Edit Trips
Open `data/trips.json` and add a trip object (tip: right-click any spot in Google Maps to copy its `lat, lng` coordinates):

```json
{
  "id": "caesarea-haifa-akko",
  "title": "Caesarea, Haifa & Akko Coast",
  "title_he": "קיסריה, חיפה ועכו העתיקה",
  "title_ru": "Кейсария, Хайфа и древний Акко",
  "region": "Mediterranean Coast",
  "region_he": "מישור החוף והצפון",
  "region_ru": "Средиземноморское побережье",
  "summary": "Roman aqueducts by the sea, Bahai Gardens viewpoint, and Crusader halls in Akko.",
  "duration": "9 hours",
  "difficulty": "Easy",
  "meetingPoint": "Tel Aviv",
  "color": "#2a6f97",
  "stops": [
    {
      "order": 1,
      "name": "Caesarea National Park",
      "lat": 32.5000,
      "lng": 34.8922,
      "time": "08:30",
      "duration": "1.5 hrs",
      "description": "Ancient harbor, Roman theater, and seaside aqueduct.",
      "photos": [
        {
          "src": "images/trips/caesarea-1.jpg",
          "caption": "Roman theater overlooking the Mediterranean"
        }
      ]
    }
  ]
}
```

*(Note: `_he` and `_ru` fields are optional—any omitted translation automatically falls back to the main field.)*

### 3. Add Local Photos from Previous Trips
Drop `.jpg` or `.webp` photos into `images/trips/` and reference them in `data/trips.json` as `"images/trips/your-photo.jpg"` or `{ "src": "images/trips/your-photo.jpg", "caption": "..." }`.

---

## Project Documentation

- **[APIS.md](APIS.md)** — Complete list of every map, routing, live weather, elevation, geolocation, and navigation API used in this project and its purpose.
- **[DELTA_REPORT.md](DELTA_REPORT.md)** — Version monitoring and detailed delta changelog starting from `v1.0.0`.

---

## Local Preview

Run a local static server from the project folder:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080` in your browser.
