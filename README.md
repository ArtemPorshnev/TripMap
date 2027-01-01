# Israel TripMap

Responsive (phone + desktop) interactive map website for guided trips across Israel—showing routes, numbered stops, arrival times, stay durations, previous-trip photos, and one-tap Waze / Google Maps navigation in **English (`EN`)**, **Hebrew (`עב` RTL)**, and **Russian (`РУ`)**.

---

## Features

- **Phone & Desktop Ready:** Fixed sidebar + full map on computers; full-screen map + draggable/collapsible bottom sheet on phones.
- **100% Free Interactive Map & Real Road Routing:** Powered by Leaflet, public ArcGIS basemaps, OpenFreeMap vector tiles, and OSRM road directions (no paid API key required).
- **Nearby Traveler Essentials (Overpass API):** Filterable OpenStreetMap pins around stops for **Parking**, **Drinking Water**, **Restrooms**, **Viewpoints**, and **Cafes & Food**—with one-tap category toggles and **Hide / All** controls directly on the map.
- **Live Precipitation Radar (RainViewer API):** Toggleable live & past 2-hour animated rain/snow radar overlay on the map with Play/Pause animation, frame scrubber, and one-tap show/hide filtering.
- **Extended Weather, 7-Day Forecast & Solar Times (Open-Meteo):** Interactive 7-day forecast switcher, exact sunrise & sunset times, wind speed, peak UV warnings, rain probability, and filterable per-stop weather callout pills directly on the map.
- **Live AI Tour Guide Assistant (Google Gemini via Cloudflare Worker):** Floating trilingual (`EN` / `עב` / `РУ`) chat assistant grounded in the selected trip, live weather, elevation, nearby Overpass POIs, and optional `data/guide-skill.md` rules (with automatic offline FAQ fallback).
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

### 4. Future AI Assistant — Step 1: Create the Admin Guide Skill (`data/guide-skill.md`)
When you are ready to gather your friend's tour details for the AI Tour Guide Assistant, create a plain-text file at `data/guide-skill.md` (no coding required).

**Checklist of info to collect from your friend:**
1. **Guide identity & tone:** His name/brand, spoken languages (`EN` / `עב` / `РУ`), and preferred answer length (e.g., short 2–4 sentence mobile replies).
2. **Pricing & what's included:** Price per adult/child (or private group rate), whether national park entry fees (Masada, Ein Gedi, Banias, Timna), transport, or meals are included.
3. **Booking, dates & cancellation policy:** How travelers reserve seats, deposit rules, and rescheduling/cancellation deadlines.
4. **Practical tour policies:** Minimum age / kid & stroller suitability, kosher/vegetarian meal stops, dress code reminders for holy sites, and flexible pickup cities.
5. **Strict AI guardrails:** Rules telling the bot never to invent prices, discounts, or dates, and to direct booking requests straight to the **WhatsApp** button.

**Ready-to-use `data/guide-skill.md` template:**

```markdown
# Admin Guide Skill — Israel TripMap AI Assistant

## 1. Identity & Tone
- You are the friendly local tour guide assistant for [Guide / Brand Name] in Israel.
- Keep answers concise (2–4 short sentences) and reply in the traveler's language (English, Hebrew, or Russian).

## 2. Prices & Inclusions
- Group tour prices: [e.g., Masada & Dead Sea: ₪250 | Jerusalem: ₪220 — or "Confirmed via WhatsApp"]
- Included: [e.g., Guided tour & AC transport]
- Not included: [e.g., National park entrance fees & lunch]

## 3. Policies & FAQs
- Booking & upcoming dates: Confirmed directly with the guide on WhatsApp.
- Private tours: Available for families and small groups upon request.
- Food & dietary: Stops include kosher and vegetarian-friendly options.
- Holy sites dress code: Modest clothing covering shoulders and knees is required in Jerusalem holy sites.
- Cancellation policy: [e.g., Free cancellation up to 48 hours before departure].

## 4. Strict Guardrails
- Rely strictly on the active trip context, live page weather/POI data, `data/trips.json`, and this skill file.
- Never invent dates, seat availability, discounts, or unlisted prices.
- Whenever a traveler wants to book or asks something not covered here, invite them to tap the **Book / Ask** WhatsApp button.
```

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
