/**
 * builder.js — Phase 6 Visual Trip Builder & Editor (with "Pick on Map" + trips.json Export)
 */
(function () {
  let modalEl = null;
  let getTripsFn = null;
  let onUpsertTripFn = null;
  let showToastFn = null;

  let draft = null;
  let editingExistingId = "__new__";

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str ?? "";
    return div.innerHTML;
  }

  function slugify(text) {
    const base = String(text || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    return base || `trip-${Date.now().toString(36)}`;
  }

  function createEmptyDraft() {
    return {
      id: "",
      title: "",
      title_he: "",
      title_ru: "",
      region: "Galilee & North",
      duration: "8 hours",
      difficulty: "Easy",
      meetingPoint: "Tel Aviv",
      color: "#e07a5f",
      summary: "",
      packingText: "2 liters of water\nComfortable walking shoes\nSun hat & sunscreen",
      tipsText: "",
      stops: [
        {
          name: "",
          time: "08:30",
          duration: "1 hr",
          lat: 32.0837,
          lng: 34.7982,
          description: "",
          photo: ""
        },
        {
          name: "",
          time: "10:30",
          duration: "1.5 hrs",
          lat: 32.5001,
          lng: 34.8922,
          description: "",
          photo: ""
        }
      ]
    };
  }

  function tripToDraft(trip) {
    const i18n = window.TripI18n;
    const packingLines = Array.isArray(trip.packing)
      ? trip.packing
          .map((p) => (typeof p === "string" ? p : (i18n ? i18n.field(p, "item") : p.item) || ""))
          .filter(Boolean)
          .join("\n")
      : "";

    const tipsLines = Array.isArray(trip.tips)
      ? trip.tips
          .map((t) => (typeof t === "string" ? t : (i18n ? i18n.field(t, "tip") : t.tip) || ""))
          .filter(Boolean)
          .join("\n")
      : "";

    return {
      id: trip.id,
      title: trip.title || "",
      title_he: trip.title_he || "",
      title_ru: trip.title_ru || "",
      region: trip.region || "",
      region_he: trip.region_he,
      region_ru: trip.region_ru,
      duration: trip.duration || "",
      duration_he: trip.duration_he,
      duration_ru: trip.duration_ru,
      difficulty: trip.difficulty || "Moderate",
      difficulty_he: trip.difficulty_he,
      difficulty_ru: trip.difficulty_ru,
      meetingPoint: trip.meetingPoint || "",
      meetingPoint_he: trip.meetingPoint_he,
      meetingPoint_ru: trip.meetingPoint_ru,
      color: trip.color || "#e07a5f",
      summary: trip.summary || "",
      summary_he: trip.summary_he,
      summary_ru: trip.summary_ru,
      originalPacking: trip.packing,
      originalTips: trip.tips,
      packingText: packingLines,
      tipsText: tipsLines,
      stops: [...(trip.stops || [])]
        .sort((a, b) => (a.order || 0) - (b.order || 0))
        .map((s) => {
          let firstPhoto = "";
          if (Array.isArray(s.photos) && s.photos.length > 0) {
            firstPhoto =
              typeof s.photos[0] === "string" ? s.photos[0] : s.photos[0].src || "";
          }
          return {
            ...s,
            name: s.name || "",
            time: s.time || "09:00",
            duration: s.duration || "1 hr",
            lat: Number(s.lat) || 31.77,
            lng: Number(s.lng) || 35.22,
            description: s.description || "",
            photo: firstPhoto
          };
        })
    };
  }

  function syncFormValuesToDraft() {
    if (!modalEl || !draft) return;

    const val = (sel) => {
      const el = modalEl.querySelector(sel);
      return el ? el.value : "";
    };

    draft.title = val("#b-title").trim();
    draft.title_he = val("#b-title-he").trim();
    draft.title_ru = val("#b-title-ru").trim();
    draft.region = val("#b-region").trim() || "Israel";
    draft.duration = val("#b-duration").trim() || "8 hours";
    draft.difficulty = val("#b-difficulty") || "Moderate";
    draft.meetingPoint = val("#b-meeting").trim() || "Tel Aviv";
    draft.color = val("#b-color") || "#e07a5f";
    draft.summary = val("#b-summary").trim();
    draft.packingText = val("#b-packing");
    draft.tipsText = val("#b-tips");

    modalEl.querySelectorAll(".builder-stop-card").forEach((card, idx) => {
      if (!draft.stops[idx]) return;
      const s = draft.stops[idx];
      s.name = (card.querySelector('[data-f="name"]')?.value || "").trim();
      s.time = (card.querySelector('[data-f="time"]')?.value || "").trim();
      s.duration = (card.querySelector('[data-f="duration"]')?.value || "").trim();
      s.lat = Number(card.querySelector('[data-f="lat"]')?.value) || 0;
      s.lng = Number(card.querySelector('[data-f="lng"]')?.value) || 0;
      s.description = (card.querySelector('[data-f="description"]')?.value || "").trim();
      s.photo = (card.querySelector('[data-f="photo"]')?.value || "").trim();
    });
  }

  function buildTripObjectFromDraft() {
    syncFormValuesToDraft();
    const validStops = draft.stops.filter(
      (s) => s.name && Number.isFinite(s.lat) && Number.isFinite(s.lng)
    );
    if (validStops.length === 0) return null;

    const mainTitle = draft.title || draft.title_he || draft.title_ru || "Custom Israel Trip";
    const id = draft.id || slugify(mainTitle);

    const packingArr = draft.packingText
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);

    const tipsArr = draft.tipsText
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);

    const tripObj = {
      id,
      title: mainTitle,
      region: draft.region,
      summary: draft.summary || mainTitle,
      duration: draft.duration,
      difficulty: draft.difficulty,
      meetingPoint: draft.meetingPoint,
      color: draft.color,
      packing: packingArr,
      tips: tipsArr,
      stops: validStops.map((s, idx) => {
        const photos = [];
        if (s.photo) {
          if (Array.isArray(s.photos) && s.photos.length > 0 && typeof s.photos[0] === "object" && s.photos[0].src === s.photo) {
            photos.push(...s.photos);
          } else {
            photos.push({ src: s.photo, caption: s.name });
          }
        }
        const stopOut = {
          order: idx + 1,
          name: s.name,
          lat: Number(Number(s.lat).toFixed(5)),
          lng: Number(Number(s.lng).toFixed(5)),
          time: s.time || "09:00",
          duration: s.duration || "1 hr",
          description: s.description || "",
          photos
        };
        if (s.name_he) stopOut.name_he = s.name_he;
        if (s.name_ru) stopOut.name_ru = s.name_ru;
        if (s.duration_he) stopOut.duration_he = s.duration_he;
        if (s.duration_ru) stopOut.duration_ru = s.duration_ru;
        if (s.description_he) stopOut.description_he = s.description_he;
        if (s.description_ru) stopOut.description_ru = s.description_ru;
        return stopOut;
      })
    };

    if (draft.title_he) tripObj.title_he = draft.title_he;
    if (draft.title_ru) tripObj.title_ru = draft.title_ru;
    if (draft.region_he) tripObj.region_he = draft.region_he;
    if (draft.region_ru) tripObj.region_ru = draft.region_ru;
    if (draft.summary_he) tripObj.summary_he = draft.summary_he;
    if (draft.summary_ru) tripObj.summary_ru = draft.summary_ru;
    if (draft.duration_he) tripObj.duration_he = draft.duration_he;
    if (draft.duration_ru) tripObj.duration_ru = draft.duration_ru;
    if (draft.difficulty_he) tripObj.difficulty_he = draft.difficulty_he;
    if (draft.difficulty_ru) tripObj.difficulty_ru = draft.difficulty_ru;
    if (draft.meetingPoint_he) tripObj.meetingPoint_he = draft.meetingPoint_he;
    if (draft.meetingPoint_ru) tripObj.meetingPoint_ru = draft.meetingPoint_ru;

    return tripObj;
  }

  function renderModal() {
    if (!modalEl || !draft) return;
    const i18n = window.TripI18n;
    const trips = typeof getTripsFn === "function" ? getTripsFn() : [];

    const existingOptsHtml = [
      `<option value="__new__" ${
        editingExistingId === "__new__" ? "selected" : ""
      }>${escapeHtml(i18n.t("builderNewTripOpt"))}</option>`,
      ...trips.map(
        (t) =>
          `<option value="${escapeHtml(t.id)}" ${
            editingExistingId === t.id ? "selected" : ""
          }>${escapeHtml(i18n.field(t, "title"))}</option>`
      )
    ].join("");

    const stopsHtml = draft.stops
      .map(
        (stop, idx) => `
        <div class="builder-stop-card" data-stop-idx="${idx}">
          <div class="builder-stop-card__head">
            <span class="builder-stop-card__num">#${idx + 1}</span>
            <button type="button" class="builder-pick-btn" data-pick-idx="${idx}">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="10"/><line x1="22" y1="12" x2="18" y2="12"/><line x1="6" y1="12" x2="2" y2="12"/><line x1="12" y1="6" x2="12" y2="2"/><line x1="12" y1="22" x2="12" y2="18"/>
              </svg>
              <span>${escapeHtml(i18n.t("builderPickOnMap"))}</span>
            </button>
            ${
              draft.stops.length > 1
                ? `<button type="button" class="builder-remove-btn" data-remove-idx="${idx}">${escapeHtml(
                    i18n.t("builderRemoveStop")
                  )}</button>`
                : ""
            }
          </div>
          <div class="builder-grid builder-grid--3">
            <label class="builder-field">
              <span>${escapeHtml(i18n.t("builderStopName"))}</span>
              <input type="text" data-f="name" value="${escapeHtml(stop.name)}" placeholder="Masada National Park" />
            </label>
            <label class="builder-field">
              <span>${escapeHtml(i18n.t("builderStopTime"))}</span>
              <input type="text" data-f="time" value="${escapeHtml(stop.time)}" placeholder="09:00" />
            </label>
            <label class="builder-field">
              <span>${escapeHtml(i18n.t("builderStopDuration"))}</span>
              <input type="text" data-f="duration" value="${escapeHtml(stop.duration)}" placeholder="1.5 hrs" />
            </label>
          </div>
          <div class="builder-grid builder-grid--2">
            <label class="builder-field">
              <span>Lat</span>
              <input type="number" step="0.00001" data-f="lat" value="${escapeHtml(
                String(stop.lat)
              )}" />
            </label>
            <label class="builder-field">
              <span>Lng</span>
              <input type="number" step="0.00001" data-f="lng" value="${escapeHtml(
                String(stop.lng)
              )}" />
            </label>
          </div>
          <label class="builder-field">
            <span>${escapeHtml(i18n.t("builderStopDesc"))}</span>
            <input type="text" data-f="description" value="${escapeHtml(
              stop.description
            )}" />
          </label>
          <label class="builder-field">
            <span>${escapeHtml(i18n.t("builderStopPhoto"))}</span>
            <input type="text" data-f="photo" value="${escapeHtml(
              stop.photo || ""
            )}" placeholder="images/trips/my-stop.jpg" />
          </label>
        </div>
      `
      )
      .join("");

    modalEl.innerHTML = `
      <div class="builder-modal__backdrop" data-builder-close></div>
      <div class="builder-modal__dialog">
        <header class="builder-modal__header">
          <div>
            <h2 class="builder-modal__title">${escapeHtml(i18n.t("builderTitle"))}</h2>
            <p class="builder-modal__sub">${escapeHtml(i18n.t("builderSubtitle"))}</p>
          </div>
          <button type="button" class="builder-close-btn" data-builder-close aria-label="Close">&times;</button>
        </header>

        <div class="builder-modal__body">
          <label class="builder-field builder-field--highlight">
            <span>${escapeHtml(i18n.t("builderLoadExisting"))}</span>
            <select id="b-template-select">${existingOptsHtml}</select>
          </label>

          <div class="builder-grid builder-grid--3">
            <label class="builder-field">
              <span>${escapeHtml(i18n.t("builderTripTitle"))}</span>
              <input id="b-title" type="text" value="${escapeHtml(draft.title)}" placeholder="Caesarea & Haifa Coast" />
            </label>
            <label class="builder-field">
              <span>${escapeHtml(i18n.t("builderTripTitleHe"))}</span>
              <input id="b-title-he" type="text" dir="rtl" value="${escapeHtml(draft.title_he)}" placeholder="קיסריה וחיפה" />
            </label>
            <label class="builder-field">
              <span>${escapeHtml(i18n.t("builderTripTitleRu"))}</span>
              <input id="b-title-ru" type="text" value="${escapeHtml(draft.title_ru)}" placeholder="Кейсария и Хайфа" />
            </label>
          </div>

          <div class="builder-grid builder-grid--3">
            <label class="builder-field">
              <span>${escapeHtml(i18n.t("builderRegion"))}</span>
              <input id="b-region" type="text" value="${escapeHtml(draft.region)}" />
            </label>
            <label class="builder-field">
              <span>${escapeHtml(i18n.t("builderDuration"))}</span>
              <input id="b-duration" type="text" value="${escapeHtml(draft.duration)}" />
            </label>
            <label class="builder-field">
              <span>${escapeHtml(i18n.t("builderDifficulty"))}</span>
              <select id="b-difficulty">
                <option value="Easy" ${draft.difficulty === "Easy" ? "selected" : ""}>Easy</option>
                <option value="Moderate" ${draft.difficulty === "Moderate" ? "selected" : ""}>Moderate</option>
                <option value="Challenging" ${draft.difficulty === "Challenging" ? "selected" : ""}>Challenging</option>
              </select>
            </label>
          </div>

          <div class="builder-grid builder-grid--2-color">
            <label class="builder-field">
              <span>${escapeHtml(i18n.t("builderMeeting"))}</span>
              <input id="b-meeting" type="text" value="${escapeHtml(draft.meetingPoint)}" />
            </label>
            <label class="builder-field">
              <span>${escapeHtml(i18n.t("builderColor"))}</span>
              <input id="b-color" type="color" value="${escapeHtml(draft.color || "#e07a5f")}" />
            </label>
          </div>

          <label class="builder-field">
            <span>${escapeHtml(i18n.t("builderSummary"))}</span>
            <textarea id="b-summary" rows="2">${escapeHtml(draft.summary)}</textarea>
          </label>

          <div class="builder-grid builder-grid--2">
            <label class="builder-field">
              <span>${escapeHtml(i18n.t("builderPacking"))}</span>
              <textarea id="b-packing" rows="3">${escapeHtml(draft.packingText)}</textarea>
            </label>
            <label class="builder-field">
              <span>${escapeHtml(i18n.t("builderTips"))}</span>
              <textarea id="b-tips" rows="3">${escapeHtml(draft.tipsText)}</textarea>
            </label>
          </div>

          <div class="builder-stops-header">
            <h3>${escapeHtml(i18n.t("builderStopsHeading"))} (${draft.stops.length})</h3>
            <button id="b-add-stop" type="button" class="builder-add-stop-btn">${escapeHtml(
              i18n.t("builderAddStop")
            )}</button>
          </div>

          <div class="builder-stops-list">
            ${stopsHtml}
          </div>
        </div>

        <footer class="builder-modal__footer">
          <button id="b-preview-btn" type="button" class="builder-btn builder-btn--primary">
            ${escapeHtml(i18n.t("builderPreviewBtn"))}
          </button>
          <button id="b-download-btn" type="button" class="builder-btn">
            ${escapeHtml(i18n.t("builderDownloadBtn"))}
          </button>
          <button id="b-copy-btn" type="button" class="builder-btn">
            ${escapeHtml(i18n.t("builderCopyBtn"))}
          </button>
        </footer>
      </div>
    `;

    wireModalEvents();
  }

  function wireModalEvents() {
    const i18n = window.TripI18n;

    modalEl.querySelectorAll("[data-builder-close]").forEach((el) => {
      el.addEventListener("click", close);
    });

    const templateSel = modalEl.querySelector("#b-template-select");
    if (templateSel) {
      templateSel.addEventListener("change", () => {
        const chosen = templateSel.value;
        editingExistingId = chosen;
        if (chosen === "__new__") {
          draft = createEmptyDraft();
        } else {
          const trips = typeof getTripsFn === "function" ? getTripsFn() : [];
          const found = trips.find((t) => t.id === chosen);
          draft = found ? tripToDraft(found) : createEmptyDraft();
        }
        renderModal();
      });
    }

    const addStopBtn = modalEl.querySelector("#b-add-stop");
    if (addStopBtn) {
      addStopBtn.addEventListener("click", () => {
        syncFormValuesToDraft();
        const prev = draft.stops[draft.stops.length - 1];
        draft.stops.push({
          name: "",
          time: "12:00",
          duration: "1 hr",
          lat: prev ? Number((prev.lat + 0.04).toFixed(4)) : 31.77,
          lng: prev ? Number((prev.lng + 0.04).toFixed(4)) : 35.22,
          description: "",
          photo: ""
        });
        renderModal();
      });
    }

    modalEl.querySelectorAll("[data-remove-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        syncFormValuesToDraft();
        const idx = Number(btn.dataset.removeIdx);
        if (draft.stops.length > 1) {
          draft.stops.splice(idx, 1);
          renderModal();
        }
      });
    });

    modalEl.querySelectorAll("[data-pick-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        syncFormValuesToDraft();
        const stopIdx = Number(btn.dataset.pickIdx);
        modalEl.hidden = true;

        // Collapse mobile bottom sheet temporarily so user sees the full Israel map
        const panel = document.getElementById("trip-panel");
        const prevSheet = panel ? panel.dataset.sheetState : "half";
        if (panel && window.innerWidth <= 860) {
          panel.dataset.sheetState = "collapsed";
        }

        if (typeof showToastFn === "function") {
          showToastFn(i18n.t("builderPickPrompt", stopIdx + 1));
        }

        window.TripMapView.startCoordinatePick(({ lat, lng }) => {
          if (draft && draft.stops[stopIdx]) {
            draft.stops[stopIdx].lat = lat;
            draft.stops[stopIdx].lng = lng;
          }
          if (panel && window.innerWidth <= 860) {
            panel.dataset.sheetState = prevSheet;
          }
          modalEl.hidden = false;
          renderModal();
        });
      });
    });

    const previewBtn = modalEl.querySelector("#b-preview-btn");
    if (previewBtn) {
      previewBtn.addEventListener("click", () => {
        const built = buildTripObjectFromDraft();
        if (!built) {
          if (typeof showToastFn === "function") {
            showToastFn(i18n.t("builderMinStopsToast"));
          }
          return;
        }
        draft.id = built.id;
        editingExistingId = built.id;
        if (typeof onUpsertTripFn === "function") {
          onUpsertTripFn(built);
        }
        close();
        if (typeof showToastFn === "function") {
          showToastFn(i18n.t("builderSavedToast"));
        }
      });
    }

    const downloadBtn = modalEl.querySelector("#b-download-btn");
    if (downloadBtn) {
      downloadBtn.addEventListener("click", () => {
        const built = buildTripObjectFromDraft();
        if (!built) {
          if (typeof showToastFn === "function") {
            showToastFn(i18n.t("builderMinStopsToast"));
          }
          return;
        }
        draft.id = built.id;
        editingExistingId = built.id;
        if (typeof onUpsertTripFn === "function") {
          onUpsertTripFn(built);
        }
        const allTrips = typeof getTripsFn === "function" ? getTripsFn() : [built];
        const jsonBlob = new Blob([JSON.stringify(allTrips, null, 2) + "\n"], {
          type: "application/json;charset=utf-8"
        });
        const dlUrl = URL.createObjectURL(jsonBlob);
        const a = document.createElement("a");
        a.href = dlUrl;
        a.download = "trips.json";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(dlUrl);

        if (typeof showToastFn === "function") {
          showToastFn(i18n.t("builderDownloadedToast"));
        }
      });
    }

    const copyBtn = modalEl.querySelector("#b-copy-btn");
    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        const built = buildTripObjectFromDraft();
        if (!built) {
          if (typeof showToastFn === "function") {
            showToastFn(i18n.t("builderMinStopsToast"));
          }
          return;
        }
        const jsonText = JSON.stringify(built, null, 2);
        try {
          await navigator.clipboard.writeText(jsonText);
        } catch (_) {
          // Ignore
        }
        if (typeof showToastFn === "function") {
          showToastFn(i18n.t("builderCopiedToast"));
        }
      });
    }
  }

  function open(activeTripId) {
    if (!modalEl) return;
    window.TripMapView.cancelCoordinatePick();

    const trips = typeof getTripsFn === "function" ? getTripsFn() : [];
    const current = activeTripId && trips.find((t) => t.id === activeTripId);

    if (!draft) {
      if (current) {
        editingExistingId = current.id;
        draft = tripToDraft(current);
      } else {
        editingExistingId = "__new__";
        draft = createEmptyDraft();
      }
    }

    modalEl.hidden = false;
    renderModal();
  }

  function close() {
    if (!modalEl) return;
    modalEl.hidden = true;
  }

  function init(options = {}) {
    modalEl = document.getElementById("trip-builder-modal");
    getTripsFn = options.getTrips;
    onUpsertTripFn = options.onUpsertTrip;
    showToastFn = options.showToast;

    const openBtn = document.getElementById("open-builder-btn");
    if (openBtn) {
      openBtn.addEventListener("click", () => {
        const activeId =
          typeof options.getActiveTripId === "function"
            ? options.getActiveTripId()
            : null;
        open(activeId);
      });
    }

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modalEl && !modalEl.hidden) {
        close();
      }
    });
  }

  window.TripBuilder = {
    init,
    open,
    close
  };
})();
