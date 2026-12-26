/**
 * config.js — Map & Routing API Key Configuration
 *
 * Out of the box, Israel TripMap works immediately with zero keys using free
 * public providers (CartoDB Voyager, OpenStreetMap, Esri Satellite & OSRM roads).
 *
 * Paste your own free API keys below whenever you want dedicated rate limits
 * or premium tile styles:
 *
 * 1. OPENROUTESERVICE_API_KEY (Recommended for production road routing)
 *    - Free signup (no credit card): https://openrouteservice.org/dev/#/signup
 *    - Free quota: 2,000 directions requests/day
 *
 * 2. MAPTILER_API_KEY (Optional — unlocks MapTiler Streets & Outdoor Hiking Topo)
 *    - Free signup: https://cloud.maptiler.com/account/keys/
 *
 * 3. GOOGLE_MAPS_API_KEY (Optional — unlocks Google Maps Road & Hybrid layers)
 *    - Console: https://console.cloud.google.com/apis/credentials
 */
window.TripConfig = {
  OPENROUTESERVICE_API_KEY: "",
  MAPTILER_API_KEY: "",
  GOOGLE_MAPS_API_KEY: "",

  // OpenRouteService routing profile: "driving-car" | "foot-hiking" | "cycling-regular"
  ROUTING_PROFILE: "driving-car",

  // Set to true for real highway/street routes, or false for straight stop-to-stop lines
  USE_REAL_ROADS: true
};
