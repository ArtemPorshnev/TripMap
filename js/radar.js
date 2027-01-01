/**
 * radar.js — RainViewer Weather Maps API v2 Live Precipitation Radar Overlay
 * Supports on-map toggle filtering, past 2-hour smooth frame animation, time scrubber,
 * and automatic zoom-7 native tile upscaling (zero 404s at street-level zooms).
 */
(function () {
  const DEFAULT_API_URL = "https://api.rainviewer.com/public/weather-maps.json";
  const METADATA_TTL_MS = 8 * 60 * 1000; // Refresh radar frames every 8 minutes
  const RADAR_OPACITY = 0.65;
  const STORAGE_KEY = "tripmap_radar_enabled_v1";

  let mapInstance = null;
  let showToastFn = null;

  let enabled = false;
  let isPlaying = false;
  let playTimer = null;

  let cachedMeta = null;
  let cachedMetaTs = 0;

  let frames = []; // [{ time, path }]
  let hostUrl = "https://tilecache.rainviewer.com";
  let currentFrameIdx = 0;
  const frameLayers = new Map(); // path -> L.TileLayer

  let els = {
    toggleBtn: null,
    player: null,
    mapStage: null
  };

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str ?? "";
    return div.innerHTML;
  }

  function formatFrameTime(unixSeconds) {
    if (!unixSeconds) return "--:--";
    try {
      const d = new Date(unixSeconds * 1000);
      return d.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false
      });
    } catch (_) {
      return "--:--";
    }
  }

  async function fetchRadarMetadata() {
    const now = Date.now();
    if (cachedMeta && now - cachedMetaTs < METADATA_TTL_MS) {
      return cachedMeta;
    }

    const cfg = window.TripConfig || {};
    const endpoint = cfg.RAINVIEWER_API_URL || DEFAULT_API_URL;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);

    try {
      const res = await fetch(endpoint, { signal: controller.signal });
      if (!res.ok) throw new Error(`RainViewer HTTP ${res.status}`);
      const data = await res.json();
      if (
        !data ||
        !data.radar ||
        !Array.isArray(data.radar.past) ||
        data.radar.past.length === 0
      ) {
        throw new Error("Empty RainViewer frames");
      }

      cachedMeta = data;
      cachedMetaTs = now;
      return data;
    } finally {
      clearTimeout(timer);
    }
  }

  function ensureFrameLayer(frame) {
    if (!mapInstance || !frame || !frame.path) return null;
    if (frameLayers.has(frame.path)) {
      return frameLayers.get(frame.path);
    }

    // RainViewer v2 public spec: Universal Blue color scheme = 2, smooth+snow = 1_1, maxNativeZoom = 7
    const tileUrl = `${hostUrl}${frame.path}/256/{z}/{x}/{y}/2/1_1.png`;
    const layer = L.tileLayer(tileUrl, {
      tileSize: 256,
      opacity: 0,
      maxNativeZoom: 7,
      maxZoom: 19,
      pane: "radarPane",
      attribution:
        'Radar &copy; <a href="https://www.rainviewer.com" target="_blank" rel="noopener">RainViewer</a>'
    });

    layer.addTo(mapInstance);
    frameLayers.set(frame.path, layer);
    return layer;
  }

  function clearAllRadarLayers() {
    stopAnimation();
    if (mapInstance) {
      frameLayers.forEach((layer) => {
        if (mapInstance.hasLayer(layer)) {
          mapInstance.removeLayer(layer);
        }
      });
    }
    frameLayers.clear();
  }

  function showFrame(index) {
    if (!enabled || !frames.length || !mapInstance) return;
    const clamped = Math.max(0, Math.min(index, frames.length - 1));
    currentFrameIdx = clamped;
    const targetFrame = frames[clamped];

    ensureFrameLayer(targetFrame);

    // Pre-warm immediate next frame in background for zero-flicker playback
    if (frames.length > 1) {
      const nextFrame = frames[(clamped + 1) % frames.length];
      ensureFrameLayer(nextFrame);
    }

    frameLayers.forEach((layer, path) => {
      layer.setOpacity(path === targetFrame.path ? RADAR_OPACITY : 0);
    });

    updatePlayerControls();
  }

  function stepAnimation() {
    if (!enabled || !isPlaying || frames.length <= 1) return;
    const nextIdx = (currentFrameIdx + 1) % frames.length;
    showFrame(nextIdx);

    const isLatestFrame = nextIdx === frames.length - 1;
    const delayMs = isLatestFrame ? 1400 : 550;
    playTimer = setTimeout(stepAnimation, delayMs);
  }

  function startAnimation() {
    if (!enabled || frames.length <= 1) return;
    stopAnimation();
    isPlaying = true;
    updatePlayerControls();
    playTimer = setTimeout(stepAnimation, 550);
  }

  function stopAnimation() {
    isPlaying = false;
    if (playTimer) {
      clearTimeout(playTimer);
      playTimer = null;
    }
    updatePlayerControls();
  }

  function togglePlayPause() {
    if (isPlaying) {
      stopAnimation();
    } else {
      startAnimation();
    }
  }

  function updateToggleButtonState() {
    const i18n = window.TripI18n;
    if (els.toggleBtn) {
      els.toggleBtn.classList.toggle("is-active", enabled);
      els.toggleBtn.setAttribute("aria-pressed", String(enabled));
      if (i18n) {
        els.toggleBtn.title = i18n.t("radarBtnTitle");
      }
    }
    if (els.mapStage) {
      els.mapStage.classList.toggle("has-radar", enabled);
    }
  }

  function renderPlayerShell() {
    if (!els.player) return;
    if (!enabled) {
      els.player.hidden = true;
      els.player.innerHTML = "";
      return;
    }

    const i18n = window.TripI18n;
    const playTitle = i18n
      ? i18n.t(isPlaying ? "radarPause" : "radarPlay")
      : "Play / Pause";
    const hideTitle = i18n ? i18n.t("radarHideTitle") : "Hide radar";
    const rainLabel = i18n ? i18n.t("radarLegendRain") : "Rain";
    const snowLabel = i18n ? i18n.t("radarLegendSnow") : "Snow";

    if (!frames.length) {
      const loadingText = i18n ? i18n.t("radarLoading") : "Loading live rain radar...";
      els.player.hidden = false;
      els.player.innerHTML = `
        <span class="radar-player__loading">${escapeHtml(loadingText)}</span>
        <button type="button" class="radar-player__close" data-radar-close title="${escapeHtml(
          hideTitle
        )}" aria-label="${escapeHtml(hideTitle)}">&times;</button>
      `;
      const closeBtn = els.player.querySelector("[data-radar-close]");
      if (closeBtn) closeBtn.addEventListener("click", () => setEnabled(false));
      return;
    }

    const maxIdx = Math.max(0, frames.length - 1);

    els.player.hidden = false;
    els.player.innerHTML = `
      <button
        type="button"
        class="radar-player__play"
        data-radar-play
        title="${escapeHtml(playTitle)}"
        aria-label="${escapeHtml(playTitle)}"
      ></button>

      <input
        type="range"
        class="radar-player__slider"
        data-radar-slider
        min="0"
        max="${maxIdx}"
        step="1"
        value="${currentFrameIdx}"
        dir="ltr"
        aria-label="Radar timeline"
      />

      <div class="radar-player__time-wrap">
        <span class="radar-player__time" data-radar-time>--:--</span>
        <span class="radar-player__live" data-radar-live hidden>LIVE</span>
      </div>

      <div class="radar-player__legend" title="${escapeHtml(rainLabel)} / ${escapeHtml(
      snowLabel
    )}">
        <span class="radar-player__grad" aria-hidden="true"></span>
        <span class="radar-player__legend-text">${escapeHtml(rainLabel)}</span>
      </div>

      <button
        type="button"
        class="radar-player__close"
        data-radar-close
        title="${escapeHtml(hideTitle)}"
        aria-label="${escapeHtml(hideTitle)}"
      >&times;</button>
    `;

    const playBtn = els.player.querySelector("[data-radar-play]");
    if (playBtn) {
      playBtn.addEventListener("click", togglePlayPause);
    }

    const slider = els.player.querySelector("[data-radar-slider]");
    if (slider) {
      slider.addEventListener("input", () => {
        stopAnimation();
        showFrame(Number(slider.value) || 0);
      });
    }

    const closeBtn = els.player.querySelector("[data-radar-close]");
    if (closeBtn) {
      closeBtn.addEventListener("click", () => setEnabled(false));
    }

    updatePlayerControls();
  }

  function updatePlayerControls() {
    if (!els.player || !enabled || !frames.length) return;
    const i18n = window.TripI18n;

    const playBtn = els.player.querySelector("[data-radar-play]");
    if (playBtn) {
      const title = i18n
        ? i18n.t(isPlaying ? "radarPause" : "radarPlay")
        : "Play / Pause";
      playBtn.title = title;
      playBtn.setAttribute("aria-label", title);
      playBtn.innerHTML = isPlaying
        ? '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>'
        : '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>';
    }

    const slider = els.player.querySelector("[data-radar-slider]");
    if (slider && Number(slider.value) !== currentFrameIdx) {
      slider.value = String(currentFrameIdx);
    }

    const frame = frames[currentFrameIdx];
    const timeEl = els.player.querySelector("[data-radar-time]");
    if (timeEl && frame) {
      timeEl.textContent = formatFrameTime(frame.time);
    }

    const liveEl = els.player.querySelector("[data-radar-live]");
    if (liveEl) {
      const isLatest = currentFrameIdx === frames.length - 1;
      liveEl.hidden = !isLatest;
      liveEl.textContent = i18n ? i18n.t("radarLiveBadge") : "LIVE";
    }
  }

  async function setEnabled(nextState) {
    enabled = Boolean(nextState);
    try {
      localStorage.setItem(STORAGE_KEY, enabled ? "1" : "0");
    } catch (_) {
      // Ignore storage errors
    }

    updateToggleButtonState();

    if (!enabled) {
      clearAllRadarLayers();
      renderPlayerShell();
      return;
    }

    renderPlayerShell();

    try {
      const meta = await fetchRadarMetadata();
      if (!enabled) return;

      hostUrl = meta.host || "https://tilecache.rainviewer.com";
      frames = meta.radar.past.slice(-13); // Past ~2 hours at 10-min intervals
      currentFrameIdx = frames.length - 1; // Start on the newest live radar scan

      renderPlayerShell();
      showFrame(currentFrameIdx);
    } catch (_) {
      enabled = false;
      updateToggleButtonState();
      clearAllRadarLayers();
      renderPlayerShell();
      if (typeof showToastFn === "function" && window.TripI18n) {
        showToastFn(window.TripI18n.t("radarErrorToast"), 3600);
      }
    }
  }

  function toggle() {
    setEnabled(!enabled);
  }

  function refreshLocalization() {
    updateToggleButtonState();
    if (enabled) {
      renderPlayerShell();
    }
  }

  function init(options = {}) {
    mapInstance = options.map;
    showToastFn = options.showToast;

    els.toggleBtn = document.getElementById("rain-radar-btn");
    els.player = document.getElementById("radar-player");
    els.mapStage = document.querySelector(".map-stage");

    if (els.toggleBtn) {
      els.toggleBtn.addEventListener("click", toggle);
    }

    updateToggleButtonState();

    // Restore user's last radar filter state if previously left ON
    try {
      if (localStorage.getItem(STORAGE_KEY) === "1") {
        setEnabled(true);
      }
    } catch (_) {
      // Ignore storage errors
    }
  }

  window.TripRadar = {
    init,
    toggle,
    setEnabled,
    refreshLocalization,
    isEnabled: () => enabled
  };
})();
