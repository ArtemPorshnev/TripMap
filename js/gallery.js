/**
 * gallery.js — Phase 4 Optimized Photo Lightbox (Thumb Compression, Preloading, Bilingual & Mobile Swipe)
 */
(function () {
  let items = [];
  let currentIndex = 0;
  let isOpen = false;
  let els = {};

  function escapeSvgText(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /**
   * Generates a lightweight thumbnail URL (~25 KB instead of ~200+ KB) for mobile data savings
   * when using Wikimedia Commons Special:FilePath or explicit photo.thumb entries.
   */
  function deriveThumbnailUrl(src, explicitThumb) {
    if (explicitThumb) return explicitThumb;
    if (!src || typeof src !== "string") return src;
    if (src.includes("commons.wikimedia.org/wiki/Special:FilePath/")) {
      if (/[?&]width=\d+/.test(src)) {
        return src.replace(/([?&])width=\d+/, "$1width=420");
      }
      return `${src}${src.includes("?") ? "&" : "?"}width=420`;
    }
    return src;
  }

  /**
   * Generates a scenic SVG postcard data-URI fallback if a remote/local photo is offline.
   */
  function buildFallbackPostcard(title, subtitle, accentColor) {
    const color = accentColor || "#e07a5f";
    const safeTitle = escapeSvgText(title || "Israel Trip Stop");
    const safeSub = escapeSvgText(subtitle || "Previous Trip Highlight");
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 600" width="960" height="600">
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#1e3a5f"/>
            <stop offset="55%" stop-color="${escapeSvgText(color)}"/>
            <stop offset="100%" stop-color="#f4ccb0"/>
          </linearGradient>
        </defs>
        <rect width="960" height="600" fill="url(#sky)"/>
        <circle cx="740" cy="160" r="62" fill="rgba(255,255,255,0.22)"/>
        <path d="M0 430 Q220 330 430 410 T960 365 L960 600 L0 600 Z" fill="rgba(26,36,51,0.34)"/>
        <path d="M0 485 Q320 400 620 470 T960 445 L960 600 L0 600 Z" fill="rgba(26,36,51,0.58)"/>
        <text x="64" y="495" fill="#ffffff" font-family="Plus Jakarta Sans, Manrope, Heebo, system-ui, sans-serif" font-size="38" font-weight="700">${safeTitle}</text>
        <text x="64" y="538" fill="rgba(255,255,255,0.82)" font-family="Plus Jakarta Sans, Manrope, Heebo, system-ui, sans-serif" font-size="22" font-weight="500">${safeSub}</text>
      </svg>
    `.trim();
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
  }

  /**
   * Normalizes stop.photos entries with localized captions & optimized thumbnail URLs.
   */
  function normalizeStopPhotos(stop, trip) {
    if (!stop || !Array.isArray(stop.photos)) return [];
    const i18n = window.TripI18n;
    const accent = (trip && trip.color) || "#e07a5f";
    const tripTitle = i18n ? i18n.field(trip, "title") : (trip && trip.title) || "Israel Trip";
    const stopName = i18n ? i18n.field(stop, "name") : stop.name;

    return stop.photos
      .map((entry, idx) => {
        if (!entry) return null;
        const fullSrc = typeof entry === "string" ? entry : entry.src;
        if (!fullSrc) return null;

        const thumbSrc = deriveThumbnailUrl(
          fullSrc,
          typeof entry === "object" ? entry.thumb : null
        );

        let caption = `${stopName} — ${tripTitle}`;
        if (typeof entry === "object") {
          const localizedCaption = i18n ? i18n.field(entry, "caption") : entry.caption;
          if (localizedCaption) caption = localizedCaption;
        }

        return {
          src: fullSrc,
          thumbSrc,
          caption,
          stopName,
          stopOrder: stop.order,
          tripTitle,
          accent,
          fallbackSrc: buildFallbackPostcard(stopName, tripTitle, accent),
          key: `${stop.order}_${idx}`
        };
      })
      .filter(Boolean);
  }

  function collectTripPhotos(trip) {
    if (!trip || !Array.isArray(trip.stops)) return [];
    const sorted = [...trip.stops].sort((a, b) => (a.order || 0) - (b.order || 0));
    const all = [];
    sorted.forEach((stop) => {
      all.push(...normalizeStopPhotos(stop, trip));
    });
    return all;
  }

  /**
   * Preloads only the immediate neighbor slide once the lightbox is open so swipes feel instant.
   */
  function preloadNeighborSlides() {
    if (items.length <= 1) return;
    const nextItem = items[(currentIndex + 1) % items.length];
    if (nextItem && nextItem.src) {
      const preloader = new Image();
      preloader.decoding = "async";
      preloader.src = nextItem.src;
    }
  }

  function renderSlide() {
    if (!items.length || !els.root) return;
    const item = items[currentIndex];
    const i18n = window.TripI18n;

    els.step.textContent = item.stopOrder
      ? i18n
        ? i18n.t("stopShort", item.stopOrder)
        : `Stop ${item.stopOrder}`
      : item.tripTitle;
    els.step.style.background = item.accent || "#e07a5f";
    els.title.textContent = item.stopName || item.tripTitle;
    els.counter.textContent = `${currentIndex + 1} / ${items.length}`;
    els.caption.textContent = item.caption || "";

    els.img.classList.add("is-loading");
    els.img.onload = () => {
      els.img.classList.remove("is-loading");
      preloadNeighborSlides();
    };
    els.img.onerror = () => {
      if (els.img.src !== item.fallbackSrc) {
        els.img.src = item.fallbackSrc;
      }
      els.img.classList.remove("is-loading");
    };
    els.img.alt = item.caption || item.stopName || "Trip photo";
    els.img.src = item.src;

    const showNav = items.length > 1;
    els.prev.hidden = !showNav;
    els.next.hidden = !showNav;

    if (els.thumbs) {
      els.thumbs.hidden = !showNav;
      els.thumbs.querySelectorAll(".lightbox__thumb").forEach((btn, idx) => {
        const active = idx === currentIndex;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-selected", String(active));
        if (active) {
          btn.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
        }
      });
    }
  }

  function renderFilmstrip() {
    if (!els.thumbs) return;
    if (items.length <= 1) {
      els.thumbs.innerHTML = "";
      els.thumbs.hidden = true;
      return;
    }

    els.thumbs.hidden = false;
    els.thumbs.innerHTML = items
      .map(
        (item, idx) => `
        <button
          type="button"
          role="tab"
          class="lightbox__thumb ${idx === currentIndex ? "is-active" : ""}"
          aria-selected="${idx === currentIndex}"
          aria-label="Photo ${idx + 1}: ${escapeSvgText(item.stopName)}"
          data-idx="${idx}"
        >
          <img
            src="${escapeSvgText(item.thumbSrc || item.src)}"
            alt=""
            width="58"
            height="42"
            loading="lazy"
            decoding="async"
            data-fallback="${escapeSvgText(item.fallbackSrc)}"
          />
        </button>
      `
      )
      .join("");

    els.thumbs.querySelectorAll(".lightbox__thumb").forEach((btn) => {
      const img = btn.querySelector("img");
      if (img) {
        img.onerror = () => {
          if (img.dataset.fallback && img.src !== img.dataset.fallback) {
            img.src = img.dataset.fallback;
          }
        };
      }
      btn.addEventListener("click", () => {
        currentIndex = Number(btn.dataset.idx) || 0;
        renderSlide();
      });
    });
  }

  function step(delta) {
    if (items.length <= 1) return;
    currentIndex = (currentIndex + delta + items.length) % items.length;
    renderSlide();
  }

  function open(photoItems, startIndex = 0) {
    if (!Array.isArray(photoItems) || photoItems.length === 0 || !els.root) return;
    items = photoItems;
    currentIndex = Math.max(0, Math.min(startIndex, items.length - 1));
    isOpen = true;

    els.root.hidden = false;
    document.body.classList.add("has-lightbox");
    renderFilmstrip();
    renderSlide();
    els.close.focus();
  }

  function close() {
    if (!isOpen || !els.root) return;
    isOpen = false;
    els.root.hidden = true;
    document.body.classList.remove("has-lightbox");
  }

  function initSwipeGestures() {
    if (!els.stage) return;
    let startX = 0;
    let startY = 0;
    let tracking = false;

    els.stage.addEventListener(
      "touchstart",
      (e) => {
        if (!e.touches || e.touches.length !== 1) return;
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
        tracking = true;
      },
      { passive: true }
    );

    els.stage.addEventListener(
      "touchend",
      (e) => {
        if (!tracking || !e.changedTouches || !e.changedTouches.length) return;
        tracking = false;

        const dx = e.changedTouches[0].clientX - startX;
        const dy = e.changedTouches[0].clientY - startY;

        if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)) {
          step(dx < 0 ? 1 : -1);
        } else if (dy > 95 && Math.abs(dy) > Math.abs(dx) * 1.4) {
          close();
        }
      },
      { passive: true }
    );
  }

  function init() {
    els = {
      root: document.getElementById("photo-lightbox"),
      step: document.getElementById("lightbox-step"),
      title: document.getElementById("lightbox-title"),
      counter: document.getElementById("lightbox-counter"),
      close: document.getElementById("lightbox-close"),
      stage: document.getElementById("lightbox-stage"),
      prev: document.getElementById("lightbox-prev"),
      next: document.getElementById("lightbox-next"),
      img: document.getElementById("lightbox-img"),
      caption: document.getElementById("lightbox-caption"),
      thumbs: document.getElementById("lightbox-thumbs")
    };

    if (!els.root) return;

    els.close.addEventListener("click", close);
    els.prev.addEventListener("click", () => step(-1));
    els.next.addEventListener("click", () => step(1));

    els.root.querySelectorAll("[data-lightbox-close]").forEach((el) => {
      el.addEventListener("click", close);
    });

    els.stage.addEventListener("click", (e) => {
      if (e.target === els.stage) {
        close();
      }
    });

    document.addEventListener("keydown", (e) => {
      if (!isOpen) return;
      if (e.key === "Escape") {
        e.preventDefault();
        close();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        step(-1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        step(1);
      }
    });

    initSwipeGestures();
  }

  window.TripGallery = {
    init,
    open,
    close,
    normalizeStopPhotos,
    collectTripPhotos,
    buildFallbackPostcard
  };
})();
