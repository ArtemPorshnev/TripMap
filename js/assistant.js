/**
 * assistant.js — Floating Trilingual (EN / עב / РУ) AI Tour Guide Assistant
 *
 * Connects to Cloudflare Worker -> Google Gemini API (TripConfig.AI_WORKER_URL),
 * automatically sending 3 context layers with every traveler question:
 *   1. Live Page State (active trip, stops, times, packing, tips, 7-day Open-Meteo weather, elevation, Overpass POIs)
 *   2. All Trips Catalog (from data/trips.json for comparing/recommending routes)
 *   3. Optional Admin Guide Skill (data/guide-skill.md if created later; falls back to Worker default rules)
 *
 * Includes an automatic offline Smart FAQ fallback if the user loses signal in the desert.
 */
(function () {
  let skillText = "";
  let getContextFn = null;
  let isOpen = false;
  let isBusy = false;
  let messages = []; // [{ role: "user" | "assistant", text: string }]
  let lastRenderedTripId = null;

  let els = {
    fab: null,
    panel: null,
    modeBadge: null,
    title: null,
    subtitle: null,
    body: null,
    chips: null,
    form: null,
    input: null,
    sendBtn: null,
    closeBtn: null,
    waLink: null
  };

  function getWorkerUrl() {
    const cfg = window.TripConfig || {};
    const url = String(cfg.AI_WORKER_URL || "").trim();
    if (!url || !/^https?:\/\//i.test(url)) return "";
    return url;
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str ?? "";
    return div.innerHTML;
  }

  /**
   * Safe lightweight Markdown renderer (bold **text**, bullet lines, line breaks)
   */
  function formatMessageHtml(text) {
    const escaped = escapeHtml(text || "");
    const withBold = escaped.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
    return withBold
      .split("\n")
      .map((line) => {
        const trimmed = line.trim();
        if (/^[-*•]\s+/.test(trimmed)) {
          return `<span class="ai-msg__bullet">&bull; ${trimmed.replace(
            /^[-*•]\s+/,
            ""
          )}</span>`;
        }
        return line;
      })
      .join("<br />");
  }

  /**
   * Loads optional data/guide-skill.md if the owner adds it later (silently skipped if 404).
   */
  async function loadOptionalAdminSkill() {
    if (window.location.protocol === "file:") return;
    try {
      const res = await fetch("data/guide-skill.md");
      if (res.ok) {
        const txt = await res.text();
        if (txt && txt.trim().length > 20 && !txt.trim().startsWith("<!DOCTYPE")) {
          skillText = txt.trim();
        }
      }
    } catch (_) {
      // Optional file not present or offline — Worker uses its built-in DEFAULT_GUIDE_RULES
    }
  }

  function buildWhatsAppLink(questionText, tripTitle) {
    const cfg = window.TripConfig || {};
    const cleanPhone = String(cfg.WHATSAPP_PHONE || "").replace(/\D/g, "");
    const i18n = window.TripI18n;
    const baseMsg = questionText
      ? `${tripTitle ? `[${tripTitle}] ` : ""}${questionText}`
      : i18n
      ? i18n.t("whatsappPrompt", tripTitle || "Israel Trip")
      : `Hi! I'd love to ask about ${tripTitle || "your Israel trips"}.`;
    const encoded = encodeURIComponent(baseMsg);
    return cleanPhone
      ? `https://wa.me/${cleanPhone}?text=${encoded}`
      : `https://wa.me/?text=${encoded}`;
  }

  /**
   * Collects live context directly from the active page state
   */
  function collectPageContext() {
    const raw = typeof getContextFn === "function" ? getContextFn() : {};
    const i18n = window.TripI18n;
    const trip = raw.activeTrip || null;
    const trips = Array.isArray(raw.allTrips) ? raw.allTrips : [];
    const wxMap = raw.weatherByOrder instanceof Map ? raw.weatherByOrder : new Map();
    const wxDayIdx = Number(raw.selectedWeatherDay) || 0;
    const elevData = raw.elevData || null;
    const pois = Array.isArray(raw.pois) ? raw.pois : [];

    const activeTripContext = trip
      ? {
          id: trip.id,
          title: i18n.field(trip, "title"),
          region: i18n.field(trip, "region"),
          summary: i18n.field(trip, "summary"),
          duration: i18n.field(trip, "duration"),
          difficulty: i18n.field(trip, "difficulty"),
          meetingPoint: i18n.field(trip, "meetingPoint"),
          selectedForecastDayOffset: wxDayIdx,
          elevation: elevData
            ? {
                lowestMeters: elevData.minElev,
                highestMeters: elevData.maxElev,
                totalClimbMeters: elevData.totalGain
              }
            : null,
          packingList: (trip.packing || []).map((p) =>
            typeof p === "string" ? p : i18n.field(p, "item")
          ),
          travelerTips: (trip.tips || []).map((t) =>
            typeof t === "string" ? t : i18n.field(t, "tip")
          ),
          stops: [...(trip.stops || [])]
            .sort((a, b) => (a.order || 0) - (b.order || 0))
            .map((stop) => {
              const wxRaw = wxMap.get(Number(stop.order));
              const wxSnap =
                wxRaw && window.TripExtras && window.TripExtras.getStopDayView
                  ? window.TripExtras.getStopDayView(wxRaw, wxDayIdx)
                  : null;
              return {
                order: stop.order,
                name: i18n.field(stop, "name"),
                time: stop.time,
                stayDuration: i18n.field(stop, "duration"),
                description: i18n.field(stop, "description"),
                weather: wxSnap
                  ? {
                      condition: wxSnap.label,
                      temperature: wxSnap.badgeText,
                      feelsLikeC: wxSnap.feelsLikeC,
                      windKmh: wxSnap.windKmh,
                      uvMax: wxSnap.uvMax,
                      rainProbabilityPercent: wxSnap.rainProb,
                      sunrise: wxSnap.sunrise,
                      sunset: wxSnap.sunset
                    }
                  : null
              };
            }),
          nearbyEssentialsAroundStops: pois.reduce((acc, p) => {
            acc[p.category] = (acc[p.category] || 0) + 1;
            return acc;
          }, {})
        }
      : null;

    const allTripsSummary = trips.map((t) => ({
      id: t.id,
      title: i18n.field(t, "title"),
      region: i18n.field(t, "region"),
      duration: i18n.field(t, "duration"),
      difficulty: i18n.field(t, "difficulty"),
      meetingPoint: i18n.field(t, "meetingPoint"),
      stopsCount: Array.isArray(t.stops) ? t.stops.length : 0,
      summary: i18n.field(t, "summary")
    }));

    return {
      lang: i18n ? i18n.getLang() : "en",
      activeTripContext,
      allTripsSummary
    };
  }

  /**
   * Offline fallback responder when traveler has no internet connection
   */
  function answerOfflineFallback(question, ctx) {
    const q = String(question || "").toLowerCase();
    const lang = ctx.lang || "en";
    const t = ctx.activeTripContext;

    if (!t) {
      return lang === "he"
        ? "בחרו מסלול מהרשימה כדי שאוכל להציג לו״ז, מזג אוויר וציוד."
        : lang === "ru"
        ? "Выберите маршрут из списка, чтобы я показал расписание, погоду и вещи."
        : "Select a trip from the list so I can share its schedule, weather, and packing list.";
    }

    if (/(bring|pack|wear|clothes|shoes|water|ציוד|להביא|ללבוש|נעליים|מים|взять|вещи|одеть|надеть|обув|вода)/i.test(q)) {
      const listStr = (t.packingList || []).map((i) => `- ${i}`).join("\n");
      return lang === "he"
        ? `**ציוד מומלץ ל-${t.title}:**\n${listStr}`
        : lang === "ru"
        ? `**Что взять с собой («${t.title}»):**\n${listStr}`
        : `**What to bring for ${t.title}:**\n${listStr}`;
    }

    if (/(weather|temp|rain|uv|wind|sun|מזג|גשם|רוח|שמש|זריחה|שקיעה|погод|дожд|ветер|солнц|восход|закат)/i.test(q)) {
      const withWx = (t.stops || []).filter((s) => s.weather);
      if (withWx.length > 0) {
        const w = withWx[0].weather;
        return lang === "he"
          ? `**${t.title}:** ${w.temperature} (${w.condition}), רוח ${w.windKmh ?? "--"} קמ״ש, UV ${w.uvMax ?? "--"}, זריחה ${w.sunrise || "--:--"} • שקיעה ${w.sunset || "--:--"}.`
          : lang === "ru"
          ? `**${t.title}:** ${w.temperature} (${w.condition}), ветер ${w.windKmh ?? "--"} км/ч, УФ ${w.uvMax ?? "--"}, восход ${w.sunrise || "--:--"} • закат ${w.sunset || "--:--"}.`
          : `**${t.title}:** ${w.temperature} (${w.condition}), wind ${w.windKmh ?? "--"} km/h, UV ${w.uvMax ?? "--"}, sunrise ${w.sunrise || "--:--"} • sunset ${w.sunset || "--:--"}.`;
      }
    }

    if (/(easy|easier|hard|other|recommend|compare|קל|אחר|ממליץ|להשוות|легк|лёгк|друг|посовет|сравн)/i.test(q)) {
      const lines = ctx.allTripsSummary
        .map((item) => `- **${item.title}** (${item.region}) — ${item.difficulty}, ${item.duration}`)
        .join("\n");
      return lines;
    }

    const stopLines = (t.stops || [])
      .map((s) => `- **${s.time}** — ${s.name} (${s.stayDuration})`)
      .join("\n");
    return lang === "he"
      ? `**${t.title}** (${t.duration}, רמת קושי: ${t.difficulty})\nנקודת מפגש: **${t.meetingPoint}**\n${stopLines}`
      : lang === "ru"
      ? `**${t.title}** (${t.duration}, сложность: ${t.difficulty})\nМесто встречи: **${t.meetingPoint}**\n${stopLines}`
      : `**${t.title}** (${t.duration}, ${t.difficulty})\nMeeting point: **${t.meetingPoint}**\n${stopLines}`;
  }

  function renderChromeText() {
    const i18n = window.TripI18n;
    if (!i18n) return;
    const isLive = Boolean(getWorkerUrl()) && navigator.onLine !== false;
    const ctx = collectPageContext();
    const tripTitle = ctx.activeTripContext ? ctx.activeTripContext.title : "";

    if (els.fab) {
      els.fab.title = i18n.t("aiFabTitle");
      const labelEl = els.fab.querySelector("[data-ai-fab-label]");
      if (labelEl) labelEl.textContent = i18n.t("aiFabLabel");
    }
    if (els.title) els.title.textContent = i18n.t("aiTitle");
    if (els.subtitle) els.subtitle.textContent = i18n.t("aiSubtitle");
    if (els.modeBadge) {
      els.modeBadge.textContent = i18n.t(isLive ? "aiModeLive" : "aiModeSmart");
      els.modeBadge.classList.toggle("is-live", isLive);
    }
    if (els.input) els.input.placeholder = i18n.t("aiInputPlaceholder");
    if (els.sendBtn) els.sendBtn.setAttribute("aria-label", i18n.t("aiSendAria"));
    if (els.waLink) {
      els.waLink.href = buildWhatsAppLink("", tripTitle);
      const waSpan = els.waLink.querySelector("span");
      if (waSpan) waSpan.textContent = i18n.t("aiWhatsAppBtn");
    }

    if (els.chips) {
      const chipKeys = ["aiChip1", "aiChip2", "aiChip3", "aiChip4"];
      els.chips.innerHTML = chipKeys
        .map(
          (key) =>
            `<button type="button" class="ai-chip" data-ai-chip="${escapeHtml(
              i18n.t(key)
            )}">${escapeHtml(i18n.t(key))}</button>`
        )
        .join("");
      els.chips.querySelectorAll("[data-ai-chip]").forEach((btn) => {
        btn.addEventListener("click", () => {
          sendQuestion(btn.dataset.aiChip);
        });
      });
    }
  }

  function renderMessages() {
    if (!els.body || !window.TripI18n) return;
    const i18n = window.TripI18n;
    const ctx = collectPageContext();
    const tripTitle = ctx.activeTripContext ? ctx.activeTripContext.title : "Israel Trip";

    const itemsHtml = [
      `<div class="ai-msg ai-msg--assistant">${formatMessageHtml(
        i18n.t("aiWelcome", tripTitle)
      )}</div>`
    ];

    messages.forEach((m) => {
      itemsHtml.push(
        `<div class="ai-msg ai-msg--${m.role === "user" ? "user" : "assistant"}">${formatMessageHtml(
          m.text
        )}</div>`
      );
    });

    if (isBusy) {
      itemsHtml.push(
        `<div class="ai-msg ai-msg--assistant ai-msg--thinking">${escapeHtml(
          i18n.t("aiThinking")
        )}</div>`
      );
    }

    els.body.innerHTML = itemsHtml.join("");
    els.body.scrollTop = els.body.scrollHeight;
  }

  async function sendQuestion(rawQuestion) {
    const question = String(rawQuestion || "").trim();
    if (!question || isBusy) return;

    const i18n = window.TripI18n;
    const ctx = collectPageContext();
    const tripTitle = ctx.activeTripContext ? ctx.activeTripContext.title : "";

    const priorHistory = messages.slice(-6);
    messages.push({ role: "user", text: question });
    if (els.input) els.input.value = "";
    if (els.waLink) els.waLink.href = buildWhatsAppLink(question, tripTitle);

    const workerUrl = getWorkerUrl();
    isBusy = true;
    renderMessages();

    if (!workerUrl) {
      const reply = answerOfflineFallback(question, ctx);
      messages.push({ role: "assistant", text: reply });
      isBusy = false;
      renderMessages();
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 18000);

    try {
      const res = await fetch(workerUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question,
          lang: ctx.lang,
          skill: skillText,
          activeTripContext: ctx.activeTripContext,
          allTrips: ctx.allTripsSummary,
          history: priorHistory
        }),
        signal: controller.signal
      });

      if (!res.ok) {
        throw new Error(`Worker HTTP ${res.status}`);
      }

      const data = await res.json();
      if (!data || !data.reply) {
        throw new Error("Missing reply field");
      }

      messages.push({ role: "assistant", text: String(data.reply) });
    } catch (_) {
      const fallback = answerOfflineFallback(question, ctx);
      messages.push({
        role: "assistant",
        text: `${i18n.t("aiErrorFallback")}\n\n${fallback}`
      });
    } finally {
      clearTimeout(timer);
      isBusy = false;
      renderChromeText();
      renderMessages();
    }
  }

  function setOpen(nextOpen) {
    isOpen = Boolean(nextOpen);
    if (els.panel) {
      els.panel.hidden = !isOpen;
    }
    if (els.fab) {
      els.fab.classList.toggle("is-open", isOpen);
      els.fab.setAttribute("aria-expanded", String(isOpen));
    }
    if (isOpen) {
      renderChromeText();
      renderMessages();
      setTimeout(() => {
        if (els.input && window.innerWidth > 860) {
          els.input.focus();
        }
      }, 80);
    }
  }

  function refreshLocalization() {
    renderChromeText();
    if (isOpen) renderMessages();
  }

  function onTripChanged(tripId) {
    if (tripId && tripId !== lastRenderedTripId) {
      lastRenderedTripId = tripId;
      renderChromeText();
      if (isOpen) renderMessages();
    }
  }

  function init(options = {}) {
    getContextFn = options.getContext;
    loadOptionalAdminSkill();

    els = {
      fab: document.getElementById("ai-chat-fab"),
      panel: document.getElementById("ai-chat-panel"),
      modeBadge: document.getElementById("ai-mode-badge"),
      title: document.getElementById("ai-chat-title"),
      subtitle: document.getElementById("ai-chat-subtitle"),
      body: document.getElementById("ai-chat-body"),
      chips: document.getElementById("ai-chat-chips"),
      form: document.getElementById("ai-chat-form"),
      input: document.getElementById("ai-chat-input"),
      sendBtn: document.getElementById("ai-chat-send"),
      closeBtn: document.getElementById("ai-chat-close"),
      waLink: document.getElementById("ai-chat-whatsapp")
    };

    if (!els.fab || !els.panel) return;

    els.fab.addEventListener("click", () => setOpen(!isOpen));
    if (els.closeBtn) {
      els.closeBtn.addEventListener("click", () => setOpen(false));
    }

    if (els.form) {
      els.form.addEventListener("submit", (e) => {
        e.preventDefault();
        if (els.input) sendQuestion(els.input.value);
      });
    }

    window.addEventListener("online", renderChromeText);
    window.addEventListener("offline", renderChromeText);

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && isOpen) {
        setOpen(false);
      }
    });

    renderChromeText();
  }

  window.TripAssistant = {
    init,
    refreshLocalization,
    onTripChanged,
    setOpen
  };
})();
