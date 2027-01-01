/**
 * overpass.js — OpenStreetMap Overpass API Client for Nearby Traveler Essentials
 * Queries Parking, Drinking Water, Restrooms, Scenic Viewpoints, and Cafes/Food
 * within 950m of trip stops with multi-mirror failover, caching, and proximity ranking.
 */
(function () {
  const CACHE_PREFIX = "tripmap_overpass_v1_";
  const CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes
  const SEARCH_RADIUS_M = 950;
  const MAX_PER_CAT_PER_STOP = 5;

  const DEFAULT_ENDPOINTS = [
    "https://overpass-api.de/api/interpreter",
    "https://lz4.overpass-api.de/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter"
  ];

  const CATEGORIES = [
    {
      id: "parking",
      i18nKey: "poiParking",
      color: "#2563eb",
      iconSvg:
        '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 17V7h4a3 3 0 0 1 0 6H9"/></svg>'
    },
    {
      id: "water",
      i18nKey: "poiWater",
      color: "#0284c7",
      iconSvg:
        '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>'
    },
    {
      id: "toilets",
      i18nKey: "poiToilets",
      color: "#7c3aed",
      iconSvg:
        '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><circle cx="7" cy="5" r="2"/><path d="M5 9h4l1 7H4l1-7zM6 16v5M8 16v5"/><circle cx="17" cy="5" r="2"/><path d="M15 9h4v6h-4zM16 15v6M18 15v6"/></svg>'
    },
    {
      id: "viewpoint",
      i18nKey: "poiViewpoint",
      color: "#d97706",
      iconSvg:
        '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>'
    },
    {
      id: "food",
      i18nKey: "poiFood",
      color: "#059669",
      iconSvg:
        '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><line x1="6" y1="2" x2="6" y2="4"/><line x1="10" y1="2" x2="10" y2="4"/><line x1="14" y1="2" x2="14" y2="4"/></svg>'
    }
  ];

  const CATEGORY_MAP = new Map(CATEGORIES.map((c) => [c.id, c]));
  const memoryCache = new Map();

  function haversineMeters(lat1, lng1, lat2, lng2) {
    const toRad = (deg) => (deg * Math.PI) / 180;
    const R = 6371000;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(a));
  }

  function classifyElement(tags) {
    if (!tags) return null;
    if (tags.tourism === "viewpoint") return "viewpoint";
    if (tags.amenity === "parking") return "parking";
    if (tags.amenity === "drinking_water" || tags.man_made === "water_tap") {
      return "water";
    }
    if (tags.amenity === "toilets") return "toilets";
    if (
      tags.amenity === "cafe" ||
      tags.amenity === "restaurant" ||
      tags.amenity === "fast_food"
    ) {
      return "food";
    }
    return null;
  }

  function buildOverpassQuery(sortedStops) {
    const coordList = sortedStops
      .map((s) => `${Number(s.lat).toFixed(5)},${Number(s.lng).toFixed(5)}`)
      .join(",");

    return `
[out:json][timeout:14];
(
  nwr["amenity"="parking"]["access"!="private"](around:${SEARCH_RADIUS_M},${coordList});
  nwr["amenity"="drinking_water"](around:${SEARCH_RADIUS_M},${coordList});
  nwr["amenity"="toilets"](around:${SEARCH_RADIUS_M},${coordList});
  nwr["tourism"="viewpoint"](around:${SEARCH_RADIUS_M},${coordList});
  nwr["amenity"~"^(cafe|restaurant)$"](around:${SEARCH_RADIUS_M},${coordList});
);
out center qt;
    `.trim();
  }

  async function postOverpassWithFailover(query) {
    const cfg = window.TripConfig || {};
    const endpoints = cfg.OVERPASS_API_URL
      ? [cfg.OVERPASS_API_URL, ...DEFAULT_ENDPOINTS]
      : DEFAULT_ENDPOINTS;

    let lastErr = null;

    for (const endpoint of endpoints) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 13000);
      try {
        const res = await fetch(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8"
          },
          body: `data=${encodeURIComponent(query)}`,
          signal: controller.signal
        });

        if (!res.ok) {
          throw new Error(`Overpass HTTP ${res.status}`);
        }

        const json = await res.json();
        if (!json || !Array.isArray(json.elements)) {
          throw new Error("Invalid Overpass JSON payload");
        }
        return json.elements;
      } catch (err) {
        lastErr = err;
      } finally {
        clearTimeout(timer);
      }
    }

    throw lastErr || new Error("All Overpass mirrors unreachable");
  }

  function normalizeElements(elements, sortedStops) {
    const rawItems = [];

    elements.forEach((el) => {
      const lat = typeof el.lat === "number" ? el.lat : el.center && el.center.lat;
      const lng = typeof el.lon === "number" ? el.lon : el.center && el.center.lon;
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;

      const tags = el.tags || {};
      const category = classifyElement(tags);
      if (!category) return;

      // Find closest trip stop
      let nearestOrder = sortedStops[0].order;
      let nearestMeters = Infinity;
      sortedStops.forEach((stop) => {
        const d = haversineMeters(lat, lng, stop.lat, stop.lng);
        if (d < nearestMeters) {
          nearestMeters = d;
          nearestOrder = stop.order;
        }
      });

      // Skip items too close (<12m) to a trip stop pin center ONLY if unnamed, or keep with clean offset
      if (nearestMeters > SEARCH_RADIUS_M + 100) return;

      rawItems.push({
        id: `${el.type || "n"}_${el.id}`,
        category,
        lat: Number(lat.toFixed(5)),
        lng: Number(lng.toFixed(5)),
        name: tags.name || "",
        name_en: tags["name:en"] || "",
        name_he: tags["name:he"] || "",
        name_ru: tags["name:ru"] || "",
        fee: tags.fee || "",
        wheelchair: tags.wheelchair || "",
        openingHours: tags.opening_hours || "",
        nearestStopOrder: Number(nearestOrder),
        distMeters: Math.round(nearestMeters)
      });
    });

    // Sort closest first (giving slight boost to named cafes/parking lots)
    rawItems.sort((a, b) => {
      const aNamed = Boolean(a.name || a.name_en || a.name_he || a.name_ru);
      const bNamed = Boolean(b.name || b.name_en || b.name_he || b.name_ru);
      if (a.category === "food" && aNamed !== bNamed) {
        return aNamed ? -1 : 1;
      }
      return a.distMeters - b.distMeters;
    });

    // Deduplicate items <28m apart in same category & cap per stop/category to avoid clutter
    const accepted = [];
    const bucketCounts = new Map();

    rawItems.forEach((item) => {
      const bucketKey = `${item.nearestStopOrder}_${item.category}`;
      const currentCount = bucketCounts.get(bucketKey) || 0;
      if (currentCount >= MAX_PER_CAT_PER_STOP) return;

      const isDuplicate = accepted.some(
        (existing) =>
          existing.category === item.category &&
          haversineMeters(existing.lat, existing.lng, item.lat, item.lng) < 28
      );
      if (isDuplicate) return;

      bucketCounts.set(bucketKey, currentCount + 1);
      accepted.push(item);
    });

    return accepted;
  }

  async function fetchTripPois(trip) {
    if (!trip || !Array.isArray(trip.stops) || trip.stops.length === 0) {
      return [];
    }

    const sortedStops = [...trip.stops].sort(
      (a, b) => (a.order || 0) - (b.order || 0)
    );
    const cacheSig = sortedStops
      .map((s) => `${Number(s.lat).toFixed(3)},${Number(s.lng).toFixed(3)}`)
      .join("|");
    const now = Date.now();

    if (memoryCache.has(cacheSig)) {
      const hit = memoryCache.get(cacheSig);
      if (now - hit.ts < CACHE_TTL_MS) return hit.items;
    }

    try {
      const raw = sessionStorage.getItem(CACHE_PREFIX + cacheSig);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && now - parsed.ts < CACHE_TTL_MS && Array.isArray(parsed.items)) {
          memoryCache.set(cacheSig, parsed);
          return parsed.items;
        }
      }
    } catch (_) {
      // Ignore storage errors
    }

    const query = buildOverpassQuery(sortedStops);
    const elements = await postOverpassWithFailover(query);
    const items = normalizeElements(elements, sortedStops);

    const payload = { ts: now, items };
    memoryCache.set(cacheSig, payload);
    try {
      sessionStorage.setItem(CACHE_PREFIX + cacheSig, JSON.stringify(payload));
    } catch (_) {
      // Ignore quota errors
    }

    return items;
  }

  function getPoiDisplayName(poi) {
    const i18n = window.TripI18n;
    const lang = i18n ? i18n.getLang() : "en";
    const catMeta = CATEGORY_MAP.get(poi.category);
    const fallbackCatName =
      i18n && catMeta ? i18n.t(catMeta.i18nKey) : poi.category;

    if (lang === "he") {
      return poi.name_he || poi.name || poi.name_en || fallbackCatName;
    }
    if (lang === "ru") {
      return poi.name_ru || poi.name_en || poi.name || fallbackCatName;
    }
    return poi.name_en || poi.name || poi.name_he || fallbackCatName;
  }

  function getCategories() {
    return CATEGORIES;
  }

  function getCategoryMeta(catId) {
    return CATEGORY_MAP.get(catId) || null;
  }

  window.TripOverpass = {
    fetchTripPois,
    getCategories,
    getCategoryMeta,
    getPoiDisplayName
  };
})();
