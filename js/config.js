/**
 * config.js — Site, Contact & Optional Map API Key Configuration
 *
 * By default, Israel TripMap uses 100% FREE, NO-KEY map & routing services:
 * - Esri ArcGIS Public Basemaps (Clean Topo & Streets, Detailed Roads, Minimal Light, Satellite + Labels)
 * - OpenFreeMap Vector Tiles (https://openfreemap.org — active automatically on GitHub Pages / localhost)
 * - OSRM Public Driving Router (real highway/street routing with zero API key)
 */
window.TripConfig = {
  // Tour guide WhatsApp phone in international format (digits only, no "+" or dashes).
  // Example for an Israeli mobile number 050-123-4567: "972501234567"
  WHATSAPP_PHONE: "",

  // Optional personal API keys (leave empty to use the built-in free keyless layers)
  OPENROUTESERVICE_API_KEY: "",
  CARTO_API_KEY: "",
  MAPTILER_API_KEY: "",
  GOOGLE_MAPS_API_KEY: "",

  // Cloudflare Worker proxy URL for live Google Gemini AI Tour Guide chat
  // (keeps GEMINI_API_KEY encrypted as a Cloudflare Secret — never exposed on GitHub Pages)
  AI_WORKER_URL: "https://tripmap-ai-guide.venshropmetra.workers.dev",

  // Optional custom Overpass API endpoint (defaults to overpass-api.de + public mirror failover)
  OVERPASS_API_URL: "",

  // Optional custom RainViewer Weather Maps JSON endpoint
  RAINVIEWER_API_URL: "",

  // OpenRouteService routing profile: "driving-car" | "foot-hiking" | "cycling-regular"
  ROUTING_PROFILE: "driving-car",

  // Set to true for real highway/street routes, or false for straight stop-to-stop lines
  USE_REAL_ROADS: true
};
