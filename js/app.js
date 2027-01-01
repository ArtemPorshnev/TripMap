/**
 * app.js — Phase 4 Shareable Deep Links, Search & Filters, Bilingual RTL/LTR & Optimized Images
 */
(function () {
  // Embedded fallback matching data/trips.json so double-clicking index.html (file://) works too
  const FALLBACK_TRIPS = [
    {
      "id": "dead-sea-masada",
      "title": "Masada Sunrise & Dead Sea",
      "title_he": "זריחה במצדה וים המלח",
      "title_ru": "Рассвет на Масаде и Мёртвое море",
      "region": "Judean Desert",
      "region_he": "מדבר יהודה",
      "region_ru": "Иудейская пустыня",
      "summary": "Early desert ascent to Masada fortress, oasis walk at Ein Gedi waterfalls, and an afternoon float at the Dead Sea.",
      "summary_he": "עלייה מוקדמת למצדה מול הזריחה, הליכה מרעננת במפלי עין גדי וציפה רגועה בחופי ים המלח.",
      "summary_ru": "Ранний подъём в крепость Масада на рассвете, прогулка к водопадам оазиса Эйн-Геди и отдых на берегу Мёртвого моря.",
      "duration": "10 hours",
      "duration_he": "10 שעות",
      "duration_ru": "10 часов",
      "difficulty": "Moderate",
      "difficulty_he": "בינוני",
      "difficulty_ru": "Средняя",
      "meetingPoint": "Tel Aviv Savidor Central Station",
      "meetingPoint_he": "תחנת רכבת תל אביב סבידור מרכז",
      "meetingPoint_ru": "Вокзал Тель-Авив Савидор Мерказ",
      "color": "#e07a5f",
      "stops": [
        {
          "order": 1,
          "name": "Pickup – Tel Aviv Savidor",
          "name_he": "איסוף – תל אביב סבידור מרכז",
          "name_ru": "Сбор группы – Тель-Авив Савидор",
          "lat": 32.0837,
          "lng": 34.7982,
          "time": "05:30",
          "duration": "15 min",
          "duration_he": "15 דק׳",
          "duration_ru": "15 мин",
          "description": "Morning meetup outside the main east entrance before heading south toward the Judean Desert.",
          "description_he": "מפגש בוקר מחוץ לכניסה המזרחית הראשית לפני היציאה דרומה למדבר יהודה.",
          "description_ru": "Утренняя встреча у главного восточного входа перед выездом на юг в сторону Иудейской пустыни.",
          "photos": []
        },
        {
          "order": 2,
          "name": "Sea Level Lookout",
          "name_he": "תצפית גובה פני הים",
          "name_ru": "Смотровая точка «Уровень моря»",
          "lat": 31.7894,
          "lng": 35.3471,
          "time": "06:45",
          "duration": "20 min",
          "duration_he": "20 דק׳",
          "duration_ru": "20 мин",
          "description": "Quick desert viewpoint and coffee stop at the 0m sea-level marker with panoramic canyon views.",
          "description_he": "עצירת קפה ותצפית מדברית בקו גובה פני הים (0 מ׳) עם נוף פנורמי לנחלי מדבר יהודה.",
          "description_ru": "Короткая остановка на кофе у отметки 0 метров над уровнем моря с панорамным видом на пустынные каньоны.",
          "photos": []
        },
        {
          "order": 3,
          "name": "Masada National Park",
          "name_he": "גן לאומי מצדה",
          "name_ru": "Национальный парк Масада",
          "lat": 31.3156,
          "lng": 35.3536,
          "time": "07:45",
          "duration": "2.5 hrs",
          "duration_he": "שעתיים וחצי",
          "duration_ru": "2,5 часа",
          "description": "Explore King Herod's clifftop fortress overlooking the Dead Sea and Moab mountains.",
          "description_he": "סיור מודרך במבצר המדברי של המלך הורדוס מול נופי ים המלח והרי מואב.",
          "description_ru": "Экскурсия по легендарной скальной крепости царя Ирода с захватывающим видом на Мёртвое море и горы Моав.",
          "photos": [
            {
              "src": "https://commons.wikimedia.org/wiki/Special:FilePath/Aerial_view_of_Masada_(Israel)_02.jpg?width=1200",
              "caption": "Clifftop plateau of King Herod's Masada fortress above the Judean Desert",
              "caption_he": "מבט אווירי על מבצר מצדה מעל מצוקי מדבר יהודה",
              "caption_ru": "Вид с воздуха на плато крепости Масада над Иудейской пустыней"
            }
          ]
        },
        {
          "order": 4,
          "name": "Ein Gedi Nature Reserve",
          "name_he": "שמורת טבע עין גדי",
          "name_ru": "Заповедник Эйн-Геди",
          "lat": 31.4665,
          "lng": 35.3886,
          "time": "10:45",
          "duration": "1.5 hrs",
          "duration_he": "שעה וחצי",
          "duration_ru": "1,5 часа",
          "description": "Easy shaded canyon walk along Nahal David to David's Waterfall, spotting ibex and hyrax.",
          "description_he": "מסלול הליכה מוצל בנחל דוד עד מפל דוד, כולל תצפית ביעלים ושפני סלע.",
          "description_ru": "Лёгкая прогулка по тенистому каньону Нахаль-Давид к водопаду Давида, где часто встречаются горные козлы и даманы.",
          "photos": [
            {
              "src": "https://commons.wikimedia.org/wiki/Special:FilePath/En_Gedi_Waterfall.jpg?width=1200",
              "caption": "Freshwater desert oasis waterfall inside Ein Gedi Nature Reserve",
              "caption_he": "מפל מים מתוקים בנווה המדבר של שמורת עין גדי",
              "caption_ru": "Пресный водопад в зелёном оазисе заповедника Эйн-Геди"
            }
          ]
        },
        {
          "order": 5,
          "name": "Ein Bokek Beach – Dead Sea",
          "name_he": "חוף עין בוקק – ים המלח",
          "name_ru": "Пляж Эйн-Бокек – Мёртвое море",
          "lat": 31.1994,
          "lng": 35.3631,
          "time": "13:00",
          "duration": "2 hrs",
          "duration_he": "שעתיים",
          "duration_ru": "2 часа",
          "description": "Lunch break, mineral mud experience, and effortless floating at the lowest point on Earth.",
          "description_he": "הפסקת צהריים, בוץ מינרלי וציפה מרגיעה בנקודה הנמוכה ביותר בעולם.",
          "description_ru": "Перерыв на обед, целебные минеральные грязи и купание в самой низкой точке планеты.",
          "photos": [
            {
              "src": "https://commons.wikimedia.org/wiki/Special:FilePath/Dead_Sea_1920px.jpg?width=1200",
              "caption": "Salt formations and turquoise mineral waters along the Dead Sea shore",
              "caption_he": "גבישי מלח ומי טורקיז לאורך חופי ים המלח",
              "caption_ru": "Соляные берега и бирюзовая вода Мёртвого моря"
            }
          ]
        }
      ],
      "packing": [
        {
          "item": "2.5–3 liters of drinking water",
          "item_he": "2.5–3 ליטר מי שתייה",
          "item_ru": "2,5–3 литра питьевой воды"
        },
        {
          "item": "Sun hat, sunglasses & SPF 50 sunscreen",
          "item_he": "כובע שמש, משקפי שמש וקרם הגנה",
          "item_ru": "Головной убор, очки и солнцезащитный крем"
        },
        {
          "item": "Sturdy walking / hiking shoes",
          "item_he": "נעלי הליכה נוחות וסגורות",
          "item_ru": "Удобная закрытая обувь для треккинга"
        },
        {
          "item": "Swimsuit, towel & flip-flops for Dead Sea salt beach",
          "item_he": "בגד ים, מגבת וכפכפים לחוף ים המלח",
          "item_ru": "Купальник, полотенце и шлёпанцы для Мёртвого моря"
        },
        {
          "item": "Light layer for breezy pre-dawn morning",
          "item_he": "שכבה דקה לבוקר המוקדם במדבר",
          "item_ru": "Лёгкая кофта для прохладного раннего утра"
        }
      ],
      "tips": [
        {
          "tip": "Avoid shaving 24 hours before floating in the high-salinity Dead Sea.",
          "tip_he": "מומלץ להימנע מגילוח 24 שעות לפני הכניסה למי ים המלח.",
          "tip_ru": "Не рекомендуется бриться за 24 часа до купания в солёной воде Мёртвого моря."
        },
        {
          "tip": "Bring water shoes or sandals—salt crystals along the shoreline can be sharp.",
          "tip_he": "כדאי להצטייד בסנדלי מים או כפכפים להליכה על גבישי המלח בחוף.",
          "tip_ru": "Захватите аквашузы или сланцы — кристаллы соли у берега бывают острыми."
        }
      ]
    },
    {
      "id": "jerusalem-old-city",
      "title": "Jerusalem Old City & Markets",
      "title_he": "ירושלים העתיקה ושוק מחנה יהודה",
      "title_ru": "Старый город Иерусалима и рынок Махане-Иегуда",
      "region": "Jerusalem Hills",
      "region_he": "הרי ירושלים",
      "region_ru": "Иерусалимские горы",
      "summary": "Panoramic Mount of Olives lookout, walk through the Old City quarters, and tasting tour at Mahane Yehuda Market.",
      "summary_he": "תצפית פנורמית מהר הזיתים, סיור בסמטאות ארבעת הרובעים של העיר העתיקה וטעימות בשוק מחנה יהודה.",
      "summary_ru": "Панорама с Масличной горы, прогулка по кварталам Старого города и гастрономический тур на рынке Махане-Иегуда.",
      "duration": "8.5 hours",
      "duration_he": "8.5 שעות",
      "duration_ru": "8,5 часов",
      "difficulty": "Easy",
      "difficulty_he": "קל",
      "difficulty_ru": "Лёгкая",
      "meetingPoint": "Jaffa Gate, Jerusalem",
      "meetingPoint_he": "שער יפו, ירושלים",
      "meetingPoint_ru": "Яффские ворота, Иерусалим",
      "color": "#2a6f97",
      "stops": [
        {
          "order": 1,
          "name": "Mount of Olives Lookout",
          "name_he": "תצפית הר הזיתים",
          "name_ru": "Смотровая площадка Масличной горы",
          "lat": 31.7781,
          "lng": 35.2436,
          "time": "08:30",
          "duration": "45 min",
          "duration_he": "45 דק׳",
          "duration_ru": "45 мин",
          "description": "Sweeping morning view over the entire Old City walls, golden Dome of the Rock, and Kidron Valley.",
          "description_he": "תצפית בוקר מרהיבה על חומות העיר העתיקה, הר הבית ונחל קדרון.",
          "description_ru": "Захватывающая утренняя панорама стен Старого города, Храмовой горы и Кедронской долины.",
          "photos": [
            {
              "src": "https://commons.wikimedia.org/wiki/Special:FilePath/Jerusalem_panorama_from_Mount_of_Olives_07112018.jpg?width=1200",
              "caption": "Morning panorama over Jerusalem's Old City from the Mount of Olives",
              "caption_he": "פנורמת בוקר על העיר העתיקה בירושלים מהר הזיתים",
              "caption_ru": "Утренняя панорама Старого города Иерусалима с Масличной горы"
            }
          ]
        },
        {
          "order": 2,
          "name": "Jaffa Gate & Tower of David",
          "name_he": "שער יפו ומגדל דוד",
          "name_ru": "Яффские ворота и Башня Давида",
          "lat": 31.7765,
          "lng": 35.2278,
          "time": "09:30",
          "duration": "1 hr",
          "duration_he": "שעה",
          "duration_ru": "1 час",
          "description": "Enter the historic walls and trace layers of ancient stones from Roman to Ottoman eras.",
          "description_he": "כניסה בשערי החומה ההיסטורית והיכרות עם מצודת מגדל דוד לדורותיה.",
          "description_ru": "Вход в древние стены города и знакомство с многовековой цитаделью Башни Давида.",
          "photos": [
            {
              "src": "https://commons.wikimedia.org/wiki/Special:FilePath/TowerofDavid.jpg?width=1200",
              "caption": "Ancient citadel ramparts at the Tower of David by Jaffa Gate",
              "caption_he": "חומות המצודה העתיקה של מגדל דוד סמוך לשער יפו",
              "caption_ru": "Древние укрепления цитадели Башня Давида у Яффских ворот"
            }
          ]
        },
        {
          "order": 3,
          "name": "Old City Quarters & Western Wall",
          "name_he": "רובעי העיר העתיקה והכותל המערבי",
          "name_ru": "Кварталы Старого города и Стена Плача",
          "lat": 31.7767,
          "lng": 35.2345,
          "time": "10:45",
          "duration": "2.5 hrs",
          "duration_he": "שעתיים וחצי",
          "duration_ru": "2,5 часа",
          "description": "Guided walk along the Roman Cardo, rooftops lookout, Church of the Holy Sepulchre, and Western Wall plaza.",
          "description_he": "סיור מודרך בקארדו הרומי, תצפית הגגות, כנסיית הקבר ורחבת הכותל המערבי.",
          "description_ru": "Прогулка с гидом по римской улице Кардо, крышам Старого города, Храму Гроба Господня и площади у Стены Плача.",
          "photos": [
            {
              "src": "https://commons.wikimedia.org/wiki/Special:FilePath/Western_Wall.jpg?width=1200",
              "caption": "The Western Wall Plaza inside Jerusalem's Old City",
              "caption_he": "רחבת הכותל המערבי בלב העיר העתיקה",
              "caption_ru": "Площадь у Стены Плача в сердце Старого города"
            }
          ]
        },
        {
          "order": 4,
          "name": "Mahane Yehuda Shuk",
          "name_he": "שוק מחנה יהודה",
          "name_ru": "Рынок Махане-Иегуда",
          "lat": 31.785,
          "lng": 35.2124,
          "time": "13:45",
          "duration": "2 hrs",
          "duration_he": "שעתיים",
          "duration_ru": "2 часа",
          "description": "Bustling market alleys with fresh pita, tahini, halva tastings, local spices, and specialty coffee.",
          "description_he": "שיטוט בסמטאות השוק הצבעוניות עם טעימות חלווה, טחינה, מאפים טריים, תבלינים וקפה.",
          "description_ru": "Колоритные ряды знаменитого рынка: свежая выпечка, тхина, дегустация халвы, восточные специи и ароматный кофе.",
          "photos": [
            {
              "src": "https://commons.wikimedia.org/wiki/Special:FilePath/Mahane_Yehuda_Market_sales_1.JPG?width=1200",
              "caption": "Vibrant stalls and local flavors inside Mahane Yehuda Market",
              "caption_he": "דוכני תבלינים וטעמים ירושלמיים בשוק מחנה יהודה",
              "caption_ru": "Яркие прилавки со специями и деликатесами на рынке Махане-Иегуда"
            }
          ]
        }
      ],
      "packing": [
        {
          "item": "Comfortable walking shoes for ancient stone alleys",
          "item_he": "נעלי הליכה נוחות לסמטאות האבן",
          "item_ru": "Удобная обувь для прогулок по каменным мостовым"
        },
        {
          "item": "Modest attire / light shawl covering shoulders & knees",
          "item_he": "לבוש צנוע / צעיף קל לכיסוי כתפיים באתרים הקדושים",
          "item_ru": "Скромная одежда или лёгкий платок для святых мест"
        },
        {
          "item": "1.5 liters of water & refillable bottle",
          "item_he": "1.5 ליטר מים ובקבוק למילוי",
          "item_ru": "1,5 литра воды"
        },
        {
          "item": "Cash (ILS) for Mahane Yehuda market tastings",
          "item_he": "מעט מזומן לטעימות ודוכנים בשוק מחנה יהודה",
          "item_ru": "Немного наличных шекелей для дегустаций на рынке"
        },
        {
          "item": "Light jacket (Jerusalem hills cool down quickly)",
          "item_he": "עליונית קלה לרוח הירושלמית",
          "item_ru": "Лёгкая куртка или ветровка для иерусалимской прохлады"
        }
      ],
      "tips": [
        {
          "tip": "Holy sites (Western Wall & Holy Sepulchre) require covered shoulders and knees.",
          "tip_he": "הכניסה לכותל המערבי ולכנסיית הקבר מחייבת כיסוי כתפיים וברכיים.",
          "tip_ru": "Для посещения Стены Плача и Храма Гроба Господня должны быть прикрыты плечи и колени."
        },
        {
          "tip": "Come hungry to Mahane Yehuda—fresh halva, bourekas, and rugelach await!",
          "tip_he": "מומלץ להגיע רעבים לשוק מחנה יהודה – מחכות טעימות חלווה, בורקס ורוגלך חמים!",
          "tip_ru": "Приходите на рынок Махане-Иегуда с аппетитом — вас ждут свежая халва, бурекасы и ругелах!"
        }
      ]
    },
    {
      "id": "galilee-golan",
      "title": "Sea of Galilee & Golan Springs",
      "title_he": "הכנרת ומעיינות רמת הגולן",
      "title_ru": "Галилейское море и водопады Голан",
      "region": "North & Golan",
      "region_he": "צפון ורמת הגולן",
      "region_ru": "Север и Голанские высоты",
      "summary": "Lush waterfalls at Banias, volcanic viewpoints in the Golan Heights, boutique winery stop, and sunset over the Kinneret.",
      "summary_he": "מפלי הבניאס השוצפים, תצפיות געשיות ברמת הגולן, עצירת קפה ונוף, ושקיעה רגועה לחופי הכנרת.",
      "summary_ru": "Шумные водопады Баниаса, вулканические панорамы Голанских высот, кофе на вершине и закат на берегу озера Кинерет.",
      "duration": "11 hours",
      "duration_he": "11 שעות",
      "duration_ru": "11 часов",
      "difficulty": "Moderate",
      "difficulty_he": "בינוני",
      "difficulty_ru": "Средняя",
      "meetingPoint": "Haifa Hof HaCarmel / Tel Aviv",
      "meetingPoint_he": "חיפה חוף הכרמל / תל אביב",
      "meetingPoint_ru": "Хайфа Хоф ха-Кармель / Тель-Авив",
      "color": "#3d8b6e",
      "stops": [
        {
          "order": 1,
          "name": "Mount Arbel Cliff Viewpoint",
          "name_he": "מצוק הארבל – תצפית הכנרת",
          "name_ru": "Утёс горы Арбель – вид на Кинерет",
          "lat": 32.8241,
          "lng": 35.4988,
          "time": "08:30",
          "duration": "1 hr",
          "duration_he": "שעה",
          "duration_ru": "1 час",
          "description": "Dramatic cliffside trail overlooking the Sea of Galilee and snow-capped Mount Hermon on clear days.",
          "description_he": "שביל תצפית מרהיב בראש מצוק הארבל המשקיף אל כל הכנרת והחרמון.",
          "description_ru": "Живописная тропа на вершине скалы Арбель с панорамным видом на всё озеро Кинерет и гору Хермон.",
          "photos": [
            {
              "src": "https://commons.wikimedia.org/wiki/Special:FilePath/View_on_Sea_of_Galilee_from_Mount_Arbel.JPG?width=1200",
              "caption": "Dramatic cliffs of Mount Arbel overlooking the Sea of Galilee",
              "caption_he": "מצוקי הארבל המשקיפים על מרחבי הכנרת והגולן",
              "caption_ru": "Отвесные скалы горы Арбель над Галилейским морем"
            }
          ]
        },
        {
          "order": 2,
          "name": "Banias Waterfall Trail",
          "name_he": "מפל הבניאס והשביל התלוי",
          "name_ru": "Водопад Баниас и подвесная тропа",
          "lat": 33.2447,
          "lng": 35.6852,
          "time": "10:30",
          "duration": "1.5 hrs",
          "duration_he": "שעה וחצי",
          "duration_ru": "1,5 часа",
          "description": "Suspended wooden walkway above rushing turquoise rapids leading to Israel's most powerful waterfall.",
          "description_he": "הליכה בשביל התלוי מעל זרימת נחל חרמון ועד מפל הבניאס העוצמתי.",
          "description_ru": "Прогулка по подвесному деревянному настилу над бурным потоком к самому мощному водопаду Израиля.",
          "photos": [
            {
              "src": "https://commons.wikimedia.org/wiki/Special:FilePath/The_Banias_waterfall.jpg?width=1200",
              "caption": "Rushing waters surrounded by lush greenery at Banias Waterfall",
              "caption_he": "זרימה אדירה וצמחייה ירוקה במפל הבניאס",
              "caption_ru": "Мощный поток водопада Баниас в окружении густой зелени"
            }
          ]
        },
        {
          "order": 3,
          "name": "Mount Bental Lookout",
          "name_he": "תצפית הר בנטל",
          "name_ru": "Смотровая площадка горы Бенталь",
          "lat": 33.1292,
          "lng": 35.7858,
          "time": "12:45",
          "duration": "1 hr",
          "duration_he": "שעה",
          "duration_ru": "1 час",
          "description": "360-degree volcanic summit panorama across the Golan valleys with coffee at Coffee Annan.",
          "description_he": "תצפית היקפית של 360 מעלות מפסגת הר הגעש הרדום וקפה ב״קופי ענן״.",
          "description_ru": "Круговая панорама на 360° с вершины потухшего вулкана на долины Голан и кофе в кафе «Кофи Анан».",
          "photos": [
            {
              "src": "https://commons.wikimedia.org/wiki/Special:FilePath/Bental_View_IMG_7730.JPG?width=1200",
              "caption": "Panoramic Golan Heights overlook from the summit of Mount Bental",
              "caption_he": "נוף פנורמי על עמקי רמת הגולן מפסגת הר בנטל",
              "caption_ru": "Панорамный вид на Голанские высоты с вершины горы Бенталь"
            }
          ]
        },
        {
          "order": 4,
          "name": "Sea of Galilee Promenade",
          "name_he": "טיילת חוף הכנרת",
          "name_ru": "Набережная озера Кинерет",
          "lat": 32.8744,
          "lng": 35.5653,
          "time": "15:30",
          "duration": "1.5 hrs",
          "duration_he": "שעה וחצי",
          "duration_ru": "1,5 часа",
          "description": "Relaxing lakeshore stop along the northern Kinneret before the scenic drive home.",
          "description_he": "עצירה רגועה מול המים בצפון הכנרת לפני הנסיעה הנופית חזרה.",
          "description_ru": "Спокойный отдых у воды на северном берегу Кинерета перед живописной дорогой обратно.",
          "photos": [
            {
              "src": "https://commons.wikimedia.org/wiki/Special:FilePath/View_of_the_Sea_of_Galilee.jpg?width=1200",
              "caption": "Afternoon view across the calm waters of the Sea of Galilee (Kinneret)",
              "caption_he": "שעות אחר הצהריים השקטות לחופי הכנרת",
              "caption_ru": "Вечерняя гладь Галилейского моря (озера Кинерет)"
            }
          ]
        }
      ],
      "packing": [
        {
          "item": "2 liters of water & trail snacks",
          "item_he": "2 ליטר מים ונשנושים לדרך",
          "item_ru": "2 литра воды и перекус в дорогу"
        },
        {
          "item": "Grippy trail shoes (Banias boardwalk can be mist-wet)",
          "item_he": "נעלי הליכה עם סוליה מונעת החלקה",
          "item_ru": "Нескользящая обувь (настил у водопада Баниас бывает влажным)"
        },
        {
          "item": "Windbreaker for Mount Bental summit (1,170m elevation)",
          "item_he": "מעיל רוח קל לפסגת הר בנטל (גובה 1,170 מ׳)",
          "item_ru": "Ветровка для вершины горы Бенталь (высота 1170 м)"
        },
        {
          "item": "Sun hat & sunglasses",
          "item_he": "כובע שמש ומשקפי שמש",
          "item_ru": "Шляпа от солнца и солнцезащитные очки"
        }
      ],
      "tips": [
        {
          "tip": "Mount Bental is over 1,100m high and noticeably cooler and windier than the Sea of Galilee (~210m below sea level).",
          "tip_he": "פסגת הר בנטל קרירה ורוחנית משמעותית מחופי הכנרת הנמצאים כ-210 מ׳ מתחת לפני הים.",
          "tip_ru": "На вершине горы Бенталь ощутимо прохладнее и ветренее, чем у берега Кинерета (-210 м ниже уровня моря)."
        }
      ]
    },
    {
      "id": "negev-ramon-timna",
      "title": "Ramon Crater & Timna Desert",
      "title_he": "מכתש רמון ופארק תמנע",
      "title_ru": "Кратер Рамон и пустыня Тимна",
      "region": "Negev & South",
      "region_he": "נגב ודרום",
      "region_ru": "Негев и Юг",
      "summary": "Sculpted desert cliffs above Makhtesh Ramon, ancient sandstone pillars in Timna Valley, and Red Sea views near Eilat.",
      "summary_he": "תצפית מצוקים עוצרת נשימה במכתש רמון, עמודי שלמה מאבן חול אדומה בפארק תמנע ונופי מפרץ אילת.",
      "summary_ru": "Грандиозные обрывы кратера Махтеш-Рамон, древние столбы Соломона в долине Тимна и пейзажи Южного Негева.",
      "duration": "12 hours",
      "duration_he": "12 שעות",
      "duration_ru": "12 часов",
      "difficulty": "Challenging",
      "difficulty_he": "מאתגר",
      "difficulty_ru": "Высокая",
      "meetingPoint": "Be'er Sheva Central / Mitzpe Ramon",
      "meetingPoint_he": "באר שבע מרכז / מצפה רמון",
      "meetingPoint_ru": "Беэр-Шева Мерказ / Мицпе-Рамон",
      "color": "#c97b32",
      "stops": [
        {
          "order": 1,
          "name": "Mitzpe Ramon Crater Rim",
          "name_he": "מצוק מכתש רמון",
          "name_ru": "Край кратера Мицпе-Рамон",
          "lat": 30.6095,
          "lng": 34.8019,
          "time": "08:00",
          "duration": "1.5 hrs",
          "duration_he": "שעה וחצי",
          "duration_ru": "1,5 часа",
          "description": "Walk along the dramatic 40-km erosion crater rim spotting desert ibex and colorful rock strata.",
          "description_he": "הליכה לאורך שפת המכתש האדיר ומפגש עם יעלים ושכבות סלע צבעוניות.",
          "description_ru": "Прогулка вдоль края гигантского 40-километрового эрозионного кратера с видом на разноцветные скальные породы.",
          "photos": [
            {
              "src": "https://commons.wikimedia.org/wiki/Special:FilePath/Makhtesh_Ramon_2019.jpg?width=1200",
              "caption": "Vast desert cliffs and colorful formations across Makhtesh Ramon",
              "caption_he": "מצוקי המדבר האדירים של מכתש רמון",
              "caption_ru": "Бескрайние пустынные утёсы кратера Махтеш-Рамон"
            }
          ]
        },
        {
          "order": 2,
          "name": "HaMinsara (The Carpentry)",
          "name_he": "המנסרה – לב המכתש",
          "name_ru": "Ха-Минсара («Столярная мастерская»)",
          "lat": 30.6052,
          "lng": 34.8435,
          "time": "09:45",
          "duration": "1 hr",
          "duration_he": "שעה",
          "duration_ru": "1 час",
          "description": "Short wooden boardwalk hike up a unique hill made of hexagonal prism sandstone pillars.",
          "description_he": "טיפוס קצר בשביל עץ אל גבעת עמודי אבן החול המשושים בלב המכתש.",
          "description_ru": "Короткий подъём по деревянному настилу на удивительный холм из шестигранных каменных призм на дне кратера.",
          "photos": []
        },
        {
          "order": 3,
          "name": "Timna Park & Solomon's Pillars",
          "name_he": "פארק תמנע ועמודי שלמה",
          "name_ru": "Парк Тимна и Столбы Соломона",
          "lat": 29.7875,
          "lng": 34.9895,
          "time": "13:00",
          "duration": "2.5 hrs",
          "duration_he": "שעתיים וחצי",
          "duration_ru": "2,5 часа",
          "description": "Explore towering red sandstone cliffs, the famous Mushroom rock, ancient copper mines, and desert lake.",
          "description_he": "סיור בין עמודי שלמה האדירים, סלע הפטרייה, מכרות הנחושת העתיקים ואגם תמנע.",
          "description_ru": "Величественные утёсы из красного песчаника, знаменитая скала «Гриб», древние медные копи и пустынное озеро.",
          "photos": [
            {
              "src": "https://commons.wikimedia.org/wiki/Special:FilePath/Timna_Park_8.jpg?width=1200",
              "caption": "Red sandstone formations inside Timna Valley in the southern Arava",
              "caption_he": "תצורות אבן החול האדומה בבקעת תמנע שבערבה",
              "caption_ru": "Скалы из красного песчаника в долине парка Тимна"
            }
          ]
        }
      ],
      "packing": [
        {
          "item": "3 liters of water per traveler",
          "item_he": "3 ליטר מים לכל מטייל",
          "item_ru": "3 литра воды на каждого участника"
        },
        {
          "item": "Closed hiking boots with ankle/sole support",
          "item_he": "נעלי טיולים סגורות ונוחות",
          "item_ru": "Закрытые треккинговые кроссовки или ботинки"
        },
        {
          "item": "Wide-brim sun hat, sunglasses & sunscreen",
          "item_he": "כובע רחב שוליים, משקפי שמש וקרם הגנה",
          "item_ru": "Шляпа с широкими полями, очки и крем SPF"
        },
        {
          "item": "Warm layer for windy Mitzpe Ramon crater rim (850m)",
          "item_he": "שכבה חמה לרוחות על שפת מצוק מצפה רמון",
          "item_ru": "Тёплая кофта для ветреного края кратера в Мицпе-Рамоне"
        },
        {
          "item": "Portable phone power bank for desert photography",
          "item_he": "מטען נייד לטלפון לצילומים במדבר",
          "item_ru": "Внешний аккумулятор (powerbank) для телефона"
        }
      ],
      "tips": [
        {
          "tip": "Cell reception drops inside parts of Timna Valley—open this page beforehand to cache the map & schedule offline.",
          "tip_he": "הקליטה הסלולרית חלשה בחלק מבקעת תמנע – מומלץ לפתוח את הדף מראש לשמירה במצב לא-מקוון.",
          "tip_ru": "В некоторых частях долины Тимна слабая мобильная связь — откройте страницу заранее для сохранения маршрута офлайн."
        }
      ]
    }
  ];

  const state = {
    trips: [],
    activeTripId: null,
    selectedStopOrder: null,
    searchQuery: "",
    regionFilter: "all",
    difficultyFilter: "all",
    activeTab: "itinerary",
    weatherByOrder: new Map(),
    selectedWeatherDay: 0,
    wxOverlayVisible: true,
    elevData: null,
    pois: [],
    poisLoadedTripId: null,
    poisLoading: false,
    activePoiCategories: new Set(["parking", "water", "toilets", "viewpoint"])
  };

  const POI_FILTER_STORAGE_KEY = "tripmap_poi_filter_v1";
  const WX_OVERLAY_STORAGE_KEY = "tripmap_wx_overlay_v1";

  const els = {
    select: document.getElementById("trip-select"),
    cards: document.getElementById("trip-cards"),
    tripCount: document.getElementById("trip-count"),
    searchInput: document.getElementById("trip-search"),
    searchClear: document.getElementById("trip-search-clear"),
    regionFilters: document.getElementById("region-filters"),
    difficultyFilter: document.getElementById("difficulty-filter"),
    overview: document.getElementById("trip-overview"),
    tabBtnItinerary: document.getElementById("tab-btn-itinerary"),
    tabBtnElevation: document.getElementById("tab-btn-elevation"),
    tabBtnPacking: document.getElementById("tab-btn-packing"),
    tabPaneItinerary: document.getElementById("tab-pane-itinerary"),
    tabPaneElevation: document.getElementById("tab-pane-elevation"),
    tabPanePacking: document.getElementById("tab-pane-packing"),
    elevContainer: document.getElementById("elevation-container"),
    packingContainer: document.getElementById("packing-container"),
    timeline: document.getElementById("timeline-list"),
    stopsCount: document.getElementById("stops-count"),
    bookCta: document.getElementById("book-cta"),
    wxOverlayBtn: document.getElementById("weather-overlay-btn"),
    myLocationBtn: document.getElementById("my-location-btn"),
    poiFilterBar: document.getElementById("poi-filter-bar"),
    panel: document.getElementById("trip-panel"),
    sheetHandle: document.getElementById("sheet-handle"),
    sheetLabel: document.getElementById("sheet-summary-label"),
    sheetHint: document.getElementById("sheet-toggle-hint"),
    toast: document.getElementById("app-toast")
  };

  let setMobileSheetState = null;
  let toastTimer = null;
  let extrasToken = 0;
  let overpassToken = 0;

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

  function getActiveTrip() {
    return state.trips.find((t) => t.id === state.activeTripId) || null;
  }

  /**
   * Shareable URL Deep Links (?trip=..., &stop=..., &lang=he)
   */
  function readUrlParams() {
    try {
      const params = new URLSearchParams(window.location.search);
      return {
        tripId: params.get("trip"),
        stopOrder: params.get("stop") ? Number(params.get("stop")) : null,
        lang: params.get("lang")
      };
    } catch (_) {
      return { tripId: null, stopOrder: null, lang: null };
    }
  }

  function buildShareableUrl() {
    try {
      const url = new URL(window.location.href);
      if (state.activeTripId) {
        url.searchParams.set("trip", state.activeTripId);
      } else {
        url.searchParams.delete("trip");
      }

      if (state.selectedStopOrder) {
        url.searchParams.set("stop", String(state.selectedStopOrder));
      } else {
        url.searchParams.delete("stop");
      }

      const lang = window.TripI18n.getLang();
      if (lang === "he" || lang === "ru") {
        url.searchParams.set("lang", lang);
      } else {
        url.searchParams.delete("lang");
      }

      return url.toString();
    } catch (_) {
      return window.location.href;
    }
  }

  function syncUrlState() {
    try {
      const nextUrl = buildShareableUrl();
      const parsed = new URL(nextUrl);
      const relative = `${window.location.pathname}${parsed.search}${parsed.hash}`;
      window.history.replaceState(null, "", relative);
    } catch (_) {
      // Ignore file:// replaceState restrictions if browser blocks history updates
    }
  }

  function showToast(message, durationMs = 2600) {
    if (!els.toast) return;
    els.toast.textContent = message;
    els.toast.hidden = false;
    els.toast.classList.add("is-visible");

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toast.classList.remove("is-visible");
      setTimeout(() => {
        els.toast.hidden = true;
      }, 220);
    }, durationMs);
  }

  async function shareActiveTrip() {
    const trip = getActiveTrip();
    if (!trip) return;

    const i18n = window.TripI18n;
    const shareUrl = buildShareableUrl();
    const title = i18n.field(trip, "title");
    const summary = i18n.field(trip, "summary");

    // Use native mobile Share Sheet on phones when available over http/https
    const isMobileViewport = window.innerWidth <= 860;
    const canNativeShare =
      isMobileViewport &&
      typeof navigator.share === "function" &&
      window.location.protocol !== "file:";

    if (canNativeShare) {
      try {
        await navigator.share({
          title,
          text: `${title} — ${summary}`,
          url: shareUrl
        });
        return;
      } catch (err) {
        if (err && err.name === "AbortError") return;
      }
    }

    // Clipboard copy + fallback for file:// or older browsers
    let copied = false;
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      try {
        await navigator.clipboard.writeText(shareUrl);
        copied = true;
      } catch (_) {
        copied = false;
      }
    }

    if (!copied) {
      const temp = document.createElement("textarea");
      temp.value = shareUrl;
      temp.setAttribute("readonly", "");
      temp.style.position = "fixed";
      temp.style.opacity = "0";
      document.body.appendChild(temp);
      temp.select();
      try {
        document.execCommand("copy");
      } catch (_) {
        // Ignore
      }
      document.body.removeChild(temp);
    }

    showToast(i18n.t("linkCopiedToast"));
  }

  /**
   * Search & Filter Logic (matches both English and Hebrew fields + stop names)
   */
  function getFilteredTrips() {
    const q = state.searchQuery.trim().toLowerCase();

    return state.trips.filter((trip) => {
      if (state.regionFilter !== "all" && trip.region !== state.regionFilter) {
        return false;
      }
      if (
        state.difficultyFilter !== "all" &&
        trip.difficulty !== state.difficultyFilter
      ) {
        return false;
      }

      if (!q) return true;

      const haystackParts = [
        trip.title,
        trip.title_he,
        trip.title_ru,
        trip.region,
        trip.region_he,
        trip.region_ru,
        trip.summary,
        trip.summary_he,
        trip.summary_ru,
        trip.meetingPoint,
        trip.meetingPoint_he,
        trip.meetingPoint_ru,
        trip.difficulty,
        trip.difficulty_he,
        trip.difficulty_ru
      ];

      (trip.stops || []).forEach((s) => {
        haystackParts.push(
          s.name,
          s.name_he,
          s.name_ru,
          s.description,
          s.description_he,
          s.description_ru
        );
      });

      return haystackParts.some(
        (part) => typeof part === "string" && part.toLowerCase().includes(q)
      );
    });
  }

  function renderFilterControls() {
    const i18n = window.TripI18n;

    // Distinct regions (keyed by canonical trip.region, displayed localized)
    const regionMap = new Map();
    state.trips.forEach((trip) => {
      if (trip.region && !regionMap.has(trip.region)) {
        regionMap.set(trip.region, i18n.field(trip, "region"));
      }
    });

    const regionButtonsHtml = [
      `<button type="button" class="filter-chip ${
        state.regionFilter === "all" ? "is-active" : ""
      }" data-region="all">${escapeHtml(i18n.t("filterAllRegions"))}</button>`
    ];

    regionMap.forEach((label, regionKey) => {
      const active = state.regionFilter === regionKey;
      regionButtonsHtml.push(
        `<button type="button" class="filter-chip ${
          active ? "is-active" : ""
        }" data-region="${escapeHtml(regionKey)}">${escapeHtml(label)}</button>`
      );
    });

    els.regionFilters.innerHTML = regionButtonsHtml.join("");
    els.regionFilters.querySelectorAll(".filter-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.regionFilter = btn.dataset.region || "all";
        applyFilterChanges();
      });
    });

    // Difficulty select options
    const diffMap = new Map();
    state.trips.forEach((trip) => {
      if (trip.difficulty && !diffMap.has(trip.difficulty)) {
        diffMap.set(trip.difficulty, i18n.field(trip, "difficulty"));
      }
    });

    const diffOptionsHtml = [
      `<option value="all" ${
        state.difficultyFilter === "all" ? "selected" : ""
      }>${escapeHtml(i18n.t("filterAllLevels"))}</option>`
    ];

    diffMap.forEach((label, diffKey) => {
      diffOptionsHtml.push(
        `<option value="${escapeHtml(diffKey)}" ${
          state.difficultyFilter === diffKey ? "selected" : ""
        }>${escapeHtml(label)}</option>`
      );
    });

    els.difficultyFilter.innerHTML = diffOptionsHtml.join("");
  }

  function resetAllFilters() {
    state.searchQuery = "";
    state.regionFilter = "all";
    state.difficultyFilter = "all";
    if (els.searchInput) els.searchInput.value = "";
    if (els.searchClear) els.searchClear.hidden = true;
    applyFilterChanges();
  }

  function applyFilterChanges() {
    renderFilterControls();
    const filtered = getFilteredTrips();

    // If current active trip is filtered out and another trip matches, switch smoothly
    if (
      filtered.length > 0 &&
      !filtered.some((t) => t.id === state.activeTripId)
    ) {
      selectTrip(filtered[0].id);
      return;
    }

    renderSelectors();
  }

  function renderSelectors() {
    const i18n = window.TripI18n;
    const filtered = getFilteredTrips();
    const isFiltering =
      state.searchQuery.trim() !== "" ||
      state.regionFilter !== "all" ||
      state.difficultyFilter !== "all";

    if (isFiltering) {
      els.tripCount.textContent = i18n.t(
        "routeFiltered",
        filtered.length,
        state.trips.length
      );
    } else {
      els.tripCount.textContent =
        state.trips.length === 1
          ? i18n.t("routeSingle", 1)
          : i18n.t("routePlural", state.trips.length);
    }

    // Topbar dropdown always lists all trips (with localized titles) so user can jump directly
    els.select.innerHTML = state.trips
      .map(
        (trip) =>
          `<option value="${escapeHtml(trip.id)}" ${
            trip.id === state.activeTripId ? "selected" : ""
          }>${escapeHtml(i18n.field(trip, "title"))}</option>`
      )
      .join("");

    if (filtered.length === 0) {
      els.cards.innerHTML = `
        <div class="empty-filter-state">
          <p class="empty-filter-state__text">${escapeHtml(i18n.t("noTripsFound"))}</p>
          <button id="reset-filters-btn" type="button" class="btn-reset-filters">
            ${escapeHtml(i18n.t("resetFilters"))}
          </button>
        </div>
      `;
      const resetBtn = document.getElementById("reset-filters-btn");
      if (resetBtn) {
        resetBtn.addEventListener("click", resetAllFilters);
      }
      return;
    }

    // Horizontal filtered trip cards
    els.cards.innerHTML = filtered
      .map((trip) => {
        const isActive = trip.id === state.activeTripId;
        const title = i18n.field(trip, "title");
        const region = i18n.field(trip, "region") || "Israel";
        const duration = i18n.field(trip, "duration");
        const stopsLabel = i18n.t("stopsCount", trip.stops.length);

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
              ${escapeHtml(region)}
            </span>
            <span class="trip-card__title">${escapeHtml(title)}</span>
            <span class="trip-card__meta">${escapeHtml(duration)} &bull; ${escapeHtml(
          stopsLabel
        )}</span>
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

  function updateMobileSheetHint() {
    if (!els.panel || !els.sheetHint) return;
    const i18n = window.TripI18n;
    const stateKey = els.panel.dataset.sheetState || "half";
    const map = {
      collapsed: i18n.t("sheetTapOpen"),
      half: i18n.t("sheetExpandHide"),
      expanded: i18n.t("sheetMinimize")
    };
    els.sheetHint.textContent = map[stateKey] || i18n.t("sheetTapDrag");
  }

  function highlightTimelineStop(stopOrder, options = {}) {
    state.selectedStopOrder = Number(stopOrder);
    const trip = getActiveTrip();
    const i18n = window.TripI18n;

    if (trip && els.sheetLabel) {
      const stop = trip.stops.find((s) => Number(s.order) === state.selectedStopOrder);
      if (stop) {
        els.sheetLabel.textContent = `${i18n.t("stopShort", stop.order)}: ${i18n.field(
          stop,
          "name"
        )}`;
      }
    }

    els.timeline.querySelectorAll(".timeline-item").forEach((item) => {
      const isMatch = Number(item.dataset.stopOrder) === state.selectedStopOrder;
      item.classList.toggle("is-selected", isMatch);
      if (isMatch && options.scroll) {
        item.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    });

    syncUrlState();
  }

  function handleTimelineStopClick(stopOrder) {
    highlightTimelineStop(stopOrder, { scroll: false });

    if (
      window.innerWidth <= 860 &&
      els.panel &&
      els.panel.dataset.sheetState === "expanded" &&
      typeof setMobileSheetState === "function"
    ) {
      setMobileSheetState("half");
    }

    window.TripMapView.focusStop(stopOrder);
  }

  function renderActiveTrip() {
    const trip = getActiveTrip();
    if (!trip) return;

    const i18n = window.TripI18n;
    const accent = trip.color || "#e07a5f";
    els.panel.style.setProperty("--trip-color", accent);

    const sortedStops = [...(trip.stops || [])].sort(
      (a, b) => (a.order || 0) - (b.order || 0)
    );
    const allTripPhotos = window.TripGallery.collectTripPhotos(trip);

    const tripTitle = i18n.field(trip, "title");
    const tripSummary = i18n.field(trip, "summary");
    const tripDuration = i18n.field(trip, "duration");
    const tripDifficulty = i18n.field(trip, "difficulty");
    const tripMeet = i18n.field(trip, "meetingPoint");

    // Update mobile handle summary
    if (els.sheetLabel) {
      if (state.selectedStopOrder) {
        const selStop = sortedStops.find(
          (s) => Number(s.order) === state.selectedStopOrder
        );
        els.sheetLabel.textContent = selStop
          ? `${i18n.t("stopShort", selStop.order)}: ${i18n.field(selStop, "name")}`
          : `${tripTitle} (${i18n.t("stopsCount", sortedStops.length)})`;
      } else {
        els.sheetLabel.textContent = `${tripTitle} (${i18n.t(
          "stopsCount",
          sortedStops.length
        )})`;
      }
    }

    // Update WhatsApp Book / Contact link in current language
    if (els.bookCta) {
      const cfg = window.TripConfig || {};
      const cleanPhone = String(cfg.WHATSAPP_PHONE || "").replace(/\D/g, "");
      const msg = encodeURIComponent(i18n.t("whatsappPrompt", tripTitle));
      els.bookCta.href = cleanPhone
        ? `https://wa.me/${cleanPhone}?text=${msg}`
        : `https://wa.me/?text=${msg}`;
    }

    const galleryBtnHtml =
      allTripPhotos.length > 0
        ? `
        <button id="open-trip-gallery" type="button" class="btn-trip-action">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
            <circle cx="8.5" cy="8.5" r="1.5"/>
            <polyline points="21 15 16 10 5 21"/>
          </svg>
          <span>${escapeHtml(i18n.t("prevPhotosBtn", allTripPhotos.length))}</span>
        </button>
      `
        : "";

    const shareBtnHtml = `
      <button id="share-trip-btn" type="button" class="btn-trip-action btn-trip-action--share">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="18" cy="5" r="3"/>
          <circle cx="6" cy="12" r="3"/>
          <circle cx="18" cy="19" r="3"/>
          <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/>
          <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
        </svg>
        <span>${escapeHtml(i18n.t("shareTripBtn"))}</span>
      </button>
    `;

    const forecastStripHtml =
      window.TripExtras && typeof window.TripExtras.buildForecastStripHtml === "function"
        ? window.TripExtras.buildForecastStripHtml(
            state.weatherByOrder,
            state.selectedWeatherDay
          )
        : "";

    // Render Trip Overview Card
    els.overview.innerHTML = `
      <h1 class="trip-overview__title">${escapeHtml(tripTitle)}</h1>
      <p class="trip-overview__summary">${escapeHtml(tripSummary)}</p>
      <div class="trip-meta-grid">
        <span class="meta-pill"><span class="meta-pill__label">${escapeHtml(
          i18n.t("durationLabel")
        )}</span> ${escapeHtml(tripDuration)}</span>
        <span class="meta-pill"><span class="meta-pill__label">${escapeHtml(
          i18n.t("levelLabel")
        )}</span> ${escapeHtml(tripDifficulty)}</span>
        <span class="meta-pill"><span class="meta-pill__label">${escapeHtml(
          i18n.t("meetLabel")
        )}</span> ${escapeHtml(tripMeet)}</span>
      </div>
      ${forecastStripHtml}
      <div class="trip-overview__actions">
        ${galleryBtnHtml}
        ${shareBtnHtml}
      </div>
    `;

    els.overview.querySelectorAll("[data-wx-day]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.selectedWeatherDay = Number(btn.dataset.wxDay) || 0;
        window.TripMapView.setWeatherDayIndex(state.selectedWeatherDay);
        renderActiveTrip();
      });
    });

    const tripGalleryBtn = document.getElementById("open-trip-gallery");
    if (tripGalleryBtn) {
      tripGalleryBtn.addEventListener("click", () => {
        window.TripGallery.open(allTripPhotos, 0);
      });
    }

    const shareBtn = document.getElementById("share-trip-btn");
    if (shareBtn) {
      shareBtn.addEventListener("click", shareActiveTrip);
    }

    // Render Interactive Timeline List
    els.stopsCount.textContent = i18n.t("stopsCount", sortedStops.length);
    els.timeline.innerHTML = sortedStops
      .map((stop) => {
        const stopPhotos = window.TripGallery.normalizeStopPhotos(stop, trip);
        const nav = window.TripMapView.buildNavigationUrls(stop.lat, stop.lng);
        const isSelected = Number(stop.order) === state.selectedStopOrder;
        const stopName = i18n.field(stop, "name");
        const stopDesc = i18n.field(stop, "description");
        const stopDuration = i18n.field(stop, "duration");
        const wxRaw = state.weatherByOrder.get(Number(stop.order));
        const wxSnap =
          wxRaw &&
          window.TripExtras &&
          typeof window.TripExtras.getStopDayView === "function"
            ? window.TripExtras.getStopDayView(wxRaw, state.selectedWeatherDay)
            : null;
        const elevMeters =
          state.elevData &&
          state.elevData.stopElevMap &&
          typeof state.elevData.stopElevMap[stop.order] === "number"
            ? state.elevData.stopElevMap[stop.order]
            : null;

        const wxTooltipParts = [];
        if (wxSnap) {
          wxTooltipParts.push(wxSnap.label);
          if (typeof wxSnap.windKmh === "number") {
            wxTooltipParts.push(i18n.t("wxWind", wxSnap.windKmh));
          }
          if (typeof wxSnap.uvMax === "number") {
            wxTooltipParts.push(i18n.t("wxUv", wxSnap.uvMax));
          }
        }

        const wxHtml = wxSnap
          ? `<span class="timeline-item__wx" title="${escapeHtml(
              wxTooltipParts.join(" • ")
            )}">${escapeHtml(wxSnap.badgeText)}</span>`
          : "";
        const elevHtml =
          elevMeters !== null
            ? `<span class="timeline-item__elev">${escapeHtml(`${elevMeters}m`)}</span>`
            : "";

        const photosStripHtml =
          stopPhotos.length > 0
            ? `
            <div class="stop-photos">
              ${stopPhotos
                .map(
                  (photo, pIdx) => `
                <button
                  type="button"
                  class="stop-photo-thumb img-skeleton"
                  data-stop-order="${escapeHtml(String(stop.order))}"
                  data-photo-idx="${pIdx}"
                  title="${escapeHtml(photo.caption)}"
                >
                  <img
                    src="${escapeHtml(photo.thumbSrc || photo.src)}"
                    data-fallback="${escapeHtml(photo.fallbackSrc)}"
                    alt="${escapeHtml(photo.caption)}"
                    width="180"
                    height="92"
                    loading="lazy"
                    decoding="async"
                  />
                  <span class="stop-photo-thumb__badge">
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <polyline points="15 3 21 3 21 9"/>
                      <polyline points="9 21 3 21 3 15"/>
                      <line x1="21" y1="3" x2="14" y2="10"/>
                      <line x1="3" y1="21" x2="10" y2="14"/>
                    </svg>
                    <span>${escapeHtml(i18n.t("photoBadge"))}</span>
                  </span>
                </button>
              `
                )
                .join("")}
            </div>
          `
            : "";

        return `
          <li class="timeline-item ${isSelected ? "is-selected" : ""}" data-stop-order="${escapeHtml(
          String(stop.order)
        )}">
            <span class="timeline-item__badge">${escapeHtml(String(stop.order))}</span>
            <div
              class="timeline-item__card"
              role="button"
              tabindex="0"
              aria-label="${escapeHtml(i18n.t("stopShort", stop.order))}: ${escapeHtml(
          stopName
        )}"
            >
              <div class="timeline-item__top">
                <h3 class="timeline-item__name">${escapeHtml(stopName)}</h3>
                <div class="timeline-item__badges">
                  ${wxHtml}
                  ${elevHtml}
                  <span class="timeline-item__time">${escapeHtml(stop.time)}</span>
                </div>
              </div>
              <p class="timeline-item__desc">${escapeHtml(stopDesc)}</p>
              ${photosStripHtml}
              <div class="timeline-item__footer">
                <span class="timeline-item__submeta">${escapeHtml(
                  i18n.t("stayLabel")
                )} ${escapeHtml(stopDuration)}</span>
                <div class="timeline-item__nav">
                  <a
                    class="mini-nav-link"
                    href="${escapeHtml(nav.waze)}"
                    target="_blank"
                    rel="noopener noreferrer"
                  >${escapeHtml(i18n.t("waze"))}</a>
                  <a
                    class="mini-nav-link"
                    href="${escapeHtml(nav.gmaps)}"
                    target="_blank"
                    rel="noopener noreferrer"
                  >${escapeHtml(i18n.t("googleMaps"))}</a>
                </div>
              </div>
            </div>
          </li>
        `;
      })
      .join("");

    // Attach smooth image load reveal & offline fallback handlers
    els.timeline.querySelectorAll(".stop-photo-thumb img").forEach((img) => {
      const parent = img.closest(".img-skeleton");
      const markReady = () => {
        img.classList.add("is-loaded");
        if (parent) parent.classList.remove("img-skeleton");
      };

      if (img.complete && img.naturalWidth > 0) {
        markReady();
      } else {
        img.addEventListener("load", markReady, { once: true });
      }

      img.onerror = () => {
        if (img.dataset.fallback && img.src !== img.dataset.fallback) {
          img.src = img.dataset.fallback;
        }
        markReady();
      };
    });

    els.timeline.querySelectorAll(".stop-photo-thumb").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const stopOrder = Number(btn.dataset.stopOrder);
        const localIdx = Number(btn.dataset.photoIdx) || 0;
        const firstForStop = allTripPhotos.findIndex((p) => p.stopOrder === stopOrder);
        const targetIdx = firstForStop >= 0 ? firstForStop + localIdx : 0;
        window.TripGallery.open(allTripPhotos, targetIdx);
      });
    });

    els.timeline.querySelectorAll(".mini-nav-link").forEach((link) => {
      link.addEventListener("click", (e) => {
        e.stopPropagation();
      });
    });

    els.timeline.querySelectorAll(".timeline-item").forEach((item) => {
      const card = item.querySelector(".timeline-item__card");
      const order = Number(item.dataset.stopOrder);
      if (!card) return;

      card.addEventListener("click", () => {
        handleTimelineStopClick(order);
      });

      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleTimelineStopClick(order);
        }
      });
    });

    // Update Tab Bar Labels & Render Packing + Elevation panes
    updateTabLabels(trip);
    if (window.TripExtras) {
      window.TripExtras.renderPackingSection(els.packingContainer, trip, () => {
        updateTabLabels(trip);
      });
      if (state.elevData) {
        window.TripExtras.renderElevationChart(
          els.elevContainer,
          state.elevData,
          trip,
          (order) => handleTimelineStopClick(order)
        );
      } else if (els.elevContainer) {
        els.elevContainer.innerHTML = `<div class="elev-empty">${escapeHtml(
          i18n.t("elevLoading")
        )}</div>`;
      }
    }
  }

  function updateTabLabels(trip) {
    const active = trip || getActiveTrip();
    if (!active) return;
    const i18n = window.TripI18n;
    const stopsLen = Array.isArray(active.stops) ? active.stops.length : 0;
    const packProg = window.TripExtras
      ? window.TripExtras.getPackingProgress(active)
      : { checked: 0, total: 0 };

    if (els.tabBtnItinerary) {
      els.tabBtnItinerary.textContent = i18n.t("tabItinerary", stopsLen);
    }
    if (els.tabBtnElevation) {
      els.tabBtnElevation.textContent = i18n.t("tabElevation");
    }
    if (els.tabBtnPacking) {
      els.tabBtnPacking.textContent = i18n.t(
        "tabPacking",
        packProg.checked,
        packProg.total
      );
    }
  }

  function setActiveTab(tabName) {
    state.activeTab = tabName;
    const map = [
      { key: "itinerary", btn: els.tabBtnItinerary, pane: els.tabPaneItinerary },
      { key: "elevation", btn: els.tabBtnElevation, pane: els.tabPaneElevation },
      { key: "packing", btn: els.tabBtnPacking, pane: els.tabPanePacking }
    ];
    map.forEach(({ key, btn, pane }) => {
      const isMatch = key === tabName;
      if (btn) {
        btn.classList.toggle("is-active", isMatch);
        btn.setAttribute("aria-selected", String(isMatch));
      }
      if (pane) {
        pane.hidden = !isMatch;
      }
    });
  }

  async function refreshTripWeatherAndElevation(trip, roadLatLngs) {
    if (!trip || !window.TripExtras) return;
    const token = ++extrasToken;

    // 1. Live + 7-day extended weather per stop
    window.TripExtras.fetchTripWeather(trip)
      .then((wxMap) => {
        if (token !== extrasToken || trip.id !== state.activeTripId) return;
        state.weatherByOrder = wxMap;
        window.TripMapView.setStopWeather(wxMap, state.selectedWeatherDay);
        renderActiveTrip();
      })
      .catch(() => {
        // Offline or weather endpoint unreachable — graceful no-op
      });

    // 2. Terrain elevation profile
    window.TripExtras.fetchTripElevation(trip, roadLatLngs)
      .then((elev) => {
        if (token !== extrasToken || trip.id !== state.activeTripId) return;
        state.elevData = elev;
        renderActiveTrip();
      })
      .catch(() => {
        if (token !== extrasToken || trip.id !== state.activeTripId) return;
        window.TripExtras.renderElevationChart(els.elevContainer, null, trip);
      });
  }

  /**
   * Overpass API Nearby Places Filter Bar & Fetch Coordinator
   */
  function loadSavedPoiCategories() {
    try {
      const raw = localStorage.getItem(POI_FILTER_STORAGE_KEY);
      if (raw !== null) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) {
          state.activePoiCategories = new Set(arr.map(String));
        }
      }
    } catch (_) {
      // Ignore storage errors
    }
  }

  function savePoiCategories() {
    try {
      localStorage.setItem(
        POI_FILTER_STORAGE_KEY,
        JSON.stringify([...state.activePoiCategories])
      );
    } catch (_) {
      // Ignore storage errors
    }
  }

  function renderPoiFilterBar() {
    if (!els.poiFilterBar || !window.TripOverpass) return;
    const i18n = window.TripI18n;
    const categories = window.TripOverpass.getCategories();

    const countsByCat = new Map();
    state.pois.forEach((p) => {
      countsByCat.set(p.category, (countsByCat.get(p.category) || 0) + 1);
    });

    const hasLoadedForActive = state.poisLoadedTripId === state.activeTripId;
    const anyActive = state.activePoiCategories.size > 0;

    const chipsHtml = categories
      .map((cat) => {
        const isActive = state.activePoiCategories.has(cat.id);
        const count = countsByCat.get(cat.id) || 0;
        const countBadge =
          hasLoadedForActive && count > 0
            ? `<span class="poi-chip__count">${count}</span>`
            : "";

        return `
          <button
            type="button"
            class="poi-chip ${isActive ? "is-active" : ""}"
            style="--poi-color: ${escapeHtml(cat.color)}"
            data-poi-cat="${escapeHtml(cat.id)}"
            aria-pressed="${isActive}"
          >
            <span class="poi-chip__icon" aria-hidden="true">${cat.iconSvg}</span>
            <span>${escapeHtml(i18n.t(cat.i18nKey))}</span>
            ${countBadge}
          </button>
        `;
      })
      .join("");

    const bulkBtnHtml = anyActive
      ? `
        <button type="button" class="poi-chip poi-chip--bulk" data-poi-bulk="hide">
          <span>&times; ${escapeHtml(i18n.t("poiHideAll"))}</span>
        </button>
      `
      : `
        <button type="button" class="poi-chip poi-chip--bulk" data-poi-bulk="all">
          <span>+ ${escapeHtml(i18n.t("poiShowAll"))}</span>
        </button>
      `;

    els.poiFilterBar.innerHTML = `
      <span class="poi-bar__label ${state.poisLoading ? "is-loading" : ""}">
        <span class="poi-bar__dot" aria-hidden="true"></span>
        <span>${escapeHtml(
          state.poisLoading ? i18n.t("poiLoading") : i18n.t("poiBarLabel")
        )}</span>
      </span>
      ${chipsHtml}
      ${bulkBtnHtml}
    `;

    els.poiFilterBar.querySelectorAll("[data-poi-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const catId = btn.dataset.poiCat;
        if (state.activePoiCategories.has(catId)) {
          state.activePoiCategories.delete(catId);
        } else {
          state.activePoiCategories.add(catId);
        }
        savePoiCategories();
        applyPoiFilterChanges();
      });
    });

    const bulkBtn = els.poiFilterBar.querySelector("[data-poi-bulk]");
    if (bulkBtn) {
      bulkBtn.addEventListener("click", () => {
        if (bulkBtn.dataset.poiBulk === "hide") {
          state.activePoiCategories.clear();
        } else {
          categories.forEach((c) => state.activePoiCategories.add(c.id));
        }
        savePoiCategories();
        applyPoiFilterChanges();
      });
    }
  }

  async function refreshPoisForTrip(trip) {
    if (!trip || !window.TripOverpass) return;

    // If all filters are currently hidden, clear pins and defer network request until user enables one
    if (state.activePoiCategories.size === 0) {
      window.TripMapView.setPoiCategoryFilter(state.activePoiCategories);
      renderPoiFilterBar();
      return;
    }

    // If already loaded for this trip, filter immediately in memory (0ms)
    if (state.poisLoadedTripId === trip.id) {
      window.TripMapView.setPois(state.pois, state.activePoiCategories);
      renderPoiFilterBar();
      return;
    }

    const token = ++overpassToken;
    state.poisLoading = true;
    renderPoiFilterBar();

    try {
      const items = await window.TripOverpass.fetchTripPois(trip);
      if (token !== overpassToken || trip.id !== state.activeTripId) return;
      state.pois = items;
      state.poisLoadedTripId = trip.id;
      state.poisLoading = false;
      window.TripMapView.setPois(items, state.activePoiCategories);
      renderPoiFilterBar();
    } catch (_) {
      if (token !== overpassToken || trip.id !== state.activeTripId) return;
      state.poisLoading = false;
      renderPoiFilterBar();
      showToast(window.TripI18n.t("poiErrorToast"), 3400);
    }
  }

  function applyPoiFilterChanges() {
    const active = getActiveTrip();
    if (!active) return;
    if (state.activePoiCategories.size > 0 && state.poisLoadedTripId !== active.id) {
      refreshPoisForTrip(active);
      return;
    }
    window.TripMapView.setPoiCategoryFilter(state.activePoiCategories);
    renderPoiFilterBar();
  }

  function selectTrip(tripId, options = {}) {
    if (!tripId || (tripId === state.activeTripId && !options.force)) return;
    const target = state.trips.find((t) => t.id === tripId);
    if (!target) return;

    state.activeTripId = tripId;
    state.selectedStopOrder = null;
    state.weatherByOrder = new Map();
    state.elevData = null;
    state.pois = [];
    state.poisLoadedTripId = null;
    state.poisLoading = false;
    renderSelectors();
    renderActiveTrip();
    renderPoiFilterBar();
    syncUrlState();

    window.TripMapView.renderTrip(target, {
      animate: options.animate !== false
    });
    refreshTripWeatherAndElevation(target, null);
    refreshPoisForTrip(target);
    if (window.TripAssistant) {
      window.TripAssistant.onTripChanged(target.id);
    }
  }

  /**
   * Mobile Bottom Sheet — Supports tap cycling & smooth vertical touch/pointer dragging
   */
  function initMobileBottomSheet() {
    if (!els.panel || !els.sheetHandle) return;

    function setSheetState(nextState) {
      els.panel.dataset.sheetState = nextState;
      updateMobileSheetHint();
    }

    setMobileSheetState = setSheetState;
    updateMobileSheetHint();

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

    function finishPointer() {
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

  function initSearchAndFilters() {
    if (els.searchInput) {
      els.searchInput.addEventListener("input", () => {
        state.searchQuery = els.searchInput.value;
        if (els.searchClear) {
          els.searchClear.hidden = state.searchQuery.length === 0;
        }
        applyFilterChanges();
      });
    }

    if (els.searchClear) {
      els.searchClear.addEventListener("click", () => {
        state.searchQuery = "";
        if (els.searchInput) {
          els.searchInput.value = "";
          els.searchInput.focus();
        }
        els.searchClear.hidden = true;
        applyFilterChanges();
      });
    }

    if (els.difficultyFilter) {
      els.difficultyFilter.addEventListener("change", (e) => {
        state.difficultyFilter = e.target.value || "all";
        applyFilterChanges();
      });
    }
  }

  function updateWeatherOverlayBtnUi() {
    if (!els.wxOverlayBtn) return;
    els.wxOverlayBtn.classList.toggle("is-active", state.wxOverlayVisible);
    els.wxOverlayBtn.setAttribute("aria-pressed", String(state.wxOverlayVisible));
    if (window.TripI18n) {
      els.wxOverlayBtn.title = window.TripI18n.t("wxBtnTitle");
    }
  }

  function initWeatherOverlayFilter() {
    try {
      const saved = localStorage.getItem(WX_OVERLAY_STORAGE_KEY);
      if (saved === "0") state.wxOverlayVisible = false;
      else if (saved === "1") state.wxOverlayVisible = true;
    } catch (_) {
      // Ignore storage errors
    }

    window.TripMapView.setWeatherOverlayVisible(state.wxOverlayVisible);
    updateWeatherOverlayBtnUi();

    if (els.wxOverlayBtn) {
      els.wxOverlayBtn.addEventListener("click", () => {
        state.wxOverlayVisible = !state.wxOverlayVisible;
        try {
          localStorage.setItem(
            WX_OVERLAY_STORAGE_KEY,
            state.wxOverlayVisible ? "1" : "0"
          );
        } catch (_) {
          // Ignore storage errors
        }
        window.TripMapView.setWeatherOverlayVisible(state.wxOverlayVisible);
        updateWeatherOverlayBtnUi();
      });
    }
  }

  function initPhase6Features() {
    initWeatherOverlayFilter();

    // 1. Segmented Tabs
    [els.tabBtnItinerary, els.tabBtnElevation, els.tabBtnPacking].forEach((btn) => {
      if (!btn) return;
      btn.addEventListener("click", () => {
        setActiveTab(btn.dataset.tab || "itinerary");
      });
    });

    // 2. Live GPS "My Location" button
    if (els.myLocationBtn) {
      els.myLocationBtn.addEventListener("click", async () => {
        const i18n = window.TripI18n;
        showToast(i18n.t("locatingToast"), 4000);
        try {
          const res = await window.TripMapView.locateUserGps();
          if (res && typeof res.distToFirstKm === "number") {
            const d =
              res.distToFirstKm >= 10
                ? String(Math.round(res.distToFirstKm))
                : res.distToFirstKm.toFixed(1);
            const msgKey = res.approximate
              ? "approxDistanceFromMeet"
              : "distanceFromMeet";
            showToast(i18n.t(msgKey, d), 3600);
          } else if (res) {
            showToast(
              i18n.t(res.approximate ? "youAreHereApprox" : "youAreHere"),
              3000
            );
          }
        } catch (err) {
          if (window.location.protocol === "file:") {
            showToast(i18n.t("locationFileProtocolToast"), 5200);
          } else if (err && err.code === 1) {
            const isMac = /Mac/i.test(navigator.userAgent || "");
            showToast(
              i18n.t(isMac ? "locationMacOsToast" : "locationDeniedToast"),
              5500
            );
          } else {
            showToast(i18n.t("locationUnavailableToast"), 4500);
          }
        }
      });
    }

    // 3. Upgrade Elevation Profile once real road coordinates arrive
    window.TripMapView.onRouteReady((trip, roadLatLngs) => {
      if (trip && trip.id === state.activeTripId) {
        refreshTripWeatherAndElevation(trip, roadLatLngs);
      }
    });

    // 4. Visual Trip Builder initialization
    if (window.TripBuilder) {
      window.TripBuilder.init({
        getTrips: () => state.trips,
        getActiveTripId: () => state.activeTripId,
        showToast,
        onUpsertTrip: (newOrEditedTrip) => {
          const existingIdx = state.trips.findIndex(
            (t) => t.id === newOrEditedTrip.id
          );
          if (existingIdx >= 0) {
            state.trips[existingIdx] = newOrEditedTrip;
          } else {
            state.trips.unshift(newOrEditedTrip);
          }
          renderFilterControls();
          selectTrip(newOrEditedTrip.id, { force: true, animate: true });
        }
      });
    }

    // 5. Initialize RainViewer Live Precipitation Radar Overlay & Filter
    if (window.TripRadar) {
      window.TripRadar.init({
        map: window.TripMapView.getMap(),
        showToast
      });
    }

    // 6. Initialize Floating AI Tour Guide Assistant (Cloudflare Worker -> Gemini API)
    if (window.TripAssistant) {
      window.TripAssistant.init({
        getContext: () => ({
          activeTrip: getActiveTrip(),
          allTrips: state.trips,
          weatherByOrder: state.weatherByOrder,
          selectedWeatherDay: state.selectedWeatherDay,
          elevData: state.elevData,
          pois: state.pois
        })
      });
    }

    // 7. Register Offline PWA Service Worker on http/https
    if (
      "serviceWorker" in navigator &&
      (window.location.protocol === "http:" || window.location.protocol === "https:")
    ) {
      window.addEventListener("load", () => {
        navigator.serviceWorker.register("./sw.js").catch(() => {
          // Ignore SW registration errors in private browsing
        });
      });
    }
  }

  async function bootstrap() {
    loadSavedPoiCategories();
    window.TripI18n.init();
    window.TripMapView.initMap();
    window.TripGallery.init();
    initMobileBottomSheet();
    initSearchAndFilters();
    initPhase6Features();
    renderPoiFilterBar();

    // Map pin -> Timeline list two-way sync
    window.TripMapView.onStopSelect((stopOrder) => {
      highlightTimelineStop(stopOrder, { scroll: true });
    });

    // Re-render UI & map popups smoothly when toggling EN / HE / RU
    window.TripI18n.onChange(() => {
      // Re-localize cached live & 7-day weather descriptions into new language
      const active = getActiveTrip();
      if (active && state.weatherByOrder.size > 0 && window.TripExtras) {
        const updatedWx = new Map();
        state.weatherByOrder.forEach((val, key) => {
          const wmo = window.TripExtras.describeWmoCode(val.code);
          const localizedDays = Array.isArray(val.days)
            ? val.days.map((d) => {
                const dw = window.TripExtras.describeWmoCode(d.code);
                return { ...d, icon: dw.icon, label: dw.label };
              })
            : [];
          updatedWx.set(key, {
            ...val,
            icon: wmo.icon,
            label: wmo.label,
            days: localizedDays
          });
        });
        state.weatherByOrder = updatedWx;
        window.TripMapView.setStopWeather(updatedWx, state.selectedWeatherDay);
      }

      updateWeatherOverlayBtnUi();
      renderFilterControls();
      renderSelectors();
      renderActiveTrip();
      renderPoiFilterBar();
      updateMobileSheetHint();
      window.TripMapView.refreshLocalization();
      if (window.TripRadar) {
        window.TripRadar.refreshLocalization();
      }
      if (window.TripAssistant) {
        window.TripAssistant.refreshLocalization();
      }
      syncUrlState();
    });

    state.trips = await loadTrips();
    if (state.trips.length > 0) {
      const initialUrl = readUrlParams();
      const matchedTrip =
        (initialUrl.tripId &&
          state.trips.find((t) => t.id === initialUrl.tripId)) ||
        state.trips[0];

      state.activeTripId = matchedTrip.id;
      renderFilterControls();
      renderSelectors();
      renderActiveTrip();
      syncUrlState();

      await window.TripMapView.renderTrip(matchedTrip, { animate: false });
      refreshTripWeatherAndElevation(
        matchedTrip,
        window.TripMapView.getActiveRoadLatLngs()
      );
      refreshPoisForTrip(matchedTrip);
      if (window.TripAssistant) {
        window.TripAssistant.onTripChanged(matchedTrip.id);
      }

      // If URL deep-linked to a specific stop (?trip=...&stop=3), focus it automatically
      if (
        initialUrl.stopOrder &&
        matchedTrip.stops.some((s) => Number(s.order) === initialUrl.stopOrder)
      ) {
        highlightTimelineStop(initialUrl.stopOrder, { scroll: true });
        setTimeout(() => {
          window.TripMapView.focusStop(initialUrl.stopOrder);
        }, 220);
      }
    }

    els.select.addEventListener("change", (e) => {
      const chosenId = e.target.value;
      // If user picks a trip from top dropdown that was hidden by filters, clear filters gracefully
      const visible = getFilteredTrips();
      if (!visible.some((t) => t.id === chosenId)) {
        state.searchQuery = "";
        state.regionFilter = "all";
        state.difficultyFilter = "all";
        if (els.searchInput) els.searchInput.value = "";
        if (els.searchClear) els.searchClear.hidden = true;
        renderFilterControls();
      }
      selectTrip(chosenId);
    });

    window.addEventListener("popstate", () => {
      const params = readUrlParams();
      if (params.lang === "he" || params.lang === "ru" || params.lang === "en") {
        window.TripI18n.setLang(params.lang, { silent: true });
      }
      if (params.tripId && params.tripId !== state.activeTripId) {
        selectTrip(params.tripId);
      }
    });
  }

  document.addEventListener("DOMContentLoaded", bootstrap);
})();
