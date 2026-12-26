/**
 * i18n.js — Trilingual English / Hebrew (RTL) / Russian Localization Manager
 */
(function () {
  const STORAGE_KEY = "tripmap_lang";
  const SUPPORTED_LANGS = ["en", "he", "ru"];

  const STRINGS = {
    en: {
      brandTitle: "Israel TripMap",
      brandSubtitle: "Guided Routes & Itineraries",
      selectTripAria: "Select a trip",
      bookAsk: "Book / Ask",
      featuredTrips: "Featured Trips",
      scheduleStops: "Trip Schedule & Stops",
      searchPlaceholder: "Search trips, places, or stops...",
      clearSearch: "Clear search",
      filterAllRegions: "All Regions",
      filterAllLevels: "All Levels",
      noTripsFound: "No trips match your current search or filter.",
      resetFilters: "Reset Filters",
      routeSingle: "{0} route",
      routePlural: "{0} routes",
      routeFiltered: "{0} of {1} routes",
      stopsCount: "{0} stops",
      durationLabel: "Duration:",
      levelLabel: "Level:",
      meetLabel: "Meet:",
      stayLabel: "Stay:",
      stopOfTotal: "Stop {0} of {1}",
      stopShort: "Stop {0}",
      prevPhotosBtn: "Previous Trip Photos ({0})",
      shareTripBtn: "Share Trip",
      linkCopiedToast: "Shareable trip link copied!",
      viewPhotoSingle: "View previous trip photo",
      viewPhotoPlural: "View {0} photos",
      photoBadge: "Photo",
      waze: "Waze",
      googleMaps: "Google Maps",
      fitRoute: "Fit Route",
      israelOverview: "Israel",
      tracingRoute: "Tracing road route...",
      directPathSuffix: "direct path",
      driveHoursMins: "{0}h {1}m drive",
      driveMins: "{0} min drive",
      kmUnit: "{0} km",
      sheetTapOpen: "Tap to open",
      sheetExpandHide: "Expand / hide",
      sheetMinimize: "Minimize",
      sheetTapDrag: "Tap or drag",
      whatsappPrompt:
        'Hi! I\'m interested in joining the "{0}" trip. Could you share upcoming dates and details?'
    },
    he: {
      brandTitle: "מפת טיולים בישראל",
      brandSubtitle: "מסלולים ולוחות זמנים אינטראקטיביים",
      selectTripAria: "בחירת מסלול טיול",
      bookAsk: "להזמנה / שאלות",
      featuredTrips: "מסלולי טיול",
      scheduleStops: "לוח זמנים ותחנות",
      searchPlaceholder: "חיפוש טיול, אזור או תחנה...",
      clearSearch: "ניקוי חיפוש",
      filterAllRegions: "כל האזורים",
      filterAllLevels: "כל הרמות",
      noTripsFound: "לא נמצאו טיולים התואמים לחיפוש או לסינון.",
      resetFilters: "איפוס סינון",
      routeSingle: "מסלול {0}",
      routePlural: "{0} מסלולים",
      routeFiltered: "{0} מתוך {1} מסלולים",
      stopsCount: "{0} תחנות",
      durationLabel: "משך:",
      levelLabel: "קושי:",
      meetLabel: "מפגש:",
      stayLabel: "שהייה:",
      stopOfTotal: "תחנה {0} מתוך {1}",
      stopShort: "תחנה {0}",
      prevPhotosBtn: "תמונות מטיולים קודמים ({0})",
      shareTripBtn: "שיתוף מסלול",
      linkCopiedToast: "הקישור למסלול הועתק!",
      viewPhotoSingle: "צפייה בתמונה מטיול קודם",
      viewPhotoPlural: "צפייה ב-{0} תמונות",
      photoBadge: "תמונה",
      waze: "Waze",
      googleMaps: "מפות Google",
      fitRoute: "מיקוד במסלול",
      israelOverview: "כל ישראל",
      tracingRoute: "מחשב מסלול נסיעה...",
      directPathSuffix: "קו ישיר",
      driveHoursMins: "{0} ש׳ ו-{1} דק׳ נסיעה",
      driveMins: "{0} דק׳ נסיעה",
      kmUnit: "{0} ק״מ",
      sheetTapOpen: "הקש לפתיחה",
      sheetExpandHide: "הרחבה / הסתרה",
      sheetMinimize: "מזעור",
      sheetTapDrag: "הקש או גרור",
      whatsappPrompt:
        'היי! אשמח לשמוע פרטים ותאריכים קרובים לטיול "{0}".'
    },
    ru: {
      brandTitle: "Туры по Израилю",
      brandSubtitle: "Интерактивные маршруты и расписание",
      selectTripAria: "Выберите маршрут экскурсии",
      bookAsk: "Запись / Вопрос",
      featuredTrips: "Маршруты поездок",
      scheduleStops: "Расписание и остановки",
      searchPlaceholder: "Поиск тура, региона или места...",
      clearSearch: "Очистить поиск",
      filterAllRegions: "Все регионы",
      filterAllLevels: "Любая сложность",
      noTripsFound: "По вашему запросу маршруты не найдены.",
      resetFilters: "Сбросить фильтры",
      routeSingle: "{0} маршрут",
      routePlural: "{0} маршрутов",
      routeFiltered: "{0} из {1} маршрутов",
      stopsCount: "{0} остановок",
      durationLabel: "Длительность:",
      levelLabel: "Сложность:",
      meetLabel: "Встреча:",
      stayLabel: "На месте:",
      stopOfTotal: "Остановка {0} из {1}",
      stopShort: "Остановка {0}",
      prevPhotosBtn: "Фото прошлых поездок ({0})",
      shareTripBtn: "Поделиться",
      linkCopiedToast: "Ссылка на маршрут скопирована!",
      viewPhotoSingle: "Смотреть фото прошлых поездок",
      viewPhotoPlural: "Смотреть {0} фото",
      photoBadge: "Фото",
      waze: "Waze",
      googleMaps: "Google Карты",
      fitRoute: "Весь маршрут",
      israelOverview: "Израиль",
      tracingRoute: "Построение маршрута по дорогам...",
      directPathSuffix: "прямая линия",
      driveHoursMins: "{0} ч {1} мин в пути",
      driveMins: "{0} мин в пути",
      kmUnit: "{0} км",
      sheetTapOpen: "Нажмите, чтобы открыть",
      sheetExpandHide: "Развернуть / скрыть",
      sheetMinimize: "Свернуть",
      sheetTapDrag: "Нажмите или потяните",
      whatsappPrompt:
        "Здравствуйте! Меня интересует поездка «{0}». Подскажите ближайшие даты и подробности?"
    }
  };

  let currentLang = "en";
  const listeners = [];

  function isSupported(lang) {
    return SUPPORTED_LANGS.includes(lang);
  }

  function ruPlural(num, one, few, many) {
    const n = Math.abs(Number(num)) % 100;
    const n1 = n % 10;
    if (n > 10 && n < 20) return many;
    if (n1 > 1 && n1 < 5) return few;
    if (n1 === 1) return one;
    return many;
  }

  function detectInitialLang() {
    try {
      const params = new URLSearchParams(window.location.search);
      const urlLang = params.get("lang");
      if (isSupported(urlLang)) return urlLang;
    } catch (_) {
      // Ignore URL parse errors
    }

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (isSupported(saved)) return saved;
    } catch (_) {
      // Ignore storage errors
    }

    return "en";
  }

  function t(key, ...args) {
    // Native Russian pluralization for route & stop counters
    if (currentLang === "ru" && args.length > 0) {
      if (key === "routeSingle" || key === "routePlural") {
        const noun = ruPlural(args[0], "маршрут", "маршрута", "маршрутов");
        return `${args[0]} ${noun}`;
      }
      if (key === "stopsCount") {
        const noun = ruPlural(args[0], "остановка", "остановки", "остановок");
        return `${args[0]} ${noun}`;
      }
    }

    const dict = STRINGS[currentLang] || STRINGS.en;
    let template = dict[key] ?? STRINGS.en[key] ?? key;
    args.forEach((val, idx) => {
      template = template.replace(new RegExp(`\\{${idx}\\}`, "g"), String(val));
    });
    return template;
  }

  /**
   * Reads localized property from trip/stop/photo objects (e.g., title_ru or title_he, falling back to title).
   */
  function field(obj, prop) {
    if (!obj) return "";
    if (currentLang === "he") {
      return obj[`${prop}_he`] || obj[prop] || obj[`${prop}_ru`] || "";
    }
    if (currentLang === "ru") {
      return obj[`${prop}_ru`] || obj[prop] || obj[`${prop}_he`] || "";
    }
    return obj[prop] || obj[`${prop}_he`] || obj[`${prop}_ru`] || "";
  }

  function applyDocumentDirection() {
    const isRtl = currentLang === "he";
    document.documentElement.lang = currentLang;
    document.documentElement.dir = isRtl ? "rtl" : "ltr";

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      el.placeholder = t(el.dataset.i18nPlaceholder);
    });

    document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
      el.setAttribute("aria-label", t(el.dataset.i18nAria));
    });

    document.querySelectorAll(".lang-switcher__btn[data-lang]").forEach((btn) => {
      const active = btn.dataset.lang === currentLang;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
  }

  function setLang(nextLang, options = {}) {
    if (!isSupported(nextLang)) return;
    const changed = nextLang !== currentLang;
    currentLang = nextLang;

    try {
      localStorage.setItem(STORAGE_KEY, currentLang);
    } catch (_) {
      // Ignore storage errors
    }

    applyDocumentDirection();

    if (changed && !options.silent) {
      listeners.forEach((fn) => fn(currentLang));
    }
  }

  function getLang() {
    return currentLang;
  }

  function isRtl() {
    return currentLang === "he";
  }

  function onChange(fn) {
    if (typeof fn === "function") {
      listeners.push(fn);
    }
  }

  function init() {
    currentLang = detectInitialLang();
    applyDocumentDirection();

    document.querySelectorAll(".lang-switcher__btn[data-lang]").forEach((btn) => {
      btn.addEventListener("click", () => {
        setLang(btn.dataset.lang);
      });
    });
  }

  window.TripI18n = {
    init,
    t,
    field,
    getLang,
    setLang,
    isRtl,
    onChange
  };
})();
