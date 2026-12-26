/**
 * map.js — Phase 1 Leaflet Map Foundation
 * Initializes the responsive Leaflet map centered on Israel with free tiles.
 * Ready for Phase 2 numbered stop markers, route polylines, and bounds fitting.
 */
(function () {
  const ISRAEL_CENTER = [31.65, 35.05];
  const ISRAEL_DEFAULT_ZOOM = 8;

  let mapInstance = null;

  function initMap() {
    if (mapInstance) return mapInstance;

    mapInstance = L.map("map", {
      center: ISRAEL_CENTER,
      zoom: ISRAEL_DEFAULT_ZOOM,
      zoomControl: false,
      minZoom: 6,
      maxZoom: 18
    });

    // Place zoom controls in bottom-right (moves to top-right on mobile via CSS)
    L.control.zoom({ position: "bottomright" }).addTo(mapInstance);

    // Clean, free basemap layers (no API key required)
    const voyagerLayer = L.tileLayer(
      "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
      {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
        subdomains: "abcd",
        maxZoom: 20
      }
    ).addTo(mapInstance);

    const osmStandardLayer = L.tileLayer(
      "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
      {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19
      }
    );

    L.control
      .layers(
        {
          "Clean Voyager": voyagerLayer,
          "OpenStreetMap": osmStandardLayer
        },
        null,
        { position: "bottomleft" }
      )
      .addTo(mapInstance);

    // Wire up "Israel Overview" reset button
    const resetBtn = document.getElementById("reset-map-btn");
    if (resetBtn) {
      resetBtn.addEventListener("click", resetOverview);
    }

    // Keep map dimensions crisp across resize / orientation changes
    window.addEventListener("resize", () => {
      if (mapInstance) {
        mapInstance.invalidateSize();
      }
    });

    return mapInstance;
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
    resetOverview,
    getMap
  };
})();
