/**
 * app.js — Phase 1 UI State, Trip Selector & Mobile Draggable Bottom Sheet
 */
(function () {
  // Embedded fallback matching data/trips.json so double-clicking index.html (file://) works too
  const FALLBACK_TRIPS = [
    {
      id: "dead-sea-masada",
      title: "Masada Sunrise & Dead Sea",
      region: "Judean Desert",
      summary:
        "Early desert ascent to Masada fortress, oasis walk at Ein Gedi waterfalls, and an afternoon float at the Dead Sea.",
      duration: "10 hours",
      difficulty: "Moderate",
      meetingPoint: "Tel Aviv Savidor Central Station",
      color: "#e07a5f",
      stops: [
        {
          order: 1,
          name: "Pickup – Tel Aviv Savidor",
          lat: 32.0837,
          lng: 34.7982,
          time: "05:30",
          duration: "15 min",
          description:
            "Morning meetup outside the main east entrance before heading south toward the Judean Desert.",
          photos: []
        },
        {
          order: 2,
          name: "Sea Level Lookout",
          lat: 31.7894,
          lng: 35.3471,
          time: "06:45",
          duration: "20 min",
          description:
            "Quick desert viewpoint and coffee stop at the 0m sea-level marker with panoramic canyon views.",
          photos: []
        },
        {
          order: 3,
          name: "Masada National Park",
          lat: 31.3156,
          lng: 35.3536,
          time: "07:45",
          duration: "2.5 hrs",
          description:
            "Explore King Herod's clifftop fortress overlooking the Dead Sea and Moab mountains.",
          photos: []
        },
        {
          order: 4,
          name: "Ein Gedi Nature Reserve",
          lat: 31.4665,
          lng: 35.3886,
          time: "10:45",
          duration: "1.5 hrs",
          description:
            "Easy shaded canyon walk along Nahal David to David's Waterfall, spotting ibex and hyrax.",
          photos: []
        },
        {
          order: 5,
          name: "Ein Bokek Beach – Dead Sea",
          lat: 31.1994,
          lng: 35.3631,
          time: "13:00",
          duration: "2 hrs",
          description:
            "Lunch break, mineral mud experience, and effortless floating at the lowest point on Earth.",
          photos: []
        }
      ]
    },
    {
      id: "jerusalem-old-city",
      title: "Jerusalem Old City & Markets",
      region: "Jerusalem Hills",
      summary:
        "Panoramic Mount of Olives lookout, walk through the Old City quarters, and tasting tour at Mahane Yehuda Market.",
      duration: "8.5 hours",
      difficulty: "Easy",
      meetingPoint: "Jaffa Gate, Jerusalem",
      color: "#2a6f97",
      stops: [
        {
          order: 1,
          name: "Mount of Olives Lookout",
          lat: 31.7781,
          lng: 35.2436,
          time: "08:30",
          duration: "45 min",
          description:
            "Sweeping morning view over the entire Old City walls, golden Dome of the Rock, and Kidron Valley.",
          photos: []
        },
        {
          order: 2,
          name: "Jaffa Gate & Tower of David",
          lat: 31.7765,
          lng: 35.2278,
          time: "09:30",
          duration: "1 hr",
          description:
            "Enter the historic walls and trace layers of ancient stones from Roman to Ottoman eras.",
          photos: []
        },
        {
          order: 3,
          name: "Old City Quarters & Western Wall",
          lat: 31.7767,
          lng: 35.2345,
          time: "10:45",
          duration: "2.5 hrs",
          description:
            "Guided walk along the Roman Cardo, rooftops lookout, Church of the Holy Sepulchre, and Western Wall plaza.",
          photos: []
        },
        {
          order: 4,
          name: "Mahane Yehuda Shuk",
          lat: 31.785,
          lng: 35.2124,
          time: "13:45",
          duration: "2 hrs",
          description:
            "Bustling market alleys with fresh pita, tahini, halva tastings, local spices, and specialty coffee.",
          photos: []
        }
      ]
    },
    {
      id: "galilee-golan",
      title: "Sea of Galilee & Golan Springs",
      region: "North & Golan",
      summary:
        "Lush waterfalls at Banias, volcanic viewpoints in the Golan Heights, boutique winery stop, and sunset over the Kinneret.",
      duration: "11 hours",
      difficulty: "Moderate",
      meetingPoint: "Haifa Hof HaCarmel / Tel Aviv",
      color: "#3d8b6e",
      stops: [
        {
          order: 1,
          name: "Mount Arbel Cliff Viewpoint",
          lat: 32.8241,
          lng: 35.4988,
          time: "08:30",
          duration: "1 hr",
          description:
            "Dramatic cliffside trail overlooking the Sea of Galilee and snow-capped Mount Hermon on clear days.",
          photos: []
        },
        {
          order: 2,
          name: "Banias Waterfall Trail",
          lat: 33.2447,
          lng: 35.6852,
          time: "10:30",
          duration: "1.5 hrs",
          description:
            "Suspended wooden walkway above rushing turquoise rapids leading to Israel's most powerful waterfall.",
          photos: []
        },
        {
          order: 3,
          name: "Mount Bental Lookout",
          lat: 33.1292,
          lng: 35.7858,
          time: "12:45",
          duration: "1 hr",
          description:
            "360-degree volcanic summit panorama across the Golan valleys with coffee at Coffee Annan.",
          photos: []
        },
        {
          order: 4,
          name: "Sea of Galilee Promenade",
          lat: 32.8744,
          lng: 35.5653,
          time: "15:30",
          duration: "1.5 hrs",
          description:
            "Relaxing lakeshore stop along the northern Kinneret before the scenic drive home.",
          photos: []
        }
      ]
    }
  ];

  const state = {
    trips: [],
    activeTripId: null
  };

  const els = {
    select: document.getElementById("trip-select"),
    cards: document.getElementById("trip-cards"),
    tripCount: document.getElementById("trip-count"),
    overview: document.getElementById("trip-overview"),
    timeline: document.getElementById("timeline-list"),
    stopsCount: document.getElementById("stops-count"),
    bookCta: document.getElementById("book-cta"),
    panel: document.getElementById("trip-panel"),
    sheetHandle: document.getElementById("sheet-handle"),
    sheetLabel: document.getElementById("sheet-summary-label"),
    sheetHint: document.getElementById("sheet-toggle-hint")
  };

  async function loadTrips() {
    try {
      const response = await fetch("data/trips.json");
      if (!response.ok) throw new Error("Failed to fetch trips.json");
      return await response.json();
    } catch (err) {
      return FALLBACK_TRIPS;
    }
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str ?? "";
    return div.innerHTML;
  }

  function renderSelectors() {
    els.tripCount.textContent = `${state.trips.length} ${
      state.trips.length === 1 ? "route" : "routes"
    }`;

    // Topbar dropdown
    els.select.innerHTML = state.trips
      .map(
        (trip) =>
          `<option value="${escapeHtml(trip.id)}" ${
            trip.id === state.activeTripId ? "selected" : ""
          }>${escapeHtml(trip.title)}</option>`
      )
      .join("");

    // Horizontal trip cards
    els.cards.innerHTML = state.trips
      .map((trip) => {
        const isActive = trip.id === state.activeTripId;
        return `
          <button
            type="button"
            role="option"
            aria-selected="${isActive}"
            class="trip-card ${isActive ? "is-active" : ""}"
            style="--trip-color: ${escapeHtml(trip.color || "#e07a5f")}"
            data-trip-id="${escapeHtml(trip.id)}"
          >
            <span class="trip-card__region">
              <span class="trip-card__dot"></span>
              ${escapeHtml(trip.region || "Israel")}
            </span>
            <span class="trip-card__title">${escapeHtml(trip.title)}</span>
            <span class="trip-card__meta">${escapeHtml(trip.duration)} &bull; ${
          trip.stops.length
        } stops</span>
          </button>
        `;
      })
      .join("");

    els.cards.querySelectorAll(".trip-card").forEach((card) => {
      card.addEventListener("click", () => {
        selectTrip(card.dataset.tripId);
      });
    });
  }

  function renderActiveTrip() {
    const trip = state.trips.find((t) => t.id === state.activeTripId);
    if (!trip) return;

    const accent = trip.color || "#e07a5f";
    els.panel.style.setProperty("--trip-color", accent);

    // Update mobile handle summary
    if (els.sheetLabel) {
      els.sheetLabel.textContent = `${trip.title} (${trip.stops.length} stops)`;
    }

    // Update WhatsApp Book / Contact link with current trip title
    if (els.bookCta) {
      const msg = encodeURIComponent(
        `Hi! I'm interested in joining the "${trip.title}" trip. Could you share upcoming dates and details?`
      );
      els.bookCta.href = `https://wa.me/?text=${msg}`;
    }

    // Render Trip Overview Card
    els.overview.innerHTML = `
      <h1 class="trip-overview__title">${escapeHtml(trip.title)}</h1>
      <p class="trip-overview__summary">${escapeHtml(trip.summary)}</p>
      <div class="trip-meta-grid">
        <span class="meta-pill"><span class="meta-pill__label">Duration:</span> ${escapeHtml(
          trip.duration
        )}</span>
        <span class="meta-pill"><span class="meta-pill__label">Level:</span> ${escapeHtml(
          trip.difficulty
        )}</span>
        <span class="meta-pill"><span class="meta-pill__label">Meet:</span> ${escapeHtml(
          trip.meetingPoint
        )}</span>
      </div>
    `;

    // Render Timeline List
    els.stopsCount.textContent = `${trip.stops.length} stops`;
    els.timeline.innerHTML = trip.stops
      .map(
        (stop) => `
        <li class="timeline-item" data-stop-order="${stop.order}">
          <span class="timeline-item__badge">${escapeHtml(String(stop.order))}</span>
          <div class="timeline-item__card">
            <div class="timeline-item__top">
              <h3 class="timeline-item__name">${escapeHtml(stop.name)}</h3>
              <span class="timeline-item__time">${escapeHtml(stop.time)}</span>
            </div>
            <p class="timeline-item__desc">${escapeHtml(stop.description)}</p>
            <span class="timeline-item__submeta">Stay: ${escapeHtml(stop.duration)}</span>
          </div>
        </li>
      `
      )
      .join("");
  }

  function selectTrip(tripId) {
    if (!tripId || tripId === state.activeTripId) return;
    state.activeTripId = tripId;
    renderSelectors();
    renderActiveTrip();

    const activeTrip = state.trips.find((t) => t.id === tripId);
    if (activeTrip) {
      window.TripMapView.renderTrip(activeTrip, { animate: true });
    }
  }

  /**
   * Mobile Bottom Sheet — Supports tap cycling & smooth vertical touch/pointer dragging
   */
  function initMobileBottomSheet() {
    if (!els.panel || !els.sheetHandle) return;

    const STATES = ["collapsed", "half", "expanded"];
    const HINT_LABELS = {
      collapsed: "Tap to open",
      half: "Expand / hide",
      expanded: "Minimize"
    };

    function setSheetState(nextState) {
      els.panel.dataset.sheetState = nextState;
      if (els.sheetHint) {
        els.sheetHint.textContent = HINT_LABELS[nextState] || "Tap or drag";
      }
    }

    function cycleSheetState() {
      const current = els.panel.dataset.sheetState || "half";
      const next =
        current === "collapsed"
          ? "half"
          : current === "half"
          ? "expanded"
          : "collapsed";
      setSheetState(next);
    }

    let startY = 0;
    let startTranslateY = 0;
    let currentTranslateY = 0;
    let dragging = false;
    let moved = false;

    function getCurrentTranslateY() {
      const style = window.getComputedStyle(els.panel);
      const matrix = new DOMMatrixReadOnly(style.transform);
      return matrix.m42 || 0;
    }

    els.sheetHandle.addEventListener("pointerdown", (e) => {
      if (window.innerWidth > 860) return;
      dragging = true;
      moved = false;
      startY = e.clientY;
      startTranslateY = getCurrentTranslateY();
      currentTranslateY = startTranslateY;
      els.panel.classList.add("is-dragging");
      els.sheetHandle.setPointerCapture(e.pointerId);
    });

    els.sheetHandle.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const deltaY = e.clientY - startY;
      if (Math.abs(deltaY) > 6) moved = true;
      if (!moved) return;

      const panelHeight = els.panel.offsetHeight;
      const maxOffset = Math.max(0, panelHeight - 62);
      currentTranslateY = Math.min(
        maxOffset,
        Math.max(0, startTranslateY + deltaY)
      );
      els.panel.style.transform = `translateY(${currentTranslateY}px)`;
    });

    function finishPointer(e) {
      if (!dragging) return;
      dragging = false;
      els.panel.classList.remove("is-dragging");
      els.panel.style.transform = "";

      if (!moved) {
        cycleSheetState();
        return;
      }

      const panelHeight = els.panel.offsetHeight || 1;
      const ratio = currentTranslateY / panelHeight;

      if (ratio < 0.24) {
        setSheetState("expanded");
      } else if (ratio < 0.65) {
        setSheetState("half");
      } else {
        setSheetState("collapsed");
      }
    }

    els.sheetHandle.addEventListener("pointerup", finishPointer);
    els.sheetHandle.addEventListener("pointercancel", finishPointer);

    els.sheetHandle.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        cycleSheetState();
      }
    });
  }

  async function bootstrap() {
    window.TripMapView.initMap();
    window.TripGallery.init();
    initMobileBottomSheet();

    state.trips = await loadTrips();
    if (state.trips.length > 0) {
      state.activeTripId = state.trips[0].id;
      renderSelectors();
      renderActiveTrip();
      window.TripMapView.renderTrip(state.trips[0], { animate: false });
    }

    els.select.addEventListener("change", (e) => {
      selectTrip(e.target.value);
    });
  }

  document.addEventListener("DOMContentLoaded", bootstrap);
})();
