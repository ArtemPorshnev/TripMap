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
        'Hi! I\'m interested in joining the "{0}" trip. Could you share upcoming dates and details?',
      tabItinerary: "Schedule ({0})",
      tabElevation: "Elevation",
      tabPacking: "Packing ({0}/{1})",
      elevTitle: "Route Elevation Profile",
      elevLoading: "Loading terrain elevation...",
      elevUnavailable: "Elevation profile unavailable offline.",
      elevLowest: "Lowest: {0} m",
      elevHighest: "Highest: {0} m",
      elevGain: "+{0} m climb",
      elevHint: "Tap any numbered point to focus that stop on the map",
      packingTitle: "What to Bring",
      packingReset: "Uncheck all",
      tipsTitle: "Traveler Tips",
      myLocation: "My GPS",
      locatingToast: "Finding your location...",
      locationDeniedToast: "Location permission denied in browser settings.",
      locationMacOsToast:
        "Location blocked by macOS: enable your browser in System Settings → Privacy & Security → Location Services (and keep Wi-Fi on).",
      locationFileProtocolToast:
        "Browser GPS requires HTTPS or localhost—open your live GitHub Pages link.",
      locationUnavailableToast:
        "Could not determine location—check that Wi-Fi / Location Services are turned on.",
      distanceFromMeet: "{0} km from Stop 1",
      approxDistanceFromMeet: "Approx. location • {0} km from Stop 1",
      youAreHere: "Your current GPS location",
      youAreHereApprox: "Approximate network location",
      builderOpenBtn: "+ Trip Builder",
      builderTitle: "Visual Trip Builder",
      builderSubtitle: "Create or edit a trip visually, preview it live, and export trips.json",
      builderLoadExisting: "Edit existing trip or start new:",
      builderNewTripOpt: "+ Create Brand-New Trip",
      builderTripTitle: "Trip Title (EN)",
      builderTripTitleHe: "Title in Hebrew (optional)",
      builderTripTitleRu: "Title in Russian (optional)",
      builderRegion: "Region",
      builderDuration: "Total Duration",
      builderDifficulty: "Difficulty",
      builderMeeting: "Meeting Point",
      builderColor: "Route Color",
      builderSummary: "Short Summary",
      builderPacking: "Packing List (one item per line)",
      builderTips: "Traveler Tips (one tip per line)",
      builderStopsHeading: "Trip Stops",
      builderAddStop: "+ Add Stop",
      builderPickOnMap: "Pick on Map",
      builderPickPrompt: "Tap anywhere on the map to set Stop {0} coordinates...",
      builderStopName: "Stop Name",
      builderStopTime: "Time",
      builderStopDuration: "Stay",
      builderStopDesc: "Short description",
      builderStopPhoto: "Photo URL or images/trips/... (optional)",
      builderRemoveStop: "Remove",
      builderPreviewBtn: "Preview on Map",
      builderDownloadBtn: "Download trips.json",
      builderCopyBtn: "Copy Trip JSON",
      builderSavedToast: "Trip applied to live map preview!",
      builderCopiedToast: "Trip JSON copied to clipboard!",
      builderDownloadedToast: "Updated trips.json downloaded!",
      builderMinStopsToast: "Please add at least 1 stop with a name and coordinates.",
      poiBarLabel: "Nearby:",
      poiParking: "Parking",
      poiWater: "Water",
      poiToilets: "Restrooms",
      poiViewpoint: "Viewpoints",
      poiFood: "Cafes & Food",
      poiShowAll: "All",
      poiHideAll: "Hide",
      poiLoading: "Loading nearby places...",
      poiErrorToast: "Nearby places server is busy—please try again shortly.",
      poiDistFromStop: "{0} m from Stop {1}",
      poiFree: "Free",
      poiPaid: "Paid",
      poiAccessible: "Wheelchair accessible",
      poiSourceOsm: "OpenStreetMap • Overpass API",
      radarBtnLabel: "Radar",
      radarBtnTitle: "Toggle live RainViewer precipitation radar",
      radarLiveBadge: "LIVE",
      radarPlay: "Play radar animation",
      radarPause: "Pause radar animation",
      radarHideTitle: "Hide rain radar from map",
      radarLoading: "Loading live rain radar...",
      radarErrorToast: "Rain radar service is temporarily unavailable.",
      radarLegendRain: "Rain",
      radarLegendSnow: "Snow",
      wxBtnLabel: "Weather",
      wxBtnTitle: "Toggle stop weather callouts on map",
      wxForecastLabel: "7-Day Weather:",
      wxTodayLive: "Today (Live)",
      wxFeelsLike: "Feels {0}°C",
      wxHighLow: "{0}° / {1}°C",
      wxWind: "{0} km/h",
      wxUv: "UV {0}",
      wxRainProb: "{0}% rain",
      wxSunrise: "Sunrise {0}",
      wxSunset: "Sunset {0}",
      aiFabLabel: "Ask Guide",
      aiFabTitle: "Ask AI Tour Guide about this trip",
      aiTitle: "AI Tour Guide",
      aiModeLive: "AI Live",
      aiModeSmart: "Offline FAQ",
      aiSubtitle: "Knows this route, live weather & nearby places",
      aiWelcome:
        "Hi! I'm your AI Tour Guide. Ask me anything about \"{0}\" — schedule, weather, what to wear, nearby parking/water, or compare other Israel trips.",
      aiInputPlaceholder: "Ask a question about this trip...",
      aiSendAria: "Send question",
      aiThinking: "Thinking...",
      aiWhatsAppBtn: "Ask Guide on WhatsApp",
      aiErrorFallback: "Live AI couldn't be reached right now — here is what's on the page:",
      aiChip1: "What should I bring?",
      aiChip2: "Weather & what to wear?",
      aiChip3: "Schedule & meeting point?",
      aiChip4: "Which trip is easiest?"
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
        'היי! אשמח לשמוע פרטים ותאריכים קרובים לטיול "{0}".',
      tabItinerary: "לו״ז ({0})",
      tabElevation: "פרופיל גובה",
      tabPacking: "ציוד ({0}/{1})",
      elevTitle: "פרופיל גובה המסלול",
      elevLoading: "טוען נתוני גובה פני השטח...",
      elevUnavailable: "נתוני גובה אינם זמינים ללא חיבור.",
      elevLowest: "הנמוך ביותר: {0} מ׳",
      elevHighest: "הגבוה ביותר: {0} מ׳",
      elevGain: "+{0} מ׳ טיפוס",
      elevHint: "לחצו על נקודה ממוספרת בגרף למיקוד בתחנה במפה",
      packingTitle: "רשימת ציוד מומלצת",
      packingReset: "איפוס סימונים",
      tipsTitle: "טיפים חשובים למטיילים",
      myLocation: "המיקום שלי",
      locatingToast: "מאתר את המיקום שלך...",
      locationDeniedToast: "הרשאת המיקום חסומה בהגדרות הדפדפן.",
      locationMacOsToast:
        "המיקום חסום ב-macOS: הפעילו את הדפדפן ב-System Settings → Privacy & Security → Location Services (ודאו שה-Wi-Fi דלוק).",
      locationFileProtocolToast:
        "שירותי מיקום דורשים HTTPS או localhost – פתחו את הקישור החי ב-GitHub Pages.",
      locationUnavailableToast:
        "לא ניתן לאתר מיקום – ודאו ש-Wi-Fi ושירותי המיקום מופעלים במכשיר.",
      distanceFromMeet: "{0} ק״מ מתחנה 1",
      approxDistanceFromMeet: "מיקום משוער • {0} ק״מ מתחנה 1",
      youAreHere: "המיקום הנוכחי שלך",
      youAreHereApprox: "מיקום רשת משוער",
      builderOpenBtn: "+ עורך מסלולים",
      builderTitle: "עורך מסלולים ויזואלי",
      builderSubtitle: "יצירה או עריכה של טיול בקלות, תצוגה חיה במפה והורדת קובץ trips.json",
      builderLoadExisting: "עריכת טיול קיים או יצירת חדש:",
      builderNewTripOpt: "+ יצירת מסלול טיול חדש",
      builderTripTitle: "שם הטיול (אנגלית / ראשי)",
      builderTripTitleHe: "שם בעברית (אופציונלי)",
      builderTripTitleRu: "שם ברוסית (אופציונלי)",
      builderRegion: "אזור בארץ",
      builderDuration: "משך כולל",
      builderDifficulty: "רמת קושי",
      builderMeeting: "נקודת מפגש",
      builderColor: "צבע מסלול",
      builderSummary: "תקציר המסלול",
      builderPacking: "רשימת ציוד (פריט בכל שורה)",
      builderTips: "טיפים למטיילים (טיפ בכל שורה)",
      builderStopsHeading: "תחנות במסלול",
      builderAddStop: "+ הוספת תחנה",
      builderPickOnMap: "בחירה במפה",
      builderPickPrompt: "לחצו על נקודה במפה לבחירת מיקום עבור תחנה {0}...",
      builderStopName: "שם התחנה",
      builderStopTime: "שעה",
      builderStopDuration: "שהייה",
      builderStopDesc: "תיאור קצר",
      builderStopPhoto: "קישור לתמונה או נתיב images/trips/... (אופציונלי)",
      builderRemoveStop: "הסרה",
      builderPreviewBtn: "תצוגה חיה במפה",
      builderDownloadBtn: "הורדת trips.json",
      builderCopyBtn: "העתקת JSON",
      builderSavedToast: "הטיול עודכן בתצוגה החיה במפה!",
      builderCopiedToast: "קוד ה-JSON של הטיול הועתק!",
      builderDownloadedToast: "הקובץ trips.json המעודכן ירד למחשב!",
      builderMinStopsToast: "יש להוסיף לפחות תחנה אחת עם שם וקואורדינטות.",
      poiBarLabel: "בסביבה:",
      poiParking: "חניה",
      poiWater: "מי שתייה",
      poiToilets: "שירותים",
      poiViewpoint: "תצפיות",
      poiFood: "קפה ואוכל",
      poiShowAll: "הכל",
      poiHideAll: "הסתר",
      poiLoading: "טוען נקודות עניין בסביבה...",
      poiErrorToast: "שרת נקודות העניין עמוס כרגע – נסו שוב בעוד רגע.",
      poiDistFromStop: "{0} מ׳ מתחנה {1}",
      poiFree: "חינם",
      poiPaid: "בתשלום",
      poiAccessible: "נגיש לכיסא גלגלים",
      poiSourceOsm: "OpenStreetMap • Overpass API",
      radarBtnLabel: "מכ״ם גשם",
      radarBtnTitle: "הצגה / הסתרה של מכ״ם גשם חי (RainViewer)",
      radarLiveBadge: "חי",
      radarPlay: "ניגון אנימציית מכ״ם",
      radarPause: "השהיית אנימציית מכ״ם",
      radarHideTitle: "הסתרת מכ״ם גשם מהמפה",
      radarLoading: "טוען מכ״ם גשם חי...",
      radarErrorToast: "שירות מכ״ם הגשם אינו זמין כרגע.",
      radarLegendRain: "גשם",
      radarLegendSnow: "שלג",
      wxBtnLabel: "מזג אוויר",
      wxBtnTitle: "הצגה / הסתרה של בועיות מזג אוויר במפה",
      wxForecastLabel: "תחזית ל-7 ימים:",
      wxTodayLive: "היום (חי)",
      wxFeelsLike: "מרגיש {0}°",
      wxHighLow: "{0}° / {1}°",
      wxWind: "{0} קמ״ש",
      wxUv: "קרינה {0}",
      wxRainProb: "{0}% גשם",
      wxSunrise: "זריחה {0}",
      wxSunset: "שקיעה {0}",
      aiFabLabel: "שאל מדריך AI",
      aiFabTitle: "שאלו את מדריך ה-AI על המסלול",
      aiTitle: "מדריך טיולים AI",
      aiModeLive: "AI חי",
      aiModeSmart: "ללא חיבור",
      aiSubtitle: "מכיר את המסלול, מזג האוויר ונקודות בסביבה",
      aiWelcome:
        "היי! אני מדריך ה-AI של האתר. שאלו אותי כל דבר על \"{0}\" – לו״ז, מזג אוויר, מה ללבוש ולהביא, חניה/מים בסביבה, או השוואה בין הטיולים.",
      aiInputPlaceholder: "כתבו שאלה על הטיול...",
      aiSendAria: "שליחת שאלה",
      aiThinking: "חושב...",
      aiWhatsAppBtn: "שיחה עם המדריך בוואטסאפ",
      aiErrorFallback: "החיבור ל-AI לא זמין כרגע – הנה המידע מתוך הדף:",
      aiChip1: "מה כדאי להביא?",
      aiChip2: "מזג אוויר ומה ללבוש?",
      aiChip3: "לו״ז ונקודת מפגש?",
      aiChip4: "איזה מסלול הכי קל?"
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
        "Здравствуйте! Меня интересует поездка «{0}». Подскажите ближайшие даты и подробности?",
      tabItinerary: "Маршрут ({0})",
      tabElevation: "Высоты",
      tabPacking: "Вещи ({0}/{1})",
      elevTitle: "Профиль высот маршрута",
      elevLoading: "Загрузка рельефа местности...",
      elevUnavailable: "Профиль высот недоступен офлайн.",
      elevLowest: "Мин: {0} м",
      elevHighest: "Макс: {0} м",
      elevGain: "+{0} м набор",
      elevHint: "Нажмите на номер остановки на графике, чтобы показать её на карте",
      packingTitle: "Что взять с собой",
      packingReset: "Сбросить отметки",
      tipsTitle: "Советы путешественникам",
      myLocation: "Мой GPS",
      locatingToast: "Определение вашего местоположения...",
      locationDeniedToast: "Доступ к геолокации запрещён в настройках браузера.",
      locationMacOsToast:
        "Геолокация заблокирована в macOS: включите браузер в System Settings → Privacy & Security → Location Services (и включите Wi-Fi).",
      locationFileProtocolToast:
        "Геолокация требует HTTPS или localhost — откройте опубликованную ссылку GitHub Pages.",
      locationUnavailableToast:
        "Не удалось определить геопозицию — проверьте, включены ли Wi-Fi и службы геолокации.",
      distanceFromMeet: "{0} км до остановки 1",
      approxDistanceFromMeet: "Примерная локация • {0} км до остановки 1",
      youAreHere: "Ваше текущее местоположение",
      youAreHereApprox: "Приблизительное местоположение по сети",
      builderOpenBtn: "+ Конструктор",
      builderTitle: "Конструктор маршрутов",
      builderSubtitle: "Создайте или измените тур визуально, проверьте на карте и скачайте trips.json",
      builderLoadExisting: "Редактировать тур или создать новый:",
      builderNewTripOpt: "+ Создать новый маршрут",
      builderTripTitle: "Название тура (EN / основное)",
      builderTripTitleHe: "Название на иврите (необязательно)",
      builderTripTitleRu: "Название на русском (необязательно)",
      builderRegion: "Регион",
      builderDuration: "Общая длительность",
      builderDifficulty: "Сложность",
      builderMeeting: "Место встречи",
      builderColor: "Цвет маршрута",
      builderSummary: "Краткое описание",
      builderPacking: "Список вещей (по одному пункту в строке)",
      builderTips: "Советы туристам (по одному совету в строке)",
      builderStopsHeading: "Остановки маршрута",
      builderAddStop: "+ Добавить остановку",
      builderPickOnMap: "Указать на карте",
      builderPickPrompt: "Нажмите на карту, чтобы выбрать координаты для остановки {0}...",
      builderStopName: "Название остановки",
      builderStopTime: "Время",
      builderStopDuration: "На месте",
      builderStopDesc: "Краткое описание",
      builderStopPhoto: "URL фото или путь images/trips/... (необязательно)",
      builderRemoveStop: "Удалить",
      builderPreviewBtn: "Показать на карте",
      builderDownloadBtn: "Скачать trips.json",
      builderCopyBtn: "Копировать JSON",
      builderSavedToast: "Маршрут обновлён на интерактивной карте!",
      builderCopiedToast: "JSON маршрута скопирован!",
      builderDownloadedToast: "Обновлённый файл trips.json скачан!",
      builderMinStopsToast: "Добавьте хотя бы одну остановку с названием и координатами.",
      poiBarLabel: "Рядом:",
      poiParking: "Парковки",
      poiWater: "Вода",
      poiToilets: "Туалеты",
      poiViewpoint: "Панорамы",
      poiFood: "Кафе и еда",
      poiShowAll: "Все",
      poiHideAll: "Скрыть",
      poiLoading: "Загрузка мест рядом...",
      poiErrorToast: "Сервер мест рядом перегружен — попробуйте через пару секунд.",
      poiDistFromStop: "{0} м от остановки {1}",
      poiFree: "Бесплатно",
      poiPaid: "Платно",
      poiAccessible: "Доступная среда",
      poiSourceOsm: "OpenStreetMap • Overpass API",
      radarBtnLabel: "Радар",
      radarBtnTitle: "Показать / скрыть радар осадков (RainViewer)",
      radarLiveBadge: "СЕЙЧАС",
      radarPlay: "Запустить анимацию радара",
      radarPause: "Пауза анимации радара",
      radarHideTitle: "Скрыть радар осадков с карты",
      radarLoading: "Загрузка радара осадков...",
      radarErrorToast: "Сервис радара осадков временно недоступен.",
      radarLegendRain: "Дождь",
      radarLegendSnow: "Снег",
      wxBtnLabel: "Погода",
      wxBtnTitle: "Показать / скрыть погоду у остановок на карте",
      wxForecastLabel: "Прогноз на 7 дней:",
      wxTodayLive: "Сегодня",
      wxFeelsLike: "Ощущ. {0}°",
      wxHighLow: "{0}° / {1}°C",
      wxWind: "{0} км/ч",
      wxUv: "УФ {0}",
      wxRainProb: "{0}% дождь",
      wxSunrise: "Восход {0}",
      wxSunset: "Закат {0}",
      aiFabLabel: "AI-Гид",
      aiFabTitle: "Спросить AI-гида об этом маршруте",
      aiTitle: "AI-Гид по турам",
      aiModeLive: "AI онлайн",
      aiModeSmart: "Офлайн FAQ",
      aiSubtitle: "Знает маршрут, погоду и места рядом",
      aiWelcome:
        "Привет! Я ваш AI-гид. Спросите меня о туре «{0}» — расписание, погода, что надеть и взять с собой, парковки/вода рядом, или какой маршрут лучше выбрать.",
      aiInputPlaceholder: "Задайте вопрос о поездке...",
      aiSendAria: "Отправить вопрос",
      aiThinking: "Думаю...",
      aiWhatsAppBtn: "Написать гиду в WhatsApp",
      aiErrorFallback: "Онлайн-AI сейчас недоступен — вот данные со страницы:",
      aiChip1: "Что взять с собой?",
      aiChip2: "Погода и что надеть?",
      aiChip3: "Расписание и встреча?",
      aiChip4: "Какой тур самый лёгкий?"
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
