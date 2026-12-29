/**
 * extras.js — Open-Meteo (Extended: Live + 7-Day Forecast, Wind, UV, Sunrise/Sunset),
 * Interactive SVG Elevation Profile & Persistent Packing Checklist
 */
(function () {
  const WEATHER_CACHE_PREFIX = "tripmap_wx_v2_";
  const ELEV_CACHE_PREFIX = "tripmap_elev_v1_";
  const PACK_STORAGE_PREFIX = "tripmap_pack_v1_";
  const WEATHER_TTL_MS = 20 * 60 * 1000; // 20 minutes

  const memoryWeatherCache = new Map();
  const memoryElevCache = new Map();

  const DEFAULT_PACKING = [
    {
      item: "2 liters of drinking water",
      item_he: "2 ליטר מי שתייה",
      item_ru: "2 литра питьевой воды"
    },
    {
      item: "Comfortable walking shoes",
      item_he: "נעלי הליכה נוחות",
      item_ru: "Удобная обувь для ходьбы"
    },
    {
      item: "Sun hat, sunglasses & sunscreen",
      item_he: "כובע שמש, משקפי שמש וקרם הגנה",
      item_ru: "Головной убор, очки и солнцезащитный крем"
    },
    {
      item: "Phone charger / portable power bank",
      item_he: "מטען נייד לטלפון",
      item_ru: "Зарядка / внешний аккумулятор для телефона"
    }
  ];

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str ?? "";
    return div.innerHTML;
  }

  /**
   * Maps Open-Meteo WMO weather_code to clean icon + trilingual description
   */
  function describeWmoCode(code) {
    const lang = window.TripI18n ? window.TripI18n.getLang() : "en";
    const c = Number(code) || 0;

    let icon = "☀️";
    let labels = { en: "Clear sky", he: "בהיר", ru: "Ясно" };

    if (c === 1 || c === 2) {
      icon = "🌤️";
      labels = { en: "Partly cloudy", he: "מעונן חלקית", ru: "Переменная облачность" };
    } else if (c === 3) {
      icon = "☁️";
      labels = { en: "Overcast", he: "מעונן", ru: "Пасмурно" };
    } else if (c === 45 || c === 48) {
      icon = "🌫️";
      labels = { en: "Mist / Fog", he: "ערפל", ru: "Туман" };
    } else if (c >= 51 && c <= 67) {
      icon = "🌦️";
      labels = { en: "Light rain", he: "גשם קל", ru: "Дождь" };
    } else if (c >= 71 && c <= 77) {
      icon = "❄️";
      labels = { en: "Snow", he: "שלג", ru: "Снег" };
    } else if (c >= 80 && c <= 82) {
      icon = "🌧️";
      labels = { en: "Rain showers", he: "ממטרים", ru: "Ливень" };
    } else if (c >= 95) {
      icon = "⛈️";
      labels = { en: "Thunderstorm", he: "סופת רעמים", ru: "Гроза" };
    }

    return {
      icon,
      label: labels[lang] || labels.en
    };
  }

  function extractTimeHHMM(isoStr) {
    if (!isoStr || typeof isoStr !== "string") return "";
    const parts = isoStr.split("T");
    return parts[1] ? parts[1].slice(0, 5) : "";
  }

  /**
   * Fetches Open-Meteo (Extended): live temp, feels-like, wind + 7-day forecast,
   * daily sunrise/sunset, peak UV index, and rain probability for all stops in one batch call.
   */
  async function fetchTripWeather(trip) {
    const result = new Map();
    if (!trip || !Array.isArray(trip.stops) || trip.stops.length === 0) {
      return result;
    }

    const sorted = [...trip.stops].sort((a, b) => (a.order || 0) - (b.order || 0));
    const cacheKey = sorted
      .map((s) => `${Number(s.lat).toFixed(2)},${Number(s.lng).toFixed(2)}`)
      .join("|");

    const now = Date.now();
    if (memoryWeatherCache.has(cacheKey)) {
      const mem = memoryWeatherCache.get(cacheKey);
      if (now - mem.ts < WEATHER_TTL_MS) {
        return hydrateWeatherMap(sorted, mem.entries);
      }
    }

    try {
      const raw = sessionStorage.getItem(WEATHER_CACHE_PREFIX + cacheKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && now - parsed.ts < WEATHER_TTL_MS && Array.isArray(parsed.entries)) {
          memoryWeatherCache.set(cacheKey, parsed);
          return hydrateWeatherMap(sorted, parsed.entries);
        }
      }
    } catch (_) {
      // Ignore storage errors
    }

    const lats = sorted.map((s) => Number(s.lat).toFixed(4)).join(",");
    const lngs = sorted.map((s) => Number(s.lng).toFixed(4)).join(",");
    const currentParams =
      "temperature_2m,apparent_temperature,weather_code,wind_speed_10m";
    const dailyParams =
      "weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max,wind_speed_10m_max";
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lngs}&current=${currentParams}&daily=${dailyParams}&forecast_days=7&timezone=auto`;

    const res = await fetch(url);
    if (!res.ok) throw new Error(`Open-Meteo weather status ${res.status}`);

    const data = await res.json();
    const list = Array.isArray(data) ? data : [data];

    const entries = list.map((item) => {
      const cur = (item && item.current) || {};
      const d = (item && item.daily) || {};
      const times = Array.isArray(d.time) ? d.time : [];

      const days = times.map((dateStr, idx) => ({
        date: dateStr,
        code: Array.isArray(d.weather_code) ? Number(d.weather_code[idx]) || 0 : 0,
        maxC:
          Array.isArray(d.temperature_2m_max) &&
          typeof d.temperature_2m_max[idx] === "number"
            ? Math.round(d.temperature_2m_max[idx])
            : null,
        minC:
          Array.isArray(d.temperature_2m_min) &&
          typeof d.temperature_2m_min[idx] === "number"
            ? Math.round(d.temperature_2m_min[idx])
            : null,
        sunrise: Array.isArray(d.sunrise) ? extractTimeHHMM(d.sunrise[idx]) : "",
        sunset: Array.isArray(d.sunset) ? extractTimeHHMM(d.sunset[idx]) : "",
        uvMax:
          Array.isArray(d.uv_index_max) && typeof d.uv_index_max[idx] === "number"
            ? Math.round(d.uv_index_max[idx])
            : null,
        rainProb:
          Array.isArray(d.precipitation_probability_max) &&
          typeof d.precipitation_probability_max[idx] === "number"
            ? Math.round(d.precipitation_probability_max[idx])
            : null,
        windMaxKmh:
          Array.isArray(d.wind_speed_10m_max) &&
          typeof d.wind_speed_10m_max[idx] === "number"
            ? Math.round(d.wind_speed_10m_max[idx])
            : null
      }));

      return {
        tempC:
          typeof cur.temperature_2m === "number"
            ? Math.round(cur.temperature_2m)
            : null,
        feelsLikeC:
          typeof cur.apparent_temperature === "number"
            ? Math.round(cur.apparent_temperature)
            : null,
        windKmh:
          typeof cur.wind_speed_10m === "number"
            ? Math.round(cur.wind_speed_10m)
            : null,
        code: typeof cur.weather_code === "number" ? cur.weather_code : 0,
        days
      };
    });

    const payload = { ts: now, entries };
    memoryWeatherCache.set(cacheKey, payload);
    try {
      sessionStorage.setItem(WEATHER_CACHE_PREFIX + cacheKey, JSON.stringify(payload));
    } catch (_) {
      // Ignore storage errors
    }

    return hydrateWeatherMap(sorted, entries);
  }

  function hydrateWeatherMap(sortedStops, entries) {
    const map = new Map();
    sortedStops.forEach((stop, idx) => {
      const entry = entries[idx];
      if (entry && typeof entry.tempC === "number") {
        const wmo = describeWmoCode(entry.code);
        const hydratedDays = (entry.days || []).map((day) => {
          const dw = describeWmoCode(day.code);
          return {
            ...day,
            icon: dw.icon,
            label: dw.label
          };
        });
        map.set(Number(stop.order), {
          tempC: entry.tempC,
          feelsLikeC: entry.feelsLikeC,
          windKmh: entry.windKmh,
          code: entry.code,
          icon: wmo.icon,
          label: wmo.label,
          days: hydratedDays
        });
      }
    });
    return map;
  }

  /**
   * Resolves a stop's weather snapshot for a chosen day index (0 = Live Today, 1..6 = Forecast Day).
   */
  function getStopDayView(wxEntry, dayIdx = 0) {
    if (!wxEntry) return null;
    const days = Array.isArray(wxEntry.days) ? wxEntry.days : [];
    const clampedIdx = Math.max(0, Math.min(Number(dayIdx) || 0, Math.max(0, days.length - 1)));
    const dayObj = days[clampedIdx] || days[0] || null;

    if (clampedIdx === 0 || !dayObj) {
      return {
        isLive: true,
        dayIdx: 0,
        icon: wxEntry.icon,
        label: wxEntry.label,
        badgeText: `${wxEntry.icon} ${wxEntry.tempC}°C`,
        tempC: wxEntry.tempC,
        feelsLikeC: wxEntry.feelsLikeC,
        maxC: dayObj ? dayObj.maxC : null,
        minC: dayObj ? dayObj.minC : null,
        windKmh:
          typeof wxEntry.windKmh === "number"
            ? wxEntry.windKmh
            : dayObj
            ? dayObj.windMaxKmh
            : null,
        uvMax: dayObj ? dayObj.uvMax : null,
        rainProb: dayObj ? dayObj.rainProb : null,
        sunrise: dayObj ? dayObj.sunrise : "",
        sunset: dayObj ? dayObj.sunset : ""
      };
    }

    const tempRange =
      typeof dayObj.maxC === "number" && typeof dayObj.minC === "number"
        ? `${dayObj.maxC}°/${dayObj.minC}°`
        : typeof dayObj.maxC === "number"
        ? `${dayObj.maxC}°C`
        : "";

    return {
      isLive: false,
      dayIdx: clampedIdx,
      icon: dayObj.icon,
      label: dayObj.label,
      badgeText: `${dayObj.icon} ${tempRange}`.trim(),
      tempC: dayObj.maxC,
      feelsLikeC: null,
      maxC: dayObj.maxC,
      minC: dayObj.minC,
      windKmh: dayObj.windMaxKmh,
      uvMax: dayObj.uvMax,
      rainProb: dayObj.rainProb,
      sunrise: dayObj.sunrise,
      sunset: dayObj.sunset
    };
  }

  function formatForecastDayChip(dateStr, idx) {
    const i18n = window.TripI18n;
    if (idx === 0) {
      return i18n ? i18n.t("wxTodayLive") : "Today (Live)";
    }
    try {
      const lang = i18n ? i18n.getLang() : "en";
      const locale = lang === "he" ? "he-IL" : lang === "ru" ? "ru-RU" : "en-US";
      const [y, m, d] = String(dateStr).split("-").map(Number);
      const dt = new Date(y, (m || 1) - 1, d || 1);
      return new Intl.DateTimeFormat(locale, {
        weekday: "short",
        day: "numeric"
      }).format(dt);
    } catch (_) {
      return dateStr;
    }
  }

  function buildForecastStripHtml(weatherMap, selectedDayIdx = 0) {
    if (!(weatherMap instanceof Map) || weatherMap.size === 0) return "";
    const firstEntry = weatherMap.values().next().value;
    if (!firstEntry || !Array.isArray(firstEntry.days) || firstEntry.days.length === 0) {
      return "";
    }

    const i18n = window.TripI18n;
    const clampedIdx = Math.max(
      0,
      Math.min(Number(selectedDayIdx) || 0, firstEntry.days.length - 1)
    );

    // Aggregate route peak UV, max wind, max rain% & representative sunrise/sunset across stops for the selected day
    let sunrise = "";
    let sunset = "";
    let peakUv = null;
    let peakWind = null;
    let peakRain = null;

    weatherMap.forEach((entry) => {
      const snap = getStopDayView(entry, clampedIdx);
      if (!snap) return;
      if (!sunrise && snap.sunrise) sunrise = snap.sunrise;
      if (!sunset && snap.sunset) sunset = snap.sunset;
      if (typeof snap.uvMax === "number") {
        peakUv = peakUv === null ? snap.uvMax : Math.max(peakUv, snap.uvMax);
      }
      if (typeof snap.windKmh === "number") {
        peakWind = peakWind === null ? snap.windKmh : Math.max(peakWind, snap.windKmh);
      }
      if (typeof snap.rainProb === "number") {
        peakRain = peakRain === null ? snap.rainProb : Math.max(peakRain, snap.rainProb);
      }
    });

    const dayChipsHtml = firstEntry.days
      .map((day, idx) => {
        const active = idx === clampedIdx;
        const label = formatForecastDayChip(day.date, idx);
        return `
          <button
            type="button"
            class="wx-day-chip ${active ? "is-active" : ""}"
            data-wx-day="${idx}"
            aria-pressed="${active}"
          >
            <span>${escapeHtml(day.icon)}</span>
            <span>${escapeHtml(label)}</span>
          </button>
        `;
      })
      .join("");

    const summaryPills = [];
    if (sunrise) {
      summaryPills.push(
        `<span class="wx-meta-tag">🌅 ${escapeHtml(
          i18n ? i18n.t("wxSunrise", sunrise) : `Sunrise ${sunrise}`
        )}</span>`
      );
    }
    if (sunset) {
      summaryPills.push(
        `<span class="wx-meta-tag">🌇 ${escapeHtml(
          i18n ? i18n.t("wxSunset", sunset) : `Sunset ${sunset}`
        )}</span>`
      );
    }
    if (peakUv !== null) {
      const uvWarn = peakUv >= 6 ? "wx-meta-tag--warn" : "";
      summaryPills.push(
        `<span class="wx-meta-tag ${uvWarn}">☀️ ${escapeHtml(
          i18n ? i18n.t("wxUv", peakUv) : `UV ${peakUv}`
        )}</span>`
      );
    }
    if (peakWind !== null) {
      summaryPills.push(
        `<span class="wx-meta-tag">💨 ${escapeHtml(
          i18n ? i18n.t("wxWind", peakWind) : `${peakWind} km/h`
        )}</span>`
      );
    }
    if (peakRain !== null && peakRain > 0) {
      const rainHighlight = peakRain >= 30 ? "wx-meta-tag--rain" : "";
      summaryPills.push(
        `<span class="wx-meta-tag ${rainHighlight}">💧 ${escapeHtml(
          i18n ? i18n.t("wxRainProb", peakRain) : `${peakRain}% rain`
        )}</span>`
      );
    }

    return `
      <div class="wx-forecast-box">
        <div class="wx-day-strip" role="group" aria-label="${escapeHtml(
          i18n ? i18n.t("wxForecastLabel") : "7-Day Weather"
        )}">
          ${dayChipsHtml}
        </div>
        <div class="wx-summary-row">
          ${summaryPills.join("")}
        </div>
      </div>
    `;
  }

  /**
   * Builds sampled route points (up to ~42 points) while guaranteeing exact stop markers along the profile.
   */
  function buildElevationSamplePoints(sortedStops, roadLatLngs) {
    const baseCoords =
      Array.isArray(roadLatLngs) && roadLatLngs.length >= sortedStops.length
        ? roadLatLngs
        : sortedStops.map((s) => [s.lat, s.lng]);

    if (baseCoords.length === 0) return { points: [], stopIndices: [] };

    const maxSamples = 40;
    const step = Math.max(1, Math.floor(baseCoords.length / maxSamples));
    const sampled = [];

    for (let i = 0; i < baseCoords.length; i += step) {
      sampled.push([Number(baseCoords[i][0]), Number(baseCoords[i][1])]);
    }
    const last = baseCoords[baseCoords.length - 1];
    const lastSample = sampled[sampled.length - 1];
    if (
      !lastSample ||
      Math.abs(lastSample[0] - last[0]) > 0.0001 ||
      Math.abs(lastSample[1] - last[1]) > 0.0001
    ) {
      sampled.push([Number(last[0]), Number(last[1])]);
    }

    // Match each stop to its nearest progressive sample index & snap exact coordinate
    let searchFrom = 0;
    const stopIndices = sortedStops.map((stop) => {
      let bestIdx = searchFrom;
      let bestDist = Infinity;
      for (let i = searchFrom; i < sampled.length; i++) {
        const dLat = sampled[i][0] - stop.lat;
        const dLng = sampled[i][1] - stop.lng;
        const dist = dLat * dLat + dLng * dLng;
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = i;
        }
      }
      sampled[bestIdx] = [Number(stop.lat), Number(stop.lng)];
      searchFrom = bestIdx;
      return { order: Number(stop.order), sampleIdx: bestIdx };
    });

    return { points: sampled, stopIndices };
  }

  /**
   * Fetches terrain elevation profile (in meters, supporting below-sea-level Dead Sea / Kinneret)
   */
  async function fetchTripElevation(trip, roadLatLngs) {
    if (!trip || !Array.isArray(trip.stops) || trip.stops.length === 0) {
      return null;
    }

    const sorted = [...trip.stops].sort((a, b) => (a.order || 0) - (b.order || 0));
    const { points, stopIndices } = buildElevationSamplePoints(sorted, roadLatLngs);
    if (points.length === 0) return null;

    const cacheKey = `${trip.id}_${points.length}_${points[0][0].toFixed(3)}_${
      points[points.length - 1][0].toFixed(3)
    }`;

    if (memoryElevCache.has(cacheKey)) {
      return memoryElevCache.get(cacheKey);
    }

    try {
      const raw = sessionStorage.getItem(ELEV_CACHE_PREFIX + cacheKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.elevations)) {
          memoryElevCache.set(cacheKey, parsed);
          return parsed;
        }
      }
    } catch (_) {
      // Ignore storage errors
    }

    const lats = points.map((p) => p[0].toFixed(4)).join(",");
    const lngs = points.map((p) => p[1].toFixed(4)).join(",");
    const url = `https://api.open-meteo.com/v1/elevation?latitude=${lats}&longitude=${lngs}`;

    const res = await fetch(url);
    if (!res.ok) throw new Error(`Open-Meteo elevation status ${res.status}`);

    const data = await res.json();
    if (!data || !Array.isArray(data.elevation) || data.elevation.length === 0) {
      throw new Error("Invalid elevation response");
    }

    const elevations = data.elevation.map((v) => Math.round(Number(v) || 0));
    const minElev = Math.min(...elevations);
    const maxElev = Math.max(...elevations);

    let totalGain = 0;
    for (let i = 1; i < elevations.length; i++) {
      const diff = elevations[i] - elevations[i - 1];
      if (diff > 0) totalGain += diff;
    }

    const stopElevMap = {};
    stopIndices.forEach(({ order, sampleIdx }) => {
      stopElevMap[order] = elevations[sampleIdx] ?? 0;
    });

    const result = {
      elevations,
      stopIndices,
      stopElevMap,
      minElev,
      maxElev,
      totalGain
    };

    memoryElevCache.set(cacheKey, result);
    try {
      sessionStorage.setItem(ELEV_CACHE_PREFIX + cacheKey, JSON.stringify(result));
    } catch (_) {
      // Ignore
    }

    return result;
  }

  /**
   * Renders an interactive responsive SVG elevation chart with clickable numbered stop pins
   */
  function renderElevationChart(container, elevData, trip, onStopClick) {
    if (!container) return;
    const i18n = window.TripI18n;

    if (!elevData || !Array.isArray(elevData.elevations) || elevData.elevations.length === 0) {
      container.innerHTML = `
        <div class="elev-empty">${escapeHtml(
          i18n ? i18n.t("elevUnavailable") : "Elevation profile unavailable offline."
        )}</div>
      `;
      return;
    }

    const color = (trip && trip.color) || "#e07a5f";
    const vals = elevData.elevations;
    const minV = elevData.minElev;
    const maxV = elevData.maxElev;
    const span = Math.max(40, maxV - minV);
    const padMin = minV - span * 0.12;
    const padMax = maxV + span * 0.16;

    const W = 372;
    const H = 148;
    const padX = 18;
    const padTop = 18;
    const padBot = 24;
    const plotW = W - padX * 2;
    const plotH = H - padTop - padBot;

    const toX = (idx) =>
      vals.length === 1 ? W / 2 : padX + (idx / (vals.length - 1)) * plotW;
    const toY = (elev) =>
      padTop + plotH - ((elev - padMin) / (padMax - padMin)) * plotH;

    const linePoints = vals
      .map((v, idx) => `${toX(idx).toFixed(1)},${toY(v).toFixed(1)}`)
      .join(" ");
    const areaPath = `M ${toX(0).toFixed(1)},${(padTop + plotH).toFixed(1)} L ${vals
      .map((v, idx) => `${toX(idx).toFixed(1)},${toY(v).toFixed(1)}`)
      .join(" L ")} L ${toX(vals.length - 1).toFixed(1)},${(padTop + plotH).toFixed(
      1
    )} Z`;

    // Sea-level 0m reference line if route crosses or dips below 0m (e.g. Dead Sea / Kinneret!)
    let seaLevelHtml = "";
    if (padMin < 0 && padMax > 0) {
      const zeroY = toY(0).toFixed(1);
      seaLevelHtml = `
        <line x1="${padX}" y1="${zeroY}" x2="${W - padX}" y2="${zeroY}" stroke="#94a3b8" stroke-width="1" stroke-dasharray="4 3" />
        <text x="${W - padX}" y="${Number(zeroY) - 4}" text-anchor="end" fill="#64748b" font-size="9.5" font-weight="600">0m</text>
      `;
    }

    const sortedStops = [...(trip.stops || [])].sort(
      (a, b) => (a.order || 0) - (b.order || 0)
    );

    const stopNodesHtml = (elevData.stopIndices || [])
      .map(({ order, sampleIdx }) => {
        const cx = toX(sampleIdx).toFixed(1);
        const cy = toY(vals[sampleIdx] ?? 0).toFixed(1);
        const elevVal = vals[sampleIdx] ?? 0;
        const stopObj = sortedStops.find((s) => Number(s.order) === Number(order));
        const stopName =
          stopObj && i18n ? i18n.field(stopObj, "name") : (stopObj && stopObj.name) || "";
        return `
          <g class="elev-stop-node" data-elev-stop="${order}" role="button" tabindex="0">
            <title>${escapeHtml(`${order}. ${stopName} (${elevVal} m)`)}</title>
            <circle cx="${cx}" cy="${cy}" r="10.5" fill="${escapeHtml(color)}" stroke="#ffffff" stroke-width="2" />
            <text x="${cx}" y="${Number(cy) + 3.4}" text-anchor="middle" fill="#ffffff" font-size="9.5" font-weight="700">${escapeHtml(
          String(order)
        )}</text>
          </g>
        `;
      })
      .join("");

    const lowestLabel = i18n
      ? i18n.t("elevLowest", minV)
      : `Lowest: ${minV} m`;
    const highestLabel = i18n
      ? i18n.t("elevHighest", maxV)
      : `Highest: ${maxV} m`;
    const gainLabel = i18n
      ? i18n.t("elevGain", elevData.totalGain)
      : `+${elevData.totalGain} m climb`;
    const hintLabel = i18n
      ? i18n.t("elevHint")
      : "Tap any numbered point to focus that stop on the map";

    container.innerHTML = `
      <div class="elev-card">
        <div class="elev-metrics">
          <span class="elev-pill">${escapeHtml(lowestLabel)}</span>
          <span class="elev-pill">${escapeHtml(highestLabel)}</span>
          <span class="elev-pill elev-pill--accent">${escapeHtml(gainLabel)}</span>
        </div>
        <div class="elev-svg-wrap" dir="ltr">
          <svg class="elev-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-label="Route elevation chart">
            <defs>
              <linearGradient id="elevGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="${escapeHtml(color)}" stop-opacity="0.36" />
                <stop offset="100%" stop-color="${escapeHtml(color)}" stop-opacity="0.03" />
              </linearGradient>
            </defs>
            ${seaLevelHtml}
            <path d="${areaPath}" fill="url(#elevGrad)" />
            <polyline points="${linePoints}" fill="none" stroke="${escapeHtml(
      color
    )}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" />
            ${stopNodesHtml}
          </svg>
        </div>
        <p class="elev-hint">${escapeHtml(hintLabel)}</p>
      </div>
    `;

    container.querySelectorAll("[data-elev-stop]").forEach((node) => {
      const trigger = () => {
        const order = Number(node.dataset.elevStop);
        if (order && typeof onStopClick === "function") {
          onStopClick(order);
        }
      };
      node.addEventListener("click", trigger);
      node.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          trigger();
        }
      });
    });
  }

  /**
   * Packing Checklist & Traveler Tips (persistent per trip in localStorage)
   */
  function getNormalizedPackingList(trip) {
    const i18n = window.TripI18n;
    const rawList =
      trip && Array.isArray(trip.packing) && trip.packing.length > 0
        ? trip.packing
        : DEFAULT_PACKING;

    return rawList
      .map((entry) => {
        if (typeof entry === "string") return entry.trim();
        if (entry && typeof entry === "object") {
          return (i18n ? i18n.field(entry, "item") : entry.item) || "";
        }
        return "";
      })
      .filter(Boolean);
  }

  function getNormalizedTipsList(trip) {
    const i18n = window.TripI18n;
    if (!trip || !Array.isArray(trip.tips)) return [];
    return trip.tips
      .map((entry) => {
        if (typeof entry === "string") return entry.trim();
        if (entry && typeof entry === "object") {
          return (i18n ? i18n.field(entry, "tip") : entry.tip) || "";
        }
        return "";
      })
      .filter(Boolean);
  }

  function loadCheckedSet(tripId) {
    try {
      const raw = localStorage.getItem(PACK_STORAGE_PREFIX + tripId);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) return new Set(arr.map(Number));
      }
    } catch (_) {
      // Ignore storage errors
    }
    return new Set();
  }

  function saveCheckedSet(tripId, set) {
    try {
      localStorage.setItem(PACK_STORAGE_PREFIX + tripId, JSON.stringify([...set]));
    } catch (_) {
      // Ignore storage errors
    }
  }

  function getPackingProgress(trip) {
    if (!trip) return { checked: 0, total: 0 };
    const items = getNormalizedPackingList(trip);
    const checkedSet = loadCheckedSet(trip.id);
    let validChecked = 0;
    items.forEach((_, idx) => {
      if (checkedSet.has(idx)) validChecked++;
    });
    return { checked: validChecked, total: items.length };
  }

  function renderPackingSection(container, trip, onProgressChange) {
    if (!container || !trip) return;
    const i18n = window.TripI18n;
    const items = getNormalizedPackingList(trip);
    const tips = getNormalizedTipsList(trip);
    const checkedSet = loadCheckedSet(trip.id);

    const packingTitle = i18n ? i18n.t("packingTitle") : "What to Bring";
    const resetLabel = i18n ? i18n.t("packingReset") : "Uncheck all";
    const tipsTitle = i18n ? i18n.t("tipsTitle") : "Traveler Tips";

    const tipsHtml =
      tips.length > 0
        ? `
        <div class="tips-card">
          <h3 class="packing-subtitle">${escapeHtml(tipsTitle)}</h3>
          <ul class="tips-list">
            ${tips.map((t) => `<li class="tips-list__item">${escapeHtml(t)}</li>`).join("")}
          </ul>
        </div>
      `
        : "";

    container.innerHTML = `
      <div class="packing-wrap">
        <div class="packing-card">
          <div class="packing-card__header">
            <h3 class="packing-subtitle">${escapeHtml(packingTitle)}</h3>
            <button type="button" class="packing-reset-btn" ${
              checkedSet.size === 0 ? "hidden" : ""
            }>${escapeHtml(resetLabel)}</button>
          </div>
          <ul class="packing-list">
            ${items
              .map((label, idx) => {
                const isChecked = checkedSet.has(idx);
                return `
                  <li class="packing-item ${isChecked ? "is-checked" : ""}">
                    <label class="packing-item__label">
                      <input type="checkbox" class="packing-item__cb" data-pack-idx="${idx}" ${
                  isChecked ? "checked" : ""
                } />
                      <span class="packing-item__box" aria-hidden="true"></span>
                      <span class="packing-item__text">${escapeHtml(label)}</span>
                    </label>
                  </li>
                `;
              })
              .join("")}
          </ul>
        </div>
        ${tipsHtml}
      </div>
    `;

    const resetBtn = container.querySelector(".packing-reset-btn");

    container.querySelectorAll(".packing-item__cb").forEach((cb) => {
      cb.addEventListener("change", () => {
        const idx = Number(cb.dataset.packIdx);
        const li = cb.closest(".packing-item");
        if (cb.checked) {
          checkedSet.add(idx);
        } else {
          checkedSet.delete(idx);
        }
        if (li) li.classList.toggle("is-checked", cb.checked);
        if (resetBtn) resetBtn.hidden = checkedSet.size === 0;

        saveCheckedSet(trip.id, checkedSet);
        if (typeof onProgressChange === "function") {
          onProgressChange(getPackingProgress(trip));
        }
      });
    });

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        checkedSet.clear();
        saveCheckedSet(trip.id, checkedSet);
        renderPackingSection(container, trip, onProgressChange);
        if (typeof onProgressChange === "function") {
          onProgressChange(getPackingProgress(trip));
        }
      });
    }
  }

  window.TripExtras = {
    fetchTripWeather,
    getStopDayView,
    buildForecastStripHtml,
    fetchTripElevation,
    renderElevationChart,
    getPackingProgress,
    renderPackingSection,
    describeWmoCode
  };
})();
