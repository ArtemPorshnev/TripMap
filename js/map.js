/**
 * map.js — Phase 2 Interactive Map, Numbered Markers, Road Routes & API Key Support
 */
(function () {
  const ISRAEL_CENTER = [31.65, 35.05];
  const ISRAEL_DEFAULT_ZOOM = 8;
  const ROUTE_CACHE_PREFIX = "tripmap_road_v1_";

  let mapInstance = null;
  let markersLayer = null;
  let poiLayer = null;
  let routeLayer = null;
  let activeTrip = null;
  let activeRouteLatLngs = [];
  let activeRenderToken = 0;
  let activeSelectedOrder = null;
  let lastRouteInfo = null;
  let activeWeatherByOrder = new Map();
  let activeWeatherDayIdx = 0;
  let wxOverlayVisible = true;
  let wxOverlayLayer = null;
  let activePois = [];
  let activePoiCategories = new Set();
  let gpsLayer = null;
  let pickerHandler = null;

  const markersByOrder = new Map();
  const stopSelectCallbacks = [];
  const routeReadyCallbacks = [];
  const memoryRouteCache = new Map();

  function getConfig() {
    return window.TripConfig || {};
  }

  function hasValidKey(key) {
    if (!key || typeof key !== "string") return false;
    const trimmed = key.trim();
    if (!trimmed) return false;
    if (/^(YOUR_|PASTE_|REPLACE_|INSERT_)/i.test(trimmed)) return false;
    return true;
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str ?? "";
    return div.innerHTML;
  }

  function initMap() {
    if (mapInstance) return mapInstance;

    const cfg = getConfig();

    mapInstance = L.map("map", {
      center: ISRAEL_CENTER,
      zoom: ISRAEL_DEFAULT_ZOOM,
      zoomControl: false,
      minZoom: 6,
      maxZoom: 19
    });

    L.control.zoom({ position: "bottomright" }).addTo(mapInstance);

    // Dedicated radar overlay pane above base map tiles (200) and below routes/markers (400+)
    const radarPane = mapInstance.createPane("radarPane");
    radarPane.style.zIndex = "350";
    radarPane.style.pointerEvents = "none";

    // =========================================================================
    // 100% FREE, NO-API-KEY MAP LAYERS (Work on both file:// and http/https!)
    // (CARTO removed from keyless defaults because CARTO now watermarks tiles
    //  with "API KEY REQUIRED", and raw tile.openstreetmap.org blocks file://
    //  due to missing HTTP Referer headers.)
    // =========================================================================
    const esriTopoLayer = L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}",
      {
        attribution: "Tiles &copy; Esri &mdash; Esri, HERE, Garmin, OpenStreetMap contributors",
        maxNativeZoom: 18,
        maxZoom: 19
      }
    );

    const esriStreetsLayer = L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}",
      {
        attribution: "Tiles &copy; Esri &mdash; Source: Esri, HERE, Garmin, USGS",
        maxNativeZoom: 18,
        maxZoom: 19
      }
    );

    const esriLightCanvasLayer = L.layerGroup([
      L.tileLayer(
        "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}",
        {
          attribution: "Tiles &copy; Esri",
          maxNativeZoom: 16,
          maxZoom: 19
        }
      ),
      L.tileLayer(
        "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}",
        {
          maxNativeZoom: 16,
          maxZoom: 19
        }
      )
    ]);

    const esriSatelliteHybridLayer = L.layerGroup([
      L.tileLayer(
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
        {
          attribution: "Tiles &copy; Esri",
          maxNativeZoom: 18,
          maxZoom: 19
        }
      ),
      L.tileLayer(
        "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",
        {
          maxNativeZoom: 18,
          maxZoom: 19
        }
      )
    ]);

    const baseLayers = {
      "Clean Topo & Streets": esriTopoLayer,
      "Detailed Roads": esriStreetsLayer,
      "Minimal Light": esriLightCanvasLayer,
      "Satellite + Labels": esriSatelliteHybridLayer
    };

    let defaultLayer = esriTopoLayer;

    // When served over http:// or https:// (localhost or hosted site), also add
    // OpenFreeMap (100% free, unlimited, no API key) & OpenStreetMap (sends Referer)
    const isWebOrigin =
      window.location.protocol === "http:" || window.location.protocol === "https:";

    if (isWebOrigin && typeof L.maplibreGL === "function") {
      try {
        const openFreeMapBright = L.maplibreGL({
          style: "https://tiles.openfreemap.org/styles/bright",
          attribution:
            '<a href="https://openfreemap.org" target="_blank">OpenFreeMap</a> &copy; <a href="https://www.openmaptiles.org/" target="_blank">OpenMapTiles</a> &copy; OpenStreetMap'
        });
        baseLayers["OpenFreeMap Vector"] = openFreeMapBright;
      } catch (err) {
        console.warn("OpenFreeMap vector layer unavailable:", err);
      }
    }

    if (isWebOrigin) {
      baseLayers["OpenStreetMap"] = L.tileLayer(
        "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
          attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
          maxZoom: 19,
          referrerPolicy: "origin"
        }
      );
    }

    // Optional CARTO API key layer (only added if CARTO_API_KEY is configured)
    if (hasValidKey(cfg.CARTO_API_KEY)) {
      const cartoKey = encodeURIComponent(cfg.CARTO_API_KEY.trim());
      baseLayers["CARTO Voyager"] = L.tileLayer(
        `https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png?key=${cartoKey}`,
        {
          attribution: "&copy; OpenStreetMap &copy; CARTO",
          subdomains: "abcd",
          maxZoom: 20
        }
      );
    }

    // Optional MapTiler API key layers
    if (hasValidKey(cfg.MAPTILER_API_KEY)) {
      const mtKey = encodeURIComponent(cfg.MAPTILER_API_KEY.trim());
      const mapTilerStreets = L.tileLayer(
        `https://api.maptiler.com/maps/streets-v2/{z}/{x}/{y}.png?key=${mtKey}`,
        {
          tileSize: 512,
          zoomOffset: -1,
          attribution:
            '&copy; <a href="https://www.maptiler.com/copyright/">MapTiler</a> &copy; OpenStreetMap',
          maxZoom: 20
        }
      );
      const mapTilerOutdoor = L.tileLayer(
        `https://api.maptiler.com/maps/outdoor-v2/{z}/{x}/{y}.png?key=${mtKey}`,
        {
          tileSize: 512,
          zoomOffset: -1,
          attribution:
            '&copy; <a href="https://www.maptiler.com/copyright/">MapTiler</a> &copy; OpenStreetMap',
          maxZoom: 20
        }
      );
      baseLayers["MapTiler Streets"] = mapTilerStreets;
      baseLayers["MapTiler Hiking Topo"] = mapTilerOutdoor;
      defaultLayer = mapTilerStreets;
    }

    // Optional Google Maps API key tile layers
    if (hasValidKey(cfg.GOOGLE_MAPS_API_KEY)) {
      const gmKey = encodeURIComponent(cfg.GOOGLE_MAPS_API_KEY.trim());
      baseLayers["Google Streets"] = L.tileLayer(
        `https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}&key=${gmKey}`,
        {
          attribution: "Map data &copy; Google",
          maxZoom: 20
        }
      );
      baseLayers["Google Hybrid"] = L.tileLayer(
        `https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}&key=${gmKey}`,
        {
          attribution: "Map data &copy; Google",
          maxZoom: 20
        }
      );
    }

    defaultLayer.addTo(mapInstance);
    L.control.layers(baseLayers, null, { position: "bottomleft" }).addTo(mapInstance);

    // Layer groups for active trip route, Overpass POIs, stop pins & live GPS location
    routeLayer = L.layerGroup().addTo(mapInstance);
    poiLayer = L.layerGroup().addTo(mapInstance);
    markersLayer = L.layerGroup().addTo(mapInstance);
    wxOverlayLayer = L.layerGroup().addTo(mapInstance);
    gpsLayer = L.layerGroup().addTo(mapInstance);

    // Wire photo preview & fallback inside Leaflet popups when opened
    mapInstance.on("popupopen", (e) => {
      const popupEl = e.popup && e.popup.getElement();
      if (!popupEl || !activeTrip || !window.TripGallery) return;

      popupEl.querySelectorAll("img[data-fallback]").forEach((img) => {
        img.onerror = () => {
          if (img.dataset.fallback && img.src !== img.dataset.fallback) {
            img.src = img.dataset.fallback;
          }
        };
      });

      const photoBtn = popupEl.querySelector("[data-popup-photo-order]");
      if (photoBtn) {
        photoBtn.onclick = (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          const stopOrder = Number(photoBtn.dataset.popupPhotoOrder);
          const allPhotos = window.TripGallery.collectTripPhotos(activeTrip);
          const startIdx = Math.max(
            0,
            allPhotos.findIndex((p) => p.stopOrder === stopOrder)
          );
          window.TripGallery.open(allPhotos, startIdx);
        };
      }
    });

    // Toolbar buttons
    const resetBtn = document.getElementById("reset-map-btn");
    if (resetBtn) {
      resetBtn.addEventListener("click", resetOverview);
    }

    const fitBtn = document.getElementById("fit-trip-btn");
    if (fitBtn) {
      fitBtn.addEventListener("click", () => fitActiveTrip({ animate: true }));
    }

    window.addEventListener("resize", () => {
      if (mapInstance) {
        mapInstance.invalidateSize();
      }
    });

    return mapInstance;
  }

  function createNumberedIcon(order, color, isActive) {
    return L.divIcon({
      className: "stop-pin-wrapper",
      html: `
        <div class="stop-pin ${isActive ? "is-active" : ""}" style="--pin-color: ${escapeHtml(
        color
      )}">
          <span class="stop-pin__num">${escapeHtml(String(order))}</span>
        </div>
      `,
      iconSize: [34, 34],
      iconAnchor: [17, 34],
      popupAnchor: [0, -34],
      tooltipAnchor: [0, -28]
    });
  }

  function buildNavigationUrls(lat, lng) {
    return {
      waze: `https://waze.com/ul?ll=${encodeURIComponent(`${lat},${lng}`)}&navigate=yes`,
      gmaps: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
        `${lat},${lng}`
      )}`
    };
  }

  function buildPopupHtml(stop, totalStops, trip) {
    const i18n = window.TripI18n;
    const isRtl = i18n ? i18n.isRtl() : false;
    const color = (trip && trip.color) || "#e07a5f";
    const nav = buildNavigationUrls(stop.lat, stop.lng);
    const stopPhotos = window.TripGallery
      ? window.TripGallery.normalizeStopPhotos(stop, trip)
      : [];

    const stopName = i18n ? i18n.field(stop, "name") : stop.name;
    const stopDesc = i18n ? i18n.field(stop, "description") : stop.description;
    const stopDuration = i18n ? i18n.field(stop, "duration") : stop.duration;
    const stepText = i18n
      ? i18n.t("stopOfTotal", stop.order, totalStops)
      : `Stop ${stop.order} of ${totalStops}`;
    const stayLabel = i18n ? i18n.t("stayLabel") : "Stay:";
    const wazeLabel = i18n ? i18n.t("waze") : "Waze";
    const gmapsLabel = i18n ? i18n.t("googleMaps") : "Google Maps";

    const wxRaw = activeWeatherByOrder.get(Number(stop.order));
    const snap =
      wxRaw && window.TripExtras && typeof window.TripExtras.getStopDayView === "function"
        ? window.TripExtras.getStopDayView(wxRaw, activeWeatherDayIdx)
        : wxRaw
        ? {
            isLive: true,
            icon: wxRaw.icon,
            label: wxRaw.label,
            badgeText: `${wxRaw.icon} ${wxRaw.tempC}°C`,
            tempC: wxRaw.tempC
          }
        : null;

    const wxBadgeHtml = snap
      ? `<span class="stop-popup__wx" title="${escapeHtml(snap.label)}">${escapeHtml(
          snap.badgeText
        )}</span>`
      : "";

    let extendedWxHtml = "";
    if (snap) {
      const chips = [];
      if (snap.isLive && typeof snap.feelsLikeC === "number") {
        chips.push(
          `<span class="stop-popup__wx-chip">${escapeHtml(
            i18n ? i18n.t("wxFeelsLike", snap.feelsLikeC) : `Feels ${snap.feelsLikeC}°C`
          )}</span>`
        );
      }
      if (typeof snap.windKmh === "number") {
        chips.push(
          `<span class="stop-popup__wx-chip">💨 ${escapeHtml(
            i18n ? i18n.t("wxWind", snap.windKmh) : `${snap.windKmh} km/h`
          )}</span>`
        );
      }
      if (typeof snap.uvMax === "number") {
        const uvCls = snap.uvMax >= 6 ? "stop-popup__wx-chip--warn" : "";
        chips.push(
          `<span class="stop-popup__wx-chip ${uvCls}">☀️ ${escapeHtml(
            i18n ? i18n.t("wxUv", snap.uvMax) : `UV ${snap.uvMax}`
          )}</span>`
        );
      }
      if (typeof snap.rainProb === "number") {
        const rainCls = snap.rainProb >= 30 ? "stop-popup__wx-chip--rain" : "";
        chips.push(
          `<span class="stop-popup__wx-chip ${rainCls}">💧 ${escapeHtml(
            i18n ? i18n.t("wxRainProb", snap.rainProb) : `${snap.rainProb}% rain`
          )}</span>`
        );
      }
      if (snap.sunrise && snap.sunset) {
        chips.push(
          `<span class="stop-popup__wx-chip">🌅 ${escapeHtml(snap.sunrise)} &bull; 🌇 ${escapeHtml(
            snap.sunset
          )}</span>`
        );
      }
      if (chips.length > 0) {
        extendedWxHtml = `<div class="stop-popup__wx-grid">${chips.join("")}</div>`;
      }
    }

    let photoSectionHtml = "";
    if (stopPhotos.length > 0) {
      const first = stopPhotos[0];
      const countLabel =
        stopPhotos.length === 1
          ? i18n
            ? i18n.t("viewPhotoSingle")
            : "View previous trip photo"
          : i18n
          ? i18n.t("viewPhotoPlural", stopPhotos.length)
          : `View ${stopPhotos.length} photos`;
      photoSectionHtml = `
        <button
          type="button"
          class="popup-photo-btn"
          data-popup-photo-order="${escapeHtml(String(stop.order))}"
        >
          <img
            class="popup-photo-btn__img"
            src="${escapeHtml(first.thumbSrc || first.src)}"
            data-fallback="${escapeHtml(first.fallbackSrc)}"
            alt="${escapeHtml(first.caption)}"
            width="235"
            height="108"
            loading="lazy"
            decoding="async"
          />
          <span class="popup-photo-btn__overlay">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
              <circle cx="8.5" cy="8.5" r="1.5"/>
              <polyline points="21 15 16 10 5 21"/>
            </svg>
            <span>${escapeHtml(countLabel)}</span>
          </span>
        </button>
      `;
    }

    return `
      <div class="stop-popup" dir="${isRtl ? "rtl" : "ltr"}" style="--pin-color: ${escapeHtml(
      color
    )}">
        <div class="stop-popup__header">
          <span class="stop-popup__step">${escapeHtml(stepText)}</span>
          <div class="stop-popup__badges">
            ${wxBadgeHtml}
            <span class="stop-popup__time">${escapeHtml(stop.time)}</span>
          </div>
        </div>
        <h3 class="stop-popup__title">${escapeHtml(stopName)}</h3>
        <p class="stop-popup__desc">${escapeHtml(stopDesc)}</p>
        ${extendedWxHtml}
        ${photoSectionHtml}
        <div class="stop-popup__meta">${escapeHtml(stayLabel)} ${escapeHtml(stopDuration)}</div>
        <div class="popup-nav">
          <a
            class="nav-chip nav-chip--waze"
            href="${escapeHtml(nav.waze)}"
            target="_blank"
            rel="noopener noreferrer"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <polygon points="3 11 22 2 13 21 11 13 3 11"/>
            </svg>
            <span>${escapeHtml(wazeLabel)}</span>
          </a>
          <a
            class="nav-chip nav-chip--gmaps"
            href="${escapeHtml(nav.gmaps)}"
            target="_blank"
            rel="noopener noreferrer"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/>
              <circle cx="12" cy="10" r="3"/>
            </svg>
            <span>${escapeHtml(gmapsLabel)}</span>
          </a>
        </div>
      </div>
    `;
  }

  function updateRouteStatusPill(trip, info) {
    lastRouteInfo = info;
    const pill = document.getElementById("route-status");
    if (!pill) return;

    if (!trip) {
      pill.hidden = true;
      return;
    }

    const i18n = window.TripI18n;
    const color = trip.color || "#e07a5f";
    pill.style.setProperty("--route-color", color);
    pill.hidden = false;

    if (info && info.loading) {
      const loadingText = i18n ? i18n.t("tracingRoute") : "Tracing road route...";
      pill.innerHTML = `
        <span class="route-pill__dot"></span>
        <span>${escapeHtml(loadingText)}</span>
      `;
      return;
    }

    if (info && typeof info.distanceKm === "number") {
      const kmVal =
        info.distanceKm >= 10
          ? String(Math.round(info.distanceKm))
          : info.distanceKm.toFixed(1);
      const kmText = i18n ? i18n.t("kmUnit", kmVal) : `${kmVal} km`;
      const mins = Math.round((info.durationSec || 0) / 60);
      const timeText =
        mins >= 60
          ? i18n
            ? i18n.t("driveHoursMins", Math.floor(mins / 60), mins % 60)
            : `${Math.floor(mins / 60)}h ${mins % 60}m drive`
          : i18n
          ? i18n.t("driveMins", mins)
          : `${mins} min drive`;

      pill.innerHTML = `
        <span class="route-pill__dot"></span>
        <span>${escapeHtml(kmText)} &bull; ${escapeHtml(timeText)}</span>
      `;
      return;
    }

    const stopsText = i18n
      ? i18n.t("stopsCount", trip.stops.length)
      : `${trip.stops.length} stops`;
    const directText = i18n ? i18n.t("directPathSuffix") : "direct path";

    pill.innerHTML = `
      <span class="route-pill__dot"></span>
      <span>${escapeHtml(stopsText)} <span class="route-pill__muted">&bull; ${escapeHtml(
      directText
    )}</span></span>
    `;
  }

  function drawDirectPreviewLine(latLngs, color) {
    routeLayer.clearLayers();
    if (latLngs.length < 2) return;

    L.polyline(latLngs, {
      color: "#ffffff",
      weight: 6,
      opacity: 0.75,
      interactive: false
    }).addTo(routeLayer);

    L.polyline(latLngs, {
      color,
      weight: 3.5,
      opacity: 0.9,
      dashArray: "8 8",
      lineCap: "round",
      interactive: false
    }).addTo(routeLayer);
  }

  function drawRoadPolyline(latLngs, color) {
    routeLayer.clearLayers();
    if (latLngs.length < 2) return;

    // White halo casing so route pops on both streets & satellite tiles
    L.polyline(latLngs, {
      color: "#ffffff",
      weight: 7.5,
      opacity: 0.92,
      lineCap: "round",
      lineJoin: "round",
      interactive: false
    }).addTo(routeLayer);

    // Inner trip-colored road line
    L.polyline(latLngs, {
      color,
      weight: 4.5,
      opacity: 0.96,
      lineCap: "round",
      lineJoin: "round",
      interactive: false
    }).addTo(routeLayer);
  }

  function getCachedRoute(cacheKey) {
    if (memoryRouteCache.has(cacheKey)) {
      return memoryRouteCache.get(cacheKey);
    }
    try {
      const raw = sessionStorage.getItem(ROUTE_CACHE_PREFIX + cacheKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.latLngs) && parsed.latLngs.length > 1) {
          memoryRouteCache.set(cacheKey, parsed);
          return parsed;
        }
      }
    } catch (_) {
      // Ignore storage quota / privacy mode errors
    }
    return null;
  }

  function saveCachedRoute(cacheKey, routeData) {
    memoryRouteCache.set(cacheKey, routeData);
    try {
      sessionStorage.setItem(
        ROUTE_CACHE_PREFIX + cacheKey,
        JSON.stringify(routeData)
      );
    } catch (_) {
      // Ignore storage errors
    }
  }

  async function fetchOpenRouteService(stops, apiKey, profile) {
    const coordinates = stops.map((s) => [s.lng, s.lat]);
    const url = `https://api.openrouteservice.org/v2/directions/${encodeURIComponent(
      profile || "driving-car"
    )}/geojson`;

    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: apiKey.trim()
      },
      body: JSON.stringify({ coordinates })
    });

    if (!res.ok) {
      throw new Error(`OpenRouteService returned ${res.status}`);
    }

    const data = await res.json();
    const feature = data.features && data.features[0];
    if (!feature || !feature.geometry || !Array.isArray(feature.geometry.coordinates)) {
      throw new Error("Invalid OpenRouteService geometry");
    }

    const summary = (feature.properties && feature.properties.summary) || {};
    return {
      latLngs: feature.geometry.coordinates.map(([lng, lat]) => [lat, lng]),
      distanceKm: typeof summary.distance === "number" ? summary.distance / 1000 : null,
      durationSec: typeof summary.duration === "number" ? summary.duration : null,
      provider: "ors"
    };
  }

  async function fetchOsrmRoadRoute(stops) {
    const coordString = stops.map((s) => `${s.lng},${s.lat}`).join(";");
    const url = `https://router.project-osrm.org/route/v1/driving/${coordString}?overview=full&geometries=geojson`;

    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`OSRM returned ${res.status}`);
    }

    const data = await res.json();
    const route = data.routes && data.routes[0];
    if (!route || !route.geometry || !Array.isArray(route.geometry.coordinates)) {
      throw new Error("Invalid OSRM geometry");
    }

    return {
      latLngs: route.geometry.coordinates.map(([lng, lat]) => [lat, lng]),
      distanceKm: typeof route.distance === "number" ? route.distance / 1000 : null,
      durationSec: typeof route.duration === "number" ? route.duration : null,
      provider: "osrm"
    };
  }

  async function resolveRoadRoute(trip, sortedStops) {
    const cfg = getConfig();
    const profile = cfg.ROUTING_PROFILE || "driving-car";
    const coordSig = sortedStops
      .map((s) => `${s.lat.toFixed(4)},${s.lng.toFixed(4)}`)
      .join("|");
    const cacheKey = `${trip.id}_${profile}_${coordSig}`;

    const cached = getCachedRoute(cacheKey);
    if (cached) return cached;

    // 1. Prefer OpenRouteService if the user configured an API key in js/config.js
    if (hasValidKey(cfg.OPENROUTESERVICE_API_KEY)) {
      try {
        const orsRoute = await fetchOpenRouteService(
          sortedStops,
          cfg.OPENROUTESERVICE_API_KEY,
          profile
        );
        saveCachedRoute(cacheKey, orsRoute);
        return orsRoute;
      } catch (err) {
        console.warn("OpenRouteService fallback to OSRM:", err.message);
      }
    }

    // 2. Keyless real-road fallback via OSRM
    const osrmRoute = await fetchOsrmRoadRoute(sortedStops);
    saveCachedRoute(cacheKey, osrmRoute);
    return osrmRoute;
  }

  function getResponsiveFitOptions(animate) {
    const isMobile = window.innerWidth <= 860;
    let bottomPad = 48;

    if (isMobile) {
      const panel = document.getElementById("trip-panel");
      const sheetState = panel ? panel.dataset.sheetState : "half";
      const mapHeight = mapInstance ? mapInstance.getSize().y : window.innerHeight;

      if (sheetState === "collapsed") {
        bottomPad = 84;
      } else {
        // Leave room for the half-open bottom sheet so all pins stay visible
        bottomPad = Math.min(Math.round(mapHeight * 0.46), mapHeight - 130);
      }
    }

    return {
      paddingTopLeft: isMobile ? [28, 96] : [52, 102],
      paddingBottomRight: isMobile ? [28, Math.max(64, bottomPad)] : [52, 52],
      maxZoom: 15,
      animate: Boolean(animate),
      duration: animate ? 0.65 : 0
    };
  }

  function fitActiveTrip(options = {}) {
    if (!mapInstance || !activeRouteLatLngs.length) return;

    const bounds = L.latLngBounds(activeRouteLatLngs);
    if (!bounds.isValid()) return;

    const fitOpts = getResponsiveFitOptions(options.animate);
    if (options.animate) {
      mapInstance.flyToBounds(bounds, fitOpts);
    } else {
      mapInstance.fitBounds(bounds, fitOpts);
    }
  }

  async function renderTrip(trip, options = {}) {
    if (!mapInstance || !trip) return;

    const renderToken = ++activeRenderToken;
    activeTrip = trip;
    activeSelectedOrder = null;
    activeWeatherByOrder = new Map();

    const color = trip.color || "#e07a5f";
    const sortedStops = [...(trip.stops || [])].sort(
      (a, b) => (a.order || 0) - (b.order || 0)
    );

    markersLayer.clearLayers();
    if (poiLayer) poiLayer.clearLayers();
    if (wxOverlayLayer) wxOverlayLayer.clearLayers();
    routeLayer.clearLayers();
    markersByOrder.clear();
    activePois = [];

    if (sortedStops.length === 0) {
      activeRouteLatLngs = [];
      updateRouteStatusPill(null);
      return;
    }

    // 1. Place numbered custom markers for each stop (zIndexOffset keeps route stops above POI pins)
    const i18n = window.TripI18n;
    sortedStops.forEach((stop) => {
      const stopName = i18n ? i18n.field(stop, "name") : stop.name;
      const marker = L.marker([stop.lat, stop.lng], {
        icon: createNumberedIcon(stop.order, color, false),
        title: `${stop.order}. ${stopName}`,
        zIndexOffset: 400
      });

      marker.bindTooltip(
        `${escapeHtml(String(stop.order))}. ${escapeHtml(stopName)} (${escapeHtml(
          stop.time
        )})`,
        {
          direction: "top",
          className: "stop-tooltip"
        }
      );

      marker.bindPopup(buildPopupHtml(stop, sortedStops.length, trip), {
        closeButton: true,
        autoPanPaddingTopLeft: [24, 68],
        autoPanPaddingBottomRight: [24, 48]
      });

      marker.on("click", () => {
        setActiveMarker(stop.order);
        stopSelectCallbacks.forEach((cb) => cb(stop.order));
      });

      marker.addTo(markersLayer);
      markersByOrder.set(Number(stop.order), { marker, stop });
    });

    // 2. Draw instant stop-to-stop preview line & fit bounds right away
    const stopLatLngs = sortedStops.map((s) => [s.lat, s.lng]);
    activeRouteLatLngs = stopLatLngs;
    drawDirectPreviewLine(stopLatLngs, color);
    fitActiveTrip({ animate: Boolean(options.animate) });

    // 3. Upgrade to real road geometry if enabled (uses API key or OSRM fallback)
    const cfg = getConfig();
    if (cfg.USE_REAL_ROADS === false || sortedStops.length < 2) {
      updateRouteStatusPill(trip, null);
      return;
    }

    // Check if pre-saved roadGeometry already exists in trips.json
    if (Array.isArray(trip.roadGeometry) && trip.roadGeometry.length > 1) {
      activeRouteLatLngs = trip.roadGeometry;
      drawRoadPolyline(trip.roadGeometry, color);
      updateRouteStatusPill(trip, {
        distanceKm: trip.distanceKm,
        durationSec: trip.durationSec
      });
      routeReadyCallbacks.forEach((cb) => cb(trip, activeRouteLatLngs));
      return;
    }

    updateRouteStatusPill(trip, { loading: true });

    try {
      const roadData = await resolveRoadRoute(trip, sortedStops);
      if (renderToken !== activeRenderToken) return;

      activeRouteLatLngs = roadData.latLngs;
      drawRoadPolyline(roadData.latLngs, color);
      updateRouteStatusPill(trip, roadData);
      routeReadyCallbacks.forEach((cb) => cb(trip, activeRouteLatLngs));
    } catch (err) {
      if (renderToken !== activeRenderToken) return;
      // Keep clean dashed direct polyline if offline or router unreachable
      updateRouteStatusPill(trip, null);
      routeReadyCallbacks.forEach((cb) => cb(trip, activeRouteLatLngs));
    }
  }

  function setActiveMarker(order) {
    activeSelectedOrder = Number(order);
    const color = (activeTrip && activeTrip.color) || "#e07a5f";

    markersByOrder.forEach(({ marker, stop }, stopOrder) => {
      const isSelected = stopOrder === activeSelectedOrder;
      marker.setZIndexOffset(isSelected ? 1000 : 400);
      const el = marker.getElement();
      if (el) {
        const pin = el.querySelector(".stop-pin");
        if (pin) {
          pin.classList.toggle("is-active", isSelected);
        }
      } else {
        marker.setIcon(createNumberedIcon(stop.order, color, isSelected));
      }
    });
  }

  function getPreferredStopZoom() {
    if (!activeRouteLatLngs.length) return 14;
    const bounds = L.latLngBounds(activeRouteLatLngs);
    const span = Math.max(
      Math.abs(bounds.getNorth() - bounds.getSouth()),
      Math.abs(bounds.getEast() - bounds.getWest())
    );
    // City-scale walks (e.g., Jerusalem Old City) zoom closer than highway trips
    if (span < 0.08) return 16;
    if (span < 0.35) return 14;
    return 13;
  }

  function focusStop(order) {
    if (!mapInstance) return;
    const entry = markersByOrder.get(Number(order));
    if (!entry) return;

    const { marker, stop } = entry;
    setActiveMarker(order);

    const targetZoom = Math.max(mapInstance.getZoom(), getPreferredStopZoom());
    let targetLatLng = L.latLng(stop.lat, stop.lng);

    // Offset center on mobile when bottom sheet covers the lower portion of the screen
    if (window.innerWidth <= 860) {
      const panel = document.getElementById("trip-panel");
      const sheetState = panel ? panel.dataset.sheetState : "half";
      if (sheetState !== "collapsed") {
        const mapHeight = mapInstance.getSize().y || window.innerHeight;
        const offsetY = Math.round(mapHeight * 0.16);
        const point = mapInstance.project(targetLatLng, targetZoom);
        targetLatLng = mapInstance.unproject([point.x, point.y + offsetY], targetZoom);
      }
    }

    mapInstance.once("moveend", () => {
      marker.openPopup();
    });

    mapInstance.flyTo(targetLatLng, targetZoom, {
      duration: 0.55
    });
  }

  function onStopSelect(callback) {
    if (typeof callback === "function") {
      stopSelectCallbacks.push(callback);
    }
  }

  /**
   * Re-translates marker tooltips, popups, and route pill in place when toggling English <-> Hebrew.
   */
  function refreshLocalization() {
    if (!activeTrip) return;
    const i18n = window.TripI18n;
    const totalStops = markersByOrder.size;

    markersByOrder.forEach(({ marker, stop }) => {
      const stopName = i18n ? i18n.field(stop, "name") : stop.name;
      marker.setTooltipContent(
        `${escapeHtml(String(stop.order))}. ${escapeHtml(stopName)} (${escapeHtml(
          stop.time
        )})`
      );
      marker.setPopupContent(buildPopupHtml(stop, totalStops, activeTrip));
    });

    updateRouteStatusPill(activeTrip, lastRouteInfo);
    if (activePois.length > 0) {
      drawFilteredPois();
    }
    drawWeatherCallouts();
  }

  function drawWeatherCallouts() {
    if (!wxOverlayLayer) return;
    wxOverlayLayer.clearLayers();

    if (!wxOverlayVisible || !activeTrip || activeWeatherByOrder.size === 0) return;
    const i18n = window.TripI18n;

    markersByOrder.forEach(({ marker, stop }, stopOrder) => {
      const wxRaw = activeWeatherByOrder.get(Number(stopOrder));
      if (!wxRaw) return;
      const snap =
        window.TripExtras && typeof window.TripExtras.getStopDayView === "function"
          ? window.TripExtras.getStopDayView(wxRaw, activeWeatherDayIdx)
          : null;
      if (!snap) return;

      const extraTag =
        typeof snap.rainProb === "number" && snap.rainProb >= 30
          ? `💧${snap.rainProb}%`
          : typeof snap.uvMax === "number" && snap.uvMax >= 6
          ? `${i18n ? i18n.t("wxUv", snap.uvMax) : `UV ${snap.uvMax}`}`
          : typeof snap.windKmh === "number"
          ? `💨${snap.windKmh}`
          : "";

      const calloutMarker = L.marker([stop.lat, stop.lng], {
        icon: L.divIcon({
          className: "wx-callout-wrapper",
          html: `
            <div class="wx-callout" title="${escapeHtml(snap.label)}">
              <span>${escapeHtml(snap.badgeText)}</span>
              ${
                extraTag
                  ? `<span class="wx-callout__sub">${escapeHtml(extraTag)}</span>`
                  : ""
              }
            </div>
          `,
          iconSize: [0, 0],
          iconAnchor: [-19, 32]
        }),
        zIndexOffset: 360
      });

      calloutMarker.on("click", () => {
        setActiveMarker(stop.order);
        marker.openPopup();
        stopSelectCallbacks.forEach((cb) => cb(stop.order));
      });

      calloutMarker.addTo(wxOverlayLayer);
    });
  }

  function setStopWeather(weatherMap, dayIdx) {
    activeWeatherByOrder = weatherMap instanceof Map ? weatherMap : new Map();
    if (typeof dayIdx === "number") {
      activeWeatherDayIdx = dayIdx;
    }
    if (!activeTrip) return;
    const totalStops = markersByOrder.size;
    markersByOrder.forEach(({ marker, stop }) => {
      marker.setPopupContent(buildPopupHtml(stop, totalStops, activeTrip));
    });
    drawWeatherCallouts();
  }

  function setWeatherDayIndex(dayIdx) {
    activeWeatherDayIdx = Number(dayIdx) || 0;
    if (!activeTrip) return;
    const totalStops = markersByOrder.size;
    markersByOrder.forEach(({ marker, stop }) => {
      marker.setPopupContent(buildPopupHtml(stop, totalStops, activeTrip));
    });
    drawWeatherCallouts();
  }

  function setWeatherOverlayVisible(visible) {
    wxOverlayVisible = Boolean(visible);
    drawWeatherCallouts();
  }

  function onRouteReady(callback) {
    if (typeof callback === "function") {
      routeReadyCallbacks.push(callback);
    }
  }

  function haversineKm(lat1, lng1, lat2, lng2) {
    const toRad = (deg) => (deg * Math.PI) / 180;
    const R = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(a));
  }

  /**
   * Requests browser geolocation via watchPosition so transient macOS CoreLocation
   * warm-up errors (kCLErrorLocationUnknown / code 2) don't immediately abort before Wi-Fi scan finishes.
   */
  function requestBrowserPosition(options) {
    return new Promise((resolve, reject) => {
      let settled = false;
      let watchId = null;
      let graceTimer = null;

      const finish = (fn, payload) => {
        if (settled) return;
        settled = true;
        if (graceTimer) clearTimeout(graceTimer);
        if (watchId !== null) {
          try {
            navigator.geolocation.clearWatch(watchId);
          } catch (_) {
            // Ignore
          }
        }
        fn(payload);
      };

      watchId = navigator.geolocation.watchPosition(
        (pos) => {
          finish(resolve, pos);
        },
        (err) => {
          // Permission denied (code 1) will not recover on retry — fail immediately
          if (err && err.code === 1) {
            finish(reject, err);
            return;
          }
          // For transient POSITION_UNAVAILABLE (code 2) during CoreLocation Wi-Fi warm-up,
          // wait briefly (2.5s) in case a valid fix arrives right after
          if (!graceTimer) {
            graceTimer = setTimeout(() => {
              finish(reject, err);
            }, 2500);
          }
        },
        options
      );
    });
  }

  /**
   * Fallback city-level IP location (used ONLY when user granted permission, i.e., code !== 1,
   * but desktop/Mac hardware lacks GPS chip or Wi-Fi triangulation).
   */
  async function fetchApproximateIpLocation() {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try {
      const res = await fetch("https://get.geojs.io/v1/ip/geo.json", {
        signal: controller.signal
      });
      if (!res.ok) throw new Error(`GeoJS status ${res.status}`);
      const data = await res.json();
      const latitude = Number(data.latitude);
      const longitude = Number(data.longitude);
      if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
        throw new Error("Invalid GeoJS coordinates");
      }
      return {
        coords: {
          latitude,
          longitude,
          accuracy: 3500
        },
        approximate: true
      };
    } finally {
      clearTimeout(timer);
    }
  }

  function renderUserLocationOnMap(latitude, longitude, accuracy, isApproximate) {
    gpsLayer.clearLayers();

    const radius = accuracy && accuracy < 25000 ? accuracy : isApproximate ? 3500 : 0;
    if (radius > 0) {
      L.circle([latitude, longitude], {
        radius,
        color: "#2563eb",
        weight: 1,
        fillColor: "#3b82f6",
        fillOpacity: isApproximate ? 0.1 : 0.15,
        interactive: false
      }).addTo(gpsLayer);
    }

    const i18n = window.TripI18n;
    const labelKey = isApproximate ? "youAreHereApprox" : "youAreHere";
    const label = i18n
      ? i18n.t(labelKey)
      : isApproximate
      ? "Approximate network location"
      : "Your current GPS location";

    const userMarker = L.marker([latitude, longitude], {
      icon: L.divIcon({
        className: "gps-dot-wrapper",
        html: '<span class="gps-dot"><span class="gps-dot__pulse"></span></span>',
        iconSize: [22, 22],
        iconAnchor: [11, 11]
      }),
      zIndexOffset: 1500
    })
      .bindTooltip(escapeHtml(label), {
        direction: "top",
        className: "stop-tooltip"
      })
      .addTo(gpsLayer);

    const targetZoom = isApproximate
      ? Math.max(mapInstance.getZoom(), 11)
      : Math.max(mapInstance.getZoom(), 13);

    mapInstance.flyTo([latitude, longitude], targetZoom, {
      duration: 0.7
    });
    userMarker.openTooltip();

    let distToFirstKm = null;
    if (activeTrip && Array.isArray(activeTrip.stops) && activeTrip.stops.length > 0) {
      const sorted = [...activeTrip.stops].sort(
        (a, b) => (a.order || 0) - (b.order || 0)
      );
      distToFirstKm = haversineKm(latitude, longitude, sorted[0].lat, sorted[0].lng);
    }

    return {
      lat: latitude,
      lng: longitude,
      distToFirstKm,
      approximate: Boolean(isApproximate)
    };
  }

  /**
   * Locates traveler via multi-stage GPS -> OS Wi-Fi -> Network fallback:
   * - Mobile/touch devices try high-accuracy GPS first, then fall back to standard network positioning.
   * - Desktop/macOS devices (which lack GPS chips and often fail when enableHighAccuracy is true)
   *   try enableHighAccuracy: false first, then retry, and if OS hardware positioning is unavailable
   *   (code 2/3 after permission is allowed), fall back to approximate GeoJS network location.
   */
  async function locateUserGps() {
    if (!mapInstance || !navigator.geolocation) {
      const err = new Error("Geolocation unavailable");
      err.code = 2;
      throw err;
    }

    const isTouchDevice = Number(navigator.maxTouchPoints) > 0;
    const primaryOpts = isTouchDevice
      ? { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 }
      : { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 };
    const secondaryOpts = isTouchDevice
      ? { enableHighAccuracy: false, timeout: 12000, maximumAge: 300000 }
      : { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 };

    let lastErr = null;

    try {
      const pos = await requestBrowserPosition(primaryOpts);
      return renderUserLocationOnMap(
        pos.coords.latitude,
        pos.coords.longitude,
        pos.coords.accuracy,
        false
      );
    } catch (err1) {
      lastErr = err1;
      // Do not bypass if user/OS explicitly denied permission (code 1)
      if (err1 && err1.code === 1) {
        throw err1;
      }
    }

    try {
      const pos2 = await requestBrowserPosition(secondaryOpts);
      return renderUserLocationOnMap(
        pos2.coords.latitude,
        pos2.coords.longitude,
        pos2.coords.accuracy,
        false
      );
    } catch (err2) {
      lastErr = err2;
      if (err2 && err2.code === 1) {
        throw err2;
      }
    }

    // Permission was granted (code 2 POSITION_UNAVAILABLE or code 3 TIMEOUT),
    // e.g. desktop Mac without GPS chip / Wi-Fi off -> provide approximate network location
    try {
      const approx = await fetchApproximateIpLocation();
      return renderUserLocationOnMap(
        approx.coords.latitude,
        approx.coords.longitude,
        approx.coords.accuracy,
        true
      );
    } catch (_) {
      throw lastErr || new Error("Position unavailable");
    }
  }

  /**
   * Enables single-click map coordinate picking for the Visual Trip Builder
   */
  function startCoordinatePick(onPicked) {
    if (!mapInstance) return;
    cancelCoordinatePick();

    const container = mapInstance.getContainer();
    container.classList.add("is-picking-coords");

    pickerHandler = (e) => {
      const lat = Number(e.latlng.lat.toFixed(5));
      const lng = Number(e.latlng.lng.toFixed(5));
      cancelCoordinatePick();
      if (typeof onPicked === "function") {
        onPicked({ lat, lng });
      }
    };

    mapInstance.once("click", pickerHandler);
  }

  function cancelCoordinatePick() {
    if (!mapInstance) return;
    mapInstance.getContainer().classList.remove("is-picking-coords");
    if (pickerHandler) {
      mapInstance.off("click", pickerHandler);
      pickerHandler = null;
    }
  }

  function createPoiIcon(catMeta) {
    return L.divIcon({
      className: "poi-pin-wrapper",
      html: `
        <div class="poi-pin" style="--poi-color: ${escapeHtml(catMeta.color)}">
          ${catMeta.iconSvg}
        </div>
      `,
      iconSize: [26, 26],
      iconAnchor: [13, 13],
      popupAnchor: [0, -14],
      tooltipAnchor: [0, -14]
    });
  }

  function buildPoiPopupHtml(poi, catMeta) {
    const i18n = window.TripI18n;
    const isRtl = i18n ? i18n.isRtl() : false;
    const overpass = window.TripOverpass;
    const catLabel = i18n ? i18n.t(catMeta.i18nKey) : poi.category;
    const title = overpass ? overpass.getPoiDisplayName(poi) : poi.name || catLabel;
    const distLabel = i18n
      ? i18n.t("poiDistFromStop", poi.distMeters, poi.nearestStopOrder)
      : `${poi.distMeters} m from Stop ${poi.nearestStopOrder}`;
    const nav = buildNavigationUrls(poi.lat, poi.lng);
    const wazeLabel = i18n ? i18n.t("waze") : "Waze";
    const gmapsLabel = i18n ? i18n.t("googleMaps") : "Google Maps";
    const sourceLabel = i18n ? i18n.t("poiSourceOsm") : "OpenStreetMap • Overpass API";

    const tagsHtmlParts = [];
    if (poi.fee === "no") {
      tagsHtmlParts.push(
        `<span class="poi-tag poi-tag--good">${escapeHtml(
          i18n ? i18n.t("poiFree") : "Free"
        )}</span>`
      );
    } else if (poi.fee === "yes") {
      tagsHtmlParts.push(
        `<span class="poi-tag">${escapeHtml(i18n ? i18n.t("poiPaid") : "Paid")}</span>`
      );
    }
    if (poi.wheelchair === "yes") {
      tagsHtmlParts.push(
        `<span class="poi-tag poi-tag--good">${escapeHtml(
          i18n ? i18n.t("poiAccessible") : "Wheelchair accessible"
        )}</span>`
      );
    }
    if (poi.openingHours) {
      tagsHtmlParts.push(
        `<span class="poi-tag" dir="ltr">${escapeHtml(poi.openingHours)}</span>`
      );
    }

    const tagsRow =
      tagsHtmlParts.length > 0
        ? `<div class="poi-popup__tags">${tagsHtmlParts.join("")}</div>`
        : "";

    return `
      <div class="stop-popup poi-popup" dir="${isRtl ? "rtl" : "ltr"}" style="--pin-color: ${escapeHtml(
      catMeta.color
    )}">
        <div class="stop-popup__header">
          <span class="stop-popup__step">${escapeHtml(catLabel)}</span>
          <span class="stop-popup__time">${escapeHtml(distLabel)}</span>
        </div>
        <h3 class="stop-popup__title">${escapeHtml(title)}</h3>
        ${tagsRow}
        <div class="popup-nav">
          <a
            class="nav-chip nav-chip--waze"
            href="${escapeHtml(nav.waze)}"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>${escapeHtml(wazeLabel)}</span>
          </a>
          <a
            class="nav-chip nav-chip--gmaps"
            href="${escapeHtml(nav.gmaps)}"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>${escapeHtml(gmapsLabel)}</span>
          </a>
        </div>
        <div class="poi-popup__source">${escapeHtml(sourceLabel)}</div>
      </div>
    `;
  }

  function drawFilteredPois() {
    if (!poiLayer || !window.TripOverpass) return;
    poiLayer.clearLayers();

    if (!activePois.length || activePoiCategories.size === 0) return;
    const i18n = window.TripI18n;

    activePois.forEach((poi) => {
      if (!activePoiCategories.has(poi.category)) return;
      const catMeta = window.TripOverpass.getCategoryMeta(poi.category);
      if (!catMeta) return;

      const title = window.TripOverpass.getPoiDisplayName(poi);
      const distText = i18n
        ? i18n.t("poiDistFromStop", poi.distMeters, poi.nearestStopOrder)
        : `${poi.distMeters} m from Stop ${poi.nearestStopOrder}`;

      const marker = L.marker([poi.lat, poi.lng], {
        icon: createPoiIcon(catMeta),
        zIndexOffset: -120
      });

      marker.bindTooltip(`${escapeHtml(title)} (${escapeHtml(distText)})`, {
        direction: "top",
        className: "stop-tooltip"
      });

      marker.bindPopup(buildPoiPopupHtml(poi, catMeta), {
        closeButton: true,
        autoPanPaddingTopLeft: [24, 96],
        autoPanPaddingBottomRight: [24, 48]
      });

      marker.addTo(poiLayer);
    });
  }

  function setPois(pois, activeCategorySet) {
    activePois = Array.isArray(pois) ? pois : [];
    if (activeCategorySet instanceof Set) {
      activePoiCategories = new Set(activeCategorySet);
    }
    drawFilteredPois();
  }

  function setPoiCategoryFilter(activeCategorySet) {
    activePoiCategories =
      activeCategorySet instanceof Set ? new Set(activeCategorySet) : new Set();
    drawFilteredPois();
  }

  function resetOverview() {
    if (!mapInstance) return;
    mapInstance.closePopup();
    mapInstance.flyTo(ISRAEL_CENTER, ISRAEL_DEFAULT_ZOOM, {
      duration: 0.75
    });
  }

  function getMap() {
    return mapInstance;
  }

  function getActiveRoadLatLngs() {
    return activeRouteLatLngs;
  }

  window.TripMapView = {
    initMap,
    renderTrip,
    fitActiveTrip,
    focusStop,
    onStopSelect,
    onRouteReady,
    setStopWeather,
    setWeatherDayIndex,
    setWeatherOverlayVisible,
    locateUserGps,
    startCoordinatePick,
    cancelCoordinatePick,
    setPois,
    setPoiCategoryFilter,
    buildNavigationUrls,
    refreshLocalization,
    getActiveRoadLatLngs,
    resetOverview,
    getMap
  };
})();
