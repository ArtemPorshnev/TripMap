/**
 * map.js — Phase 2 Interactive Map, Numbered Markers, Road Routes & API Key Support
 */
(function () {
  const ISRAEL_CENTER = [31.65, 35.05];
  const ISRAEL_DEFAULT_ZOOM = 8;
  const ROUTE_CACHE_PREFIX = "tripmap_road_v1_";

  let mapInstance = null;
  let markersLayer = null;
  let routeLayer = null;
  let activeTrip = null;
  let activeRouteLatLngs = [];
  let activeRenderToken = 0;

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

    // Base free layers (no API key needed)
    const voyagerLayer = L.tileLayer(
      "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
      {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
        subdomains: "abcd",
        maxZoom: 20
      }
    );

    const osmStandardLayer = L.tileLayer(
      "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
      {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19
      }
    );

    const esriSatelliteLayer = L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      {
        attribution: "Tiles &copy; Esri",
        maxZoom: 18
      }
    );

    const baseLayers = {
      "Clean Voyager": voyagerLayer,
      "OpenStreetMap": osmStandardLayer,
      "Satellite": esriSatelliteLayer
    };

    let defaultLayer = voyagerLayer;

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

    // Layer groups for active trip route & stop pins
    routeLayer = L.layerGroup().addTo(mapInstance);
    markersLayer = L.layerGroup().addTo(mapInstance);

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

  function createNumberedIcon(order, color) {
    return L.divIcon({
      className: "stop-pin-wrapper",
      html: `
        <div class="stop-pin" style="--pin-color: ${escapeHtml(color)}">
          <span class="stop-pin__num">${escapeHtml(String(order))}</span>
        </div>
      `,
      iconSize: [34, 34],
      iconAnchor: [17, 34],
      popupAnchor: [0, -34],
      tooltipAnchor: [0, -28]
    });
  }

  function buildPopupHtml(stop, totalStops, color) {
    return `
      <div class="stop-popup" style="--pin-color: ${escapeHtml(color)}">
        <div class="stop-popup__header">
          <span class="stop-popup__step">Stop ${escapeHtml(String(stop.order))} of ${totalStops}</span>
          <span class="stop-popup__time">${escapeHtml(stop.time)}</span>
        </div>
        <h3 class="stop-popup__title">${escapeHtml(stop.name)}</h3>
        <p class="stop-popup__desc">${escapeHtml(stop.description)}</p>
        <div class="stop-popup__meta">Stay duration: ${escapeHtml(stop.duration)}</div>
      </div>
    `;
  }

  function updateRouteStatusPill(trip, info) {
    const pill = document.getElementById("route-status");
    if (!pill) return;

    if (!trip) {
      pill.hidden = true;
      return;
    }

    const color = trip.color || "#e07a5f";
    pill.style.setProperty("--route-color", color);
    pill.hidden = false;

    if (info && info.loading) {
      pill.innerHTML = `
        <span class="route-pill__dot"></span>
        <span>Tracing road route...</span>
      `;
      return;
    }

    if (info && typeof info.distanceKm === "number") {
      const kmText =
        info.distanceKm >= 10
          ? `${Math.round(info.distanceKm)} km`
          : `${info.distanceKm.toFixed(1)} km`;
      const mins = Math.round((info.durationSec || 0) / 60);
      const timeText =
        mins >= 60
          ? `${Math.floor(mins / 60)}h ${mins % 60}m drive`
          : `${mins} min drive`;

      pill.innerHTML = `
        <span class="route-pill__dot"></span>
        <span>${escapeHtml(kmText)} &bull; ${escapeHtml(timeText)}</span>
      `;
      return;
    }

    pill.innerHTML = `
      <span class="route-pill__dot"></span>
      <span>${trip.stops.length} stops <span class="route-pill__muted">&bull; direct path</span></span>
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
      paddingTopLeft: isMobile ? [28, 62] : [52, 64],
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

    const color = trip.color || "#e07a5f";
    const sortedStops = [...(trip.stops || [])].sort(
      (a, b) => (a.order || 0) - (b.order || 0)
    );

    markersLayer.clearLayers();
    routeLayer.clearLayers();

    if (sortedStops.length === 0) {
      activeRouteLatLngs = [];
      updateRouteStatusPill(null);
      return;
    }

    // 1. Place numbered custom markers for each stop
    sortedStops.forEach((stop) => {
      const marker = L.marker([stop.lat, stop.lng], {
        icon: createNumberedIcon(stop.order, color),
        title: `${stop.order}. ${stop.name}`
      });

      marker.bindTooltip(
        `${escapeHtml(String(stop.order))}. ${escapeHtml(stop.name)} (${escapeHtml(
          stop.time
        )})`,
        {
          direction: "top",
          className: "stop-tooltip"
        }
      );

      marker.bindPopup(buildPopupHtml(stop, sortedStops.length, color), {
        closeButton: true
      });

      marker.addTo(markersLayer);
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
      return;
    }

    updateRouteStatusPill(trip, { loading: true });

    try {
      const roadData = await resolveRoadRoute(trip, sortedStops);
      if (renderToken !== activeRenderToken) return;

      activeRouteLatLngs = roadData.latLngs;
      drawRoadPolyline(roadData.latLngs, color);
      updateRouteStatusPill(trip, roadData);
    } catch (err) {
      if (renderToken !== activeRenderToken) return;
      // Keep clean dashed direct polyline if offline or router unreachable
      updateRouteStatusPill(trip, null);
    }
  }

  function resetOverview() {
    if (!mapInstance) return;
    mapInstance.flyTo(ISRAEL_CENTER, ISRAEL_DEFAULT_ZOOM, {
      duration: 0.75
    });
  }

  function getMap() {
    return mapInstance;
  }

  window.TripMapView = {
    initMap,
    renderTrip,
    fitActiveTrip,
    resetOverview,
    getMap
  };
})();
