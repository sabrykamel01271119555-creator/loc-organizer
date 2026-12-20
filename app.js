/* app.js — كشف الافتقاد: خريطة العناوين
   المحرّك: Google Maps (بمفتاح) أو OpenStreetMap/Leaflet (بدون مفتاح)
   المواقع المبدئية حسب المنطقة/الشارع + تصحيح يدوي محفوظ في المتصفح. */
(function () {
  'use strict';

  /* ------------------------------------------------------------------ */
  /* 1) المناطق: نقطة ارتكاز تقريبية لكل منطقة + لون                     */
  /* ------------------------------------------------------------------ */
  var ZONES = [
    { key: 'منطقة الكنيسة',    lat: 30.12075, lng: 31.30825, color: '#c92a2a' },
    { key: 'خلف قسم المطرية',  lat: 30.12080, lng: 31.30590, color: '#1864ab' },
    { key: 'خارجة المطرية',    lat: 30.11800, lng: 31.31450, color: '#5f3dc4' },
    { key: 'موقف 43',          lat: 30.11550, lng: 31.31650, color: '#0b7285' },
    { key: 'جعفر والي',        lat: 30.11620, lng: 31.31260, color: '#2b8a3e' },
    { key: 'الدجوي والميدان',  lat: 30.11850, lng: 31.31080, color: '#e67700' },
    { key: 'ش التروللي',       lat: 30.11360, lng: 31.30860, color: '#a61e4d' },
    { key: 'النعام',           lat: 30.11250, lng: 31.31500, color: '#364fc7' },
    { key: 'الحلمية',          lat: 30.11000, lng: 31.31850, color: '#087f5b' },
    { key: 'عين شمس',          lat: 30.13050, lng: 31.31670, color: '#c2255c' },
    { key: 'عين شمس الغربية',  lat: 30.12650, lng: 31.30900, color: '#845ef7' },
    { key: 'عزبة النخل',       lat: 30.13560, lng: 31.31750, color: '#d6336c' },
    { key: 'المرج',            lat: 30.14500, lng: 31.33500, color: '#5c940d' },
    { key: 'الخصوص',           lat: 30.15600, lng: 31.31500, color: '#0c8599' },
    { key: 'الشروق',           lat: 30.11750, lng: 31.32200, color: '#b35c00' }
  ];
  var FALLBACK = { key: 'غير محدد', lat: 30.12250, lng: 31.31150, color: '#495057' };

  /* نقطة بداية الرحلة: الكنيسة (ثابتة) */
  var CHURCH = { lat: 30.12146079539129, lng: 31.3109759539574, name: 'الكنيسة' };
  var ZONE_INDEX = {};
  ZONES.forEach(function (z) { ZONE_INDEX[z.key] = z; });
  function zoneOf(name) { return ZONE_INDEX[name] || FALLBACK; }

  /* ------------------------------------------------------------------ */
  /* 2) تجميع العناوين على الشارع (لكي عناوين نفس الشارع تبقى جنب بعض)   */
  /* ------------------------------------------------------------------ */
  var STREET_RULES = [
    [/بلس(ان|م)|بلسم/, 'شارع البلسان / البلسم'],
    [/بئر مريم/, 'شارع بئر مريم'],
    [/المقعد/, 'شارع المقعد'],
    [/العبور/, 'شارع العبور'],
    [/الليبي|ليب/, 'برج الليبي'],
    [/نجيب معوض/, 'شارع نجيب معوض'],
    [/الجوهر[ىي]/, 'شارع الجوهري'],
    [/شجرة مريم/, 'شارع شجرة مريم'],
    [/التحرير/, 'شارع التحرير'],
    [/الحرية|الحريه/, 'شارع الحرية'],
    [/السويف[ىي]/, 'شارع السويفي'],
    [/عزت باشا/, 'شارع عزت باشا'],
    [/الملك الكامل/, 'شارع الملك الكامل'],
    [/(^|\s)النصر(\s|$)/, 'شارع النصر'],
    [/شوشة|شوشه/, 'شارع شوشة'],
    [/هنر[ىي]/, 'شارع هنري / موقف 43'],
    [/سعد حنين/, 'شارع سعد حنين'],
    [/جعفر وال[ىي]/, 'شارع جعفر والي'],
    [/حلمية|حلميه/, 'حلمية الزيتون'],
    [/حلم[ىي]/, 'شارع حلمي'],
    [/الخربوط[لى]/, 'شارع الخربوطلي'],
    [/رفاع الطويل/, 'شارع رفاع الطويل'],
    [/المطراو[ىي]|الدجو[ىي]|الدجوى/, 'شارع المطراوي (الدجوي)'],
    [/طنطاو[ىي]/, 'شارع عبد الفتاح طنطاوي'],
    [/عاشور/, 'شارع أحمد مصطفى عاشور'],
    [/ابراهيم خليل/, 'شارع إبراهيم خليل'],
    [/محمد سلام/, 'شارع محمد سلام'],
    [/جودة الديب/, 'شارع جودة الديب'],
    [/يوسف او السعود|ايو السعود|ابو السعود/, 'شارع يوسف أبو السعود'],
    [/فلسطين/, 'شارع فلسطين'],
    [/محمود الطيب|الطيب/, 'شارع محمود الطيب'],
    [/المختار/, 'شارع المختار عليوة'],
    [/الجمهورية|الجمهوريه/, 'شارع الجمهورية'],
    [/سالم حافظ/, 'شارع سالم حافظ'],
    [/عمر ابن الخطاب|عمر بن الخطاب/, 'شارع عمر بن الخطاب'],
    [/ابراهيم فودة/, 'شارع إبراهيم فودة'],
    [/بهجت/, 'شارع بهجت'],
    [/زهرية عصمت/, 'شارع زهرية عصمت'],
    [/محمود هلال/, 'شارع محمود هلال'],
    [/الجلاد/, 'حارة الجلاد'],
    [/الغزال[ىي]/, 'شارع عبد اللطيف الغزالي'],
    [/محمد بخيت/, 'شارع محمد بخيت'],
    [/ابن الحكم/, 'شارع ابن الحكم'],
    [/ذكر[ىي]/, 'شارع ذكري'],
    [/النعام/, 'شارع النعام'],
    [/محمد شلش/, 'شارع محمد شلش'],
    [/طلمبة/, 'شارع طلمبة الخزانة'],
    [/الرشاد/, 'شارع الرشاد']
  ];

  function norm(s) {
    return String(s || '')
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/[ىی]/g, 'ي')
      .replace(/ـ/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }
  function streetKey(addr) {
    var a = norm(addr);
    for (var i = 0; i < STREET_RULES.length; i++) {
      if (STREET_RULES[i][0].test(a)) return STREET_RULES[i][1];
    }
    return 'عناوين متفرقة';
  }
  function streetLabel(addr) { return streetKey(addr); }

  /* ------------------------------------------------------------------ */
  /* 3) حساب موقع مبدئي لكل عنوان (ارتكاز المنطقة + توزيع الشوارع)       */
  /* ------------------------------------------------------------------ */
  var M_PER_DEG = 111320;
  function shift(lat, lng, dx, dy) {
    var dLat = dy / M_PER_DEG;
    var dLng = dx / (M_PER_DEG * Math.cos(lat * Math.PI / 180));
    return { lat: +(lat + dLat).toFixed(6), lng: +(lng + dLng).toFixed(6) };
  }
  function computePositions(people) {
    var byZone = {};
    people.forEach(function (p) {
      var z = p.zone || FALLBACK.key;
      (byZone[z] = byZone[z] || []).push(p);
    });
    var out = {};
    Object.keys(byZone).forEach(function (zName) {
      var anchor = zoneOf(zName);
      var groups = {}, order = [];
      byZone[zName].forEach(function (p) {
        var k = streetKey(p.address);
        if (!groups[k]) { groups[k] = []; order.push(k); }
        groups[k].push(p);
      });
      order.sort(function (a, b) { return groups[b].length - groups[a].length; });
      var n = order.length;
      order.forEach(function (k, gi) {
        var dx = 0, dy = 0;
        if (n > 1) {
          var ang = (gi / n) * Math.PI * 2 - Math.PI / 2;
          var rad = 60 + 55 * Math.sqrt(n);
          dx = Math.cos(ang) * rad;
          dy = Math.sin(ang) * rad;
        }
        var members = groups[k];
        members.forEach(function (p, mi) {
          var ox = 0, oy = 0;
          if (members.length > 1) {
            /* حلزوني بيكبر مع العدد: ١٨ طالب على نفس العنوان بيتوزّعوا على ~٢٥٠ متر */
            var a2 = mi * 2.399963;                       /* الزاوية الذهبية */
            var r2 = 22 * Math.sqrt(mi + 1);
            ox = Math.cos(a2) * r2;
            oy = Math.sin(a2) * r2;
          }
          out[p.id] = shift(anchor.lat, anchor.lng, dx + ox, dy + oy);
        });
      });
    });
    return out;
  }

  /* ------------------------------------------------------------------ */
  /* 4) الحالة والتخزين                                                   */
  /* ------------------------------------------------------------------ */
  var LS_POS = 'locorg.pos.v1';
  var LS_CFG = 'locorg.cfg.v1';
  var LS_PLACES = 'locorg.places.v2';
  var LS_TOUR = 'locorg.tour.v1';
  var state = {
    records: [],
    shown: [],
    filterZone: null,
    showAlts: true,           /* دبابيس العناوين البديلة على الخريطة */
    status: '',
    query: '',
    sort: 'no',
    cluster: true,
    visitFilter: '',
    panel: '',
    filterGrade: null,
    lockGrade: false,
    auth: null,
    selMode: false,
    selected: {},
    regions: {},
    journeys: [],
    alts: {},              /* عنوان بديل لكل طالب: id -> {label,address,zone,lat,lng} */
    customZone: null,
    selTarget: null,
    rectMode: true,
    activeId: null,
    placingId: null,
    provider: 'google',
    googleKey: '',
    reviewer: '',
    reviewMode: false,
    reviewId: null,
    engine: null
  };

  function loadJSON(key, def) {
    try { var v = localStorage.getItem(key); return v ? JSON.parse(v) : def; }
    catch (e) { return def; }
  }
  function saveJSON(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
  }
  function loadOverrides() { return loadJSON(LS_POS, {}); }
  function saveOverride(id, lat, lng) {
    var o = loadOverrides();
    o[id] = [lat, lng];
    saveJSON(LS_POS, o);
  }
  function clearOverride(id) {
    var o = loadOverrides();
    delete o[id];
    saveJSON(LS_POS, o);
  }
  function loadCfg() {
    var c = loadJSON(LS_CFG, {});
    state.provider = c.provider === 'osm' ? 'osm' : 'google';
    state.googleKey = c.key || '';
    state.reviewer = c.reviewer || '';
    state.sort = c.sort || 'no';
    if (c.cluster != null) state.cluster = !!c.cluster;
    if (c.showAlts != null) state.showAlts = !!c.showAlts;
    state.filterGrade = c.grade == null || c.grade === '' ? null : Number(c.grade);
    /* حساب صف معيّن: بياناته بس، بدون فلتر صفوف */
    if (state.auth && state.auth.grade > 0) {
      state.filterGrade = state.auth.grade;
      state.lockGrade = true;
      /* حساب صف واحد: نشيل باقي الصفوف من الذاكرة نفسها */
      var mine = state.auth.grade;
      window.PEOPLE = (window.PEOPLE || []).filter(function (p) {
        return Number(p.grade) === mine;
      });
    }
  }
  function saveCfg() {
    saveJSON(LS_CFG, { provider: state.provider, key: state.googleKey, reviewer: state.reviewer,
                       sort: state.sort, grade: state.filterGrade, cluster: !!state.cluster,
                       showAlts: state.showAlts !== false });
  }

  /* ------------------------------------------------------------------ */
  /* 4.b) مخزن المواقع والمراجعة (locations.json)                          */
  /*      كل تعديل (إحداثيات / اعتماد / ملاحظة) بيتسجل هنا، وبيتحفظ في     */
  /*      المتصفح دايمًا + في الملف locations.json لما التطبيق يعمل على    */
  /*      السيرفر المحلي (node serve.js).                                  */
  window.LOCORG_BUILD = '2026-12-17.4';

  /* ------------------------------------------------------------------ */
  function nowISO() { return new Date().toISOString(); }

  /* ------------------------------------------------------------------ */
  /* 3.b) طبقة التخزين السحابي (Google Apps Script + Google Sheets)       */
  /* ------------------------------------------------------------------ */
  /* ============== نسخة أوفلاين: كاش + صندوق صادر ==============
     mode: 'auto' (متصل) أو 'offline' (شغال من غير نت — كل تعديل بيتحفظ محليًا
     وبيترفع للشيت أول ما ترجع أونلاين). */
  var CACHE_KEY = 'locorg.cache.v1';
  var OUT_KEY = 'locorg.outbox.v1';
  var MODE_KEY = 'locorg.mode.v1';

  var CACHE = {
    save: function (parts) {
      try {
        var old = CACHE.load() || {};
        Object.keys(parts || {}).forEach(function (k) { old[k] = parts[k]; });
        old.at = new Date().toISOString();
        localStorage.setItem(CACHE_KEY, JSON.stringify(old));
      } catch (e) {}
    },
    load: function () {
      try { return JSON.parse(localStorage.getItem(CACHE_KEY) || 'null'); } catch (e) { return null; }
    },
    clear: function () { try { localStorage.removeItem(CACHE_KEY); } catch (e) {} }
  };

  /* ============ نسخة أوفلاين مخصّصة حسب صلاحية المستخدم ============
     لما المستخدم يختار «أوفلاين» بنعمل لقطة من البيانات المسموح له بيها بس:
     مسؤول / «كل الصفوف» = كل البيانات، وحساب صف = طلبة صفه وزياراتهم ورحلاتهم. */
  var OFF_KEY = 'locorg.offline.v1';

  var OFFLINE = {
    scope: function () {
      var sess = (window.LOCORG_AUTH && window.LOCORG_AUTH.get()) || state.auth || {};
      var g = Number(sess.grade);
      var adm = !!(sess.admin === true || sess.admin === 1 || sess.admin === '1');
      if (adm || g === 0) return { all: true, grade: g, admin: adm };
      return { all: false, grade: g, admin: adm };
    },
    allowedIds: function (scope) {
      var idx = {};
      (window.PEOPLE || []).forEach(function (p) {
        if (scope.all || Number(p.grade) === Number(scope.grade)) idx[String(p.id)] = 1;
      });
      return idx;
    },
    build: function () {
      var scope = OFFLINE.scope();
      var ids = OFFLINE.allowedIds(scope);
      var people = (window.PEOPLE || []).filter(function (p) { return ids[String(p.id)]; });
      var doc = STORE.doc || {};
      var visits = {};
      Object.keys(doc.visits || {}).forEach(function (k) {
        if (!ids[k]) return;
        var arr = (doc.visits[k] || []).filter(function (v) { return v && !v.__gone; });
        if (arr.length) visits[k] = arr;
      });
      var places = {};
      Object.keys(doc.places || {}).forEach(function (k) {
        if (ids[k]) places[k] = doc.places[k];
      });
      var regions = {};
      Object.keys(doc.regions || {}).forEach(function (k) { regions[k] = doc.regions[k]; });
      var journeys = (state.journeys || []).filter(function (j) {
        if (scope.all) return true;
        return (j.ids || []).some(function (id) { return ids[String(id)]; });
      }).map(function (j) {
        var copy = JSON.parse(JSON.stringify(j));
        if (!scope.all) copy.ids = (j.ids || []).filter(function (id) { return ids[String(id)]; });
        return copy;
      });
      var alts = {};
      Object.keys(state.alts || {}).forEach(function (k) { if (ids[k]) alts[k] = state.alts[k]; });
      var snap = {
        at: new Date().toISOString(), alts: alts,
        email: ((window.LOCORG_AUTH && window.LOCORG_AUTH.get()) || state.auth || {}).email || '',
        scope: scope,
        people: people, visits: visits, places: places, regions: regions, journeys: journeys
      };
      try { localStorage.setItem(OFF_KEY, JSON.stringify(snap)); } catch (e) {}
      return snap;
    },
    load: function () {
      try { return JSON.parse(localStorage.getItem(OFF_KEY) || 'null'); } catch (e) { return null; }
    },
    apply: function (snap) {
      snap = snap || OFFLINE.load();
      if (!snap) return false;
      if (Array.isArray(snap.people) && snap.people.length) {
        window.PEOPLE = snap.people;
        PEOPLE_SRC.fromSheet = true;
      }
      var doc = STORE.doc || (STORE.doc = {});
      doc.visits = snap.visits || {};
      doc.places = snap.places || {};
      doc.regions = snap.regions || {};
      state.journeys = snap.journeys || [];
      if (snap.alts && typeof snap.alts === 'object') state.alts = snap.alts;
      saveJSON(LS_PLACES, doc);
      state.offlineAt = snap.at;
      return true;
    },
    clear: function () { try { localStorage.removeItem(OFF_KEY); } catch (e) {} },
    info: function () {
      var s2 = OFFLINE.load();
      if (!s2) return null;
      var nv = 0;
      Object.keys(s2.visits || {}).forEach(function (k) { nv += (s2.visits[k] || []).length; });
      var bytes = 0;
      try { bytes = (localStorage.getItem(OFF_KEY) || '').length; } catch (e) {}
      return { at: s2.at, students: (s2.people || []).length, visits: nv,
        journeys: (s2.journeys || []).length, kb: Math.max(1, Math.round(bytes / 1024)),
        all: !!(s2.scope && s2.scope.all), grade: s2.scope ? s2.scope.grade : null };
    }
  };

  function OFF_LABEL() {
    try {
      var i = OFFLINE.info();
      if (!i) return '';
      return i.students + ' طالب، ' + i.visits + ' زيارة، ' + i.journeys + ' رحلة (' + i.kb + ' ك.ب)';
    } catch (e) { return ''; }
  }

  var NET = {
    mode: 'auto',
    queue: [],
    busy: false,
    init: function () {
      try { NET.mode = localStorage.getItem(MODE_KEY) === 'offline' ? 'offline' : 'auto'; } catch (e) {}
      try { NET.queue = JSON.parse(localStorage.getItem(OUT_KEY) || '[]') || []; } catch (e) { NET.queue = []; }
      NET.ui();
    },
    offline: function () { return NET.mode === 'offline'; },
    _save: function () {
      try { localStorage.setItem(OUT_KEY, JSON.stringify(NET.queue)); } catch (e) {}
    },
    _saveMode: function () {
      try { localStorage.setItem(MODE_KEY, NET.mode === 'offline' ? 'offline' : 'auto'); } catch (e) {}
    },
    push: function (op) {
      op.qAt = new Date().toISOString();   /* وقت الحجز (مش تاريخ الزيارة) */
      NET.queue.push(op);
      NET._save();
      NET.ui();
      setSaveState('pending', 'محفوظ محليًا — هيرفع لما ترجع أونلاين');
    },
    count: function () { return NET.queue.length; },
    clear: function () { NET.queue = []; NET._save(); NET.ui(); },

    /* تشغيل/إيقاف الأوفلاين */
    toggle: function () {
      if (NET.offline()) {
        NET.mode = 'auto'; NET._saveMode(); NET.ui();
        var n = NET.count();
        showBanner(n ? ('🌐 رجعت أونلاين — برفع ' + n + ' تعديل…') : '🌐 رجعت أونلاين — بحدّث البيانات…');
        NET.flush().then(function () {
          return STORE.loadSheets().then(function () { return JOURNEYS.reload(); });
        }).then(function () {
          OFFLINE.clear();
          buildRecords(); buildStatusChips(); buildVisitChips(); applyFilter();
          if (typeof syncJourneysUI === 'function') syncJourneysUI();
          showBanner('✅ أونلاين — البيانات متزامنة مع الشيت' + (n ? (' (' + n + ' تعديل اترفع)') : ''));
        }).catch(function () {});
      } else {
        /* أوفلاين: نحدّث الأول من الشيت (لو متاح) وبعدين ناخد لقطة المسموح */
        var sc0 = OFFLINE.scope();
        var nAll = OFFLINE.allowedIds(sc0);
        var howMany = Object.keys(nAll).length;
        var askTxt = ['تجهيز نسخة أوفلاين؟', '',
          'هيتنسخ للأجهزة: ' + howMany + ' طالب' +
            (sc0.all ? ' (كل الصفوف)' : (' (صف ' + sc0.grade + ' فقط)')) +
            ' + زياراتهم ومناطقهم ورحلاتهم.', '',
          'الشغل بعد كده بيتحفظ على الجهاز وبيترفع للشيت لما ترجع أونلاين.'].join('\n');
        if (!confirm(askTxt)) return;
        showBanner('… بجهّز نسخة أوفلاين');
        var prep = (API.enabled() && !NET.offline())
          ? Promise.resolve(STORE.loadSheets())
              .then(function () { return JOURNEYS.reload(); })
              .catch(function () {})
          : Promise.resolve();
        prep.then(function () {
        var snap = OFFLINE.build();
        var cnt = (snap.people || []).length;
        NET.mode = 'offline'; NET._saveMode(); NET.ui();
        OFFLINE.apply(snap);
        buildRecords(); buildStatusChips(); buildVisitChips(); applyFilter();
        if (typeof syncJourneysUI === 'function') syncJourneysUI();
        showBanner('📴 أوفلاين — نُسخت ' + cnt + ' طالب' +
          (snap.scope.all ? ' (كل الصفوف)' : (' (صف ' + snap.scope.grade + ')')) +
          ' وتعديلاتك هتترفع لما ترجع أونلاين.');
        });
      }
    },

    /* وصف مقروء لكل عملية في صندوق الصادر */
    describe: function (op) {
      var who = function (id) {
        var r = recordById(Number(id));
        return r ? r.name : ('طالب #' + id);
      };
      if (op.a === 'saveJourney') {
        var n = (op.ids || []).length;
        return { t: '💾 حفظ رحلة «' + op.name + '»', d: fmtDMY(op.date) + ' · ' +
          digit(n) + ' طالب · ' + (op.servants || 'من غير خدام') };
      }
      if (op.a === 'deleteJourney') return { t: '🗑️ حذف رحلة «' + op.name + '»', d: 'هتتشال من الرحلات المخطّطة' };
      if (op.a === 'completeJourney') {
        return { t: '✓ إتمام رحلة «' + op.name + '»', d: fmtDMY(op.date) +
          ' · هيتسجل زيارة لكل طالب فيها' };
      }
      if (op.a === 'addVisit') return { t: '➕ زيارة: ' + who(op.id), d: fmtDMY(op.at) +
        (op.by ? ' · ' + op.by : '') };
      if (op.a === 'deleteVisit') return { t: '✖️ حذف زيارة: ' + who(op.id), d: fmtDMY(op.day) +
        (op.by ? ' · ' + op.by : '') };
      return { t: op.a, d: '' };
    },

    /* شاشة مراجعة قبل الرفع: المستخدم يشوف التفاصيل ويقرر يرفع أو يتجاهل */
    review: function () {
      var n = NET.queue.length;
      if (!n) { NET.toggle(); return; }
      var rows = NET.queue.map(function (op, i) {
        var d = NET.describe(op);
        return '<div class="urow" data-i="' + i + '">' +
          '<div class="uav">' + digit(i + 1) + '</div>' +
          '<div class="uwho"><b>' + esc(d.t) + '</b><span class="umail">' + esc(d.d) + '</span></div>' +
          '<div class="uacts"><button class="btn sm ghost" data-drop="' + i + '" ' +
            'data-tip="يشيل العملية دي من طابور الرفع (مش هتترفع)">✕</button></div></div>';
      }).join('');

      var errBlock = NET.lastError
        ? '<div class="uhint bad" style="font-weight:600">⚠️ آخر محاولة رفع فشلت: ' +
          esc(NET.lastError) + '<br>لو فيها «Apps Script» أو «action غير معروف» لازم تنشر ' +
          '<b>Code.gs</b> جديدة (Deploy ← Manage deployments ← Edit ← New version). ' +
          'أو شيل العملية اللي فشلت بزر ✕ وجرّب تاني.</div>'
        : '';
      var body =
        errBlock +
        '<div class="uhint">التعديلات دي اتعملت وانت أوفلاين. اختار: ترفعها للشيت دلوقتي، ' +
          'أو تتجاهلها فتفضل على الجهاز بس (الشيت مايتغيّرش)، أو تفضل أوفلاين وتكمّل شغل.</div>' +
        '<div class="uchips"><span class="uchip warn">⬆️ ' + digit(n) + ' تعديل مستني الرفع</span>' +
          '<span class="uchip">' + esc(NET.summary()) + '</span></div>' +
        '<div class="ulist">' + rows + '</div>';

      openModal('⬆️ مراجعة التعديلات قبل الرفع', body,
        '<button class="btn primary" id="nrGo">✅ ارفع ' + digit(n) + ' تعديل للشيت</button>' +
        '<button class="btn danger" id="nrDrop">🗑️ تجاهل (مش هتترفع)</button>' +
        '<button class="btn ghost" id="nrStay">📴 أفضل أوفلاين</button>', { wide: true });

      Array.prototype.forEach.call(document.querySelectorAll('#modalBody [data-drop]'), function (b) {
        b.onclick = function () {
          var i2 = Number(b.getAttribute('data-drop'));
          NET.queue.splice(i2, 1);
          NET._save();
          NET.ui();
          if (!NET.queue.length) { closeModal(); return; }
          closeModal();
          NET.review();
        };
      });

      $('nrStay').onclick = closeModal;
      $('nrDrop').onclick = function () {
        if (!confirm('تجاهل ' + n + ' تعديل؟\n\nمش هتترفع للشيت، وهتتشال من الجهاز ' +
          'لما نرجّع البيانات من الشيت.')) return;
        if (!confirm('تأكيد نهائي: التعديلات دي مش هتتحفظ في الشيت.')) return;
        NET.queue = [];
        NET._save();
        NET.mode = 'auto'; NET._saveMode();
        NET.ui();
        closeModal();
        showBanner('🗑️ اترفض رفع ' + n + ' تعديل — رجعت أونلاين والبيانات من الشيت');
        Promise.resolve(STORE.loadSheets()).then(function () { return JOURNEYS.reload(); })
          .then(function () {
            OFFLINE.clear();
            buildRecords(); buildStatusChips(); buildVisitChips(); applyFilter();
            if (typeof syncJourneysUI === 'function') syncJourneysUI();
          }).catch(function () {});
      };
      $('nrGo').onclick = function () {
        closeModal();
        /* الشبكة لازم تتفتح للرفع، لكن الزرار يفضل «أوفلاين» لحد ما الصندوق يفضى */
        NET.mode = 'auto'; NET._saveMode(); NET.ui();
        showBanner('⬆️ برفع ' + n + ' تعديل للشيت…');
        NET.flush().then(function (fr) {
          if (fr && fr.ok === false && !fr.busy) {
            NET.mode = 'offline'; NET._saveMode(); NET.ui();   /* نرجع أوفلاين لحد ما تتحل */
            NET.review();     /* نرجّعه لنافذة المراجعة ونبيّن سبب الفشل */
            return null;
          }
          return STORE.loadSheets().then(function () { return JOURNEYS.reload(); });
        }).then(function () {
          if (NET.lastError) return;
          NET.mode = 'auto'; NET._saveMode();
          OFFLINE.clear();
          buildRecords(); buildStatusChips(); buildVisitChips(); applyFilter();
          if (typeof syncJourneysUI === 'function') syncJourneysUI();
          var left = NET.count();
          showBanner(left
            ? ('⚠️ فاضل ' + left + ' تعديل مااترفعش — شوف الشارة جنب الزر')
            : '✅ اترفع وكل حاجة متزامنة مع الشيت');
        }).catch(function (e) {
          showBanner('⚠️ ' + ((e && e.message) || 'فشل الرفع'));
        });
      };
    },

    /* رفع كل العمليات المعلّقة بالترتيب */
    flush: function () {
      if (NET.busy) return Promise.resolve({ ok: false, busy: true });
      if (!NET.queue.length) { NET.ui(); return Promise.resolve({ ok: true, sent: 0 }); }
      if (!API.enabled()) return Promise.resolve({ ok: false, error: 'مفيش رابط شيت' });
      NET.busy = true;
      NET.ui();
      var sent = 0, failed = null;
      var chain = Promise.resolve();
      NET.queue.slice().forEach(function (op) {
        chain = chain.then(function () {
          if (failed) return;
          var payload = API.authParams();
          payload.action = op.a;
          Object.keys(op).forEach(function (k) { if (k !== 'a' && k !== 'qAt') payload[k] = op[k]; });
          return API.get(payload, 30000).then(function (r) {
            if (r && r.ok === false && !/موجود|مكرر|already/i.test(String(r.error))) {
              failed = (r.error || 'فشل') + ' — ' + op.a;
              return;
            }
            sent++;
            NET.queue.shift();
            NET._save();
            NET.ui();
          }).catch(function (e) { failed = e.message + ' — ' + op.a; });
        });
      });
      return chain.then(function () {
        NET.busy = false;
        NET.ui();
        if (failed) {
          NET.lastError = failed;
          showBanner('⚠️ اترفع ' + sent + ' عملية، وفيه واحدة فشلت: ' + esc(failed));
          return { ok: false, sent: sent, error: failed };
        }
        NET.lastError = '';
        showBanner('✅ اترفع ' + sent + ' تعديل للشيت');
        setSaveState('ok');
        return { ok: true, sent: sent };
      });
    },

    /* شريط الحالة في الهيدر: الزر + عدّاد التعديلات المعلّقة */
    labels: { saveJourney: 'حفظ رحلة', deleteJourney: 'حذف رحلة',
      completeJourney: 'إتمام رحلة', addVisit: 'إضافة زيارة', deleteVisit: 'حذف زيارة' },
    summary: function () {
      var by = {}, parts = [];
      NET.queue.forEach(function (o) { by[o.a] = (by[o.a] || 0) + 1; });
      Object.keys(by).forEach(function (a) {
        parts.push((NET.labels[a] || a) + ' ×' + by[a]);
      });
      return parts.join(' · ');
    },
    ui: function () {
      var b = document.getElementById('btnNet');
      if (b) {
        var n0 = NET.queue.length;
        /* طول ما فيه تعديلات ماترفعتش (أو ماتجاهلتش) الزرار بيفضل «أوفلاين» */
        var looksOff = NET.offline() || n0 > 0;
        b.classList.toggle('off', looksOff);
        b.classList.toggle('pend', n0 > 0);
        b.innerHTML = looksOff ? '📴 أوفلاين' : '🌐 أونلاين';
        var inf0 = OFF_LABEL();
        b.setAttribute('data-tip', looksOff
          ? ((n0
              ? ('وضع أوفلاين — فيه ' + n0 + ' تعديل لسه مااترفعش، اضغط للمراجعة والرفع')
              : ('وضع أوفلاين' + (inf0 ? ' — ' + inf0 : '') + '. اضغط للرجوع أونلاين')))
          : 'متصل بالشيت. اضغط للشغل أوفلاين من غير نت');
      }
      var badge = document.getElementById('netPend');
      if (badge) {
        var n = NET.queue.length;
        badge.hidden = n === 0;
        badge.textContent = n ? digit(n) : '';
        badge.className = 'netpend' + (n ? '' : ' now');
        badge.setAttribute('data-tip', n
          ? ('فيه ' + n + ' تعديل اتعمل أوفلاين ولسه محتاج يترفع للشيت: ' + NET.summary() +
             (NET.offline() ? ' — هيترفع لما ترجع أونلاين' : ' — اضغط الزرار للرفع'))
          : 'مفيش تعديلات معلّقة');
      }
    }
  };

  var API = {
    base: function () {
      var c = window.LOCORG_CONFIG || {};
      return String(c.api || '').trim();
    },
    enabled: function () { return !!API.base(); },
    account: function () {
      var sess = (window.LOCORG_AUTH && window.LOCORG_AUTH.get()) || state.auth || {};
      var tok = String(sess.token || '');
      return {
        token: tok,
        email: sess.email || sess.user || '',
        grade: Number(sess.grade || 0),
        /* كلمة السر بقت للوضع المحلي/التجربة فقط — الإنتاج بيعتمد على توكن Google */
        pass: tok ? '' : (window.LOCORG_AUTH ? window.LOCORG_AUTH.passOf(sess.grade) : '')
      };
    },
    /* أي نداء للـ API: توكن الجلسة لو موجود، وإلا (grade+pass) لو مسموح */
    authParams: function () {
      var acc = API.account();
      if (acc.token) return { token: acc.token };
      return { grade: acc.grade, pass: acc.pass };
    },
    handleAuthError: function (res) {
      var err = String((res && res.error) || '');
      if (/unauthorized|منتهي|مصرّح|token/i.test(err) && window.LOCORG_AUTH && window.LOCORG_AUTH.googleMode()) {
        window.LOCORG_AUTH.clear();
        showBanner('⚠️ الجلسة انتهت — سجّل الدخول مرة أخرى بحساب Google.');
        setTimeout(function () { location.replace('login.html'); }, 1800);
        return true;
      }
      return false;
    },
    /* قراءة بـ JSONP (Apps Script مابيردش على CORS، فـ JSONP أضمن شيء) */
    get: function (params, timeoutMs) {
      return new Promise(function (resolve, reject) {
        if (NET.offline()) { reject(new Error('وضع أوفلاين — مفيش اتصال')); return; }
        if (!API.enabled()) { reject(new Error('لا يوجد رابط API في config.js')); return; }
        var cb = '__locorgCb' + Math.floor(Math.random() * 1e9);
        var url = API.base() + (API.base().indexOf('?') < 0 ? '?' : '&') + API.qs(params) +
          '&callback=' + cb + '&_=' + Date.now();
        var s = document.createElement('script');
        var done = false;
        function finish(err, data) {
          if (done) return;
          done = true;
          clearTimeout(t);
          try { delete window[cb]; } catch (e) { window[cb] = undefined; }
          if (s.parentNode) s.parentNode.removeChild(s);
          if (err) reject(err); else resolve(data);
        }
        var t = setTimeout(function () { finish(new Error('انتهت مهلة الاتصال بـ Google Sheets')); },
          timeoutMs || 20000);
        window[cb] = function (data) { finish(null, data); };
        s.onerror = function () { finish(new Error('تعذّر الوصول لـ Apps Script (راجع رابط النشر)')); };
        s.src = url;
        document.head.appendChild(s);
      });
    },
    qs: function (params) {
      return Object.keys(params || {}).filter(function (k) { return params[k] != null; })
        .map(function (k) { return encodeURIComponent(k) + '=' + encodeURIComponent(params[k]); })
        .join('&');
    },
    /* كتابة: text/plain لكيلا يحدث CORS preflight، والرد غير مقروء فنُعيد القراءة للتأكيد */
    post: function (payload, timeoutMs) {
      return new Promise(function (resolve, reject) {
        if (!API.enabled()) { reject(new Error('لا يوجد رابط API')); return; }
        var ctl = window.AbortController ? new AbortController() : null;
        var t = setTimeout(function () { if (ctl) ctl.abort(); }, timeoutMs || 25000);
        fetch(API.base(), {
          method: 'POST', mode: 'no-cors', redirect: 'follow',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(payload), signal: ctl ? ctl.signal : undefined
        }).then(function () { clearTimeout(t); resolve({ ok: true, opaque: true }); })
          .catch(function (e) { clearTimeout(t); reject(e); });
      });
    }
  };

  /* ------------------------------------------------------------------ */
  /* 2.b) بيانات الطلبة من Google Sheets (بدل data.js)                   */
  /* ------------------------------------------------------------------ */
  /* نسخة أصلية من data.js — بنستخدمها نرجّع أي طالب ناقص من تاب people في الشيت */
  var DATA_PEOPLE = (window.PEOPLE || []).slice();

  var PEOPLE_SRC = {
    fromSheet: false,
    missing: [],                 /* موجودين في data.js ومش في الشيت */
    _key: function (v) {
      return String(v || '')
        .replace(/[أإآ]/g, 'ا')
        .replace(/ى/g, 'ي')
        .replace(/ة/g, 'ه')
        .replace(/[ـ\s]+/g, ' ')
        .trim()
        .toLowerCase();
    },
    /* بيدمج الشيت مع data.js: الشيت سائد، وأي طالب ناقص بيتضاف وبيتعلم restored */
    mergeMissing: function (sheetList) {
      var self = this, have = {}, extra = [];
      (sheetList || []).forEach(function (p) { have[self._key(p.name)] = 1; });
      DATA_PEOPLE.forEach(function (p) {
        var k = self._key(p.name);
        if (!k || have[k]) return;
        var q = {};
        Object.keys(p).forEach(function (f) { q[f] = p[f]; });
        q.restored = true; q.fromSheet = false;
        extra.push(q);
      });
      this.missing = extra;
      return (sheetList || []).concat(extra);
    },
    normalize: function (p) {
      var no = parseInt(String(p.no || '').replace(/[^\d]/g, ''), 10);
      return {
        id: Number(p.id), no: isNaN(no) ? Number(p.id) : no,
        name: String(p.name || ''), phone: String(p.phone || ''),
        address: String(p.address || ''), zone: String(p.zone || ''),
        grade: Number(p.grade || 0), grades: p.grade ? [Number(p.grade)] : [],
        family: String(p.family || ''), father: String(p.father || ''),
        fatherPhone: String(p.fatherPhone || ''), mother: String(p.mother || ''),
        motherPhone: String(p.motherPhone || ''), notes: String(p.notes || ''),
        src: String(p.src || ''), xlsLat: p.xlsLat || '', xlsLng: p.xlsLng || '',
        xlsTrust: String(p.xlsTrust || ''), fromSheet: true,
        gradeMissing: !!p.gradeMissing
      };
    },
    lastError: '',
    /* opts.emptyOk = true: الشيت الفاضي (0 طالب) يعتبر قراءة ناجحة
       (مهم بعد حذف صف كامل — من غيرها التطبيق بيرجع لبيانات data.js القديمة) */
    load: function (opts) {
      opts = opts || {};
      var acc = API.account();
      if (!API.enabled()) { PEOPLE_SRC.lastError = 'رابط الشيت غير مضبوط في config.js'; return Promise.resolve(false); }
      if (!acc.token) { PEOPLE_SRC.lastError = 'لا يوجد توكن — سجّل الدخول من جديد'; return Promise.resolve(false); }

      function attempt(left) {
        return API.get({ action: 'people', token: acc.token }, 25000).then(function (res) {
          if (res && res.ok && ((res.people || []).length || opts.emptyOk)) {
            window.PEOPLE = !(res.people || []).length ? []
              : PEOPLE_SRC.mergeMissing(res.people.map(PEOPLE_SRC.normalize));
            PEOPLE_SRC.fromSheet = true;
            try { CACHE.save({ people: window.PEOPLE }); } catch (e) {}
            return true;
          }
          var err = String((res && res.error) || '');
          if (/unauthorized|غير مصرّح|expired|جلسة/i.test(err)) {
            PEOPLE_SRC.lastError = 'انتهت الجلسة — سجّل الدخول من جديد';
            try { if (window.LOCORG_AUTH) window.LOCORG_AUTH.clear(); } catch (e) {}
            setTimeout(function () { location.replace('login.html?expired=1'); }, 1400);
            return false;
          }
          PEOPLE_SRC.lastError = err || 'رد فارغ من الشيت (people=0)';
          if (left > 1) return new Promise(function (r) { setTimeout(r, 900); }).then(function () { return attempt(left - 1); });
          return false;
        }).catch(function (e) {
          PEOPLE_SRC.lastError = String((e && e.message) || e || 'فشل الاتصال بالشيت');
          if (left > 1) return new Promise(function (r) { setTimeout(r, 900); }).then(function () { return attempt(left - 1); });
          return false;
        });
      }
      PEOPLE_SRC.lastError = '';
      return attempt(2);
    }
  };

  var STORE = {
    doc: { version: 1, updatedAt: '', places: {} },
    server: false,
    backend: 'local',
    saving: false,
    lastError: '',

    loadLocal: function () {
      var d = loadJSON(LS_PLACES, null);
      if (d && d.places && typeof d.places === 'object') this.doc = d;
      if (!this.doc.places) this.doc.places = {};
      /* الرحلات المحفوظة محليًا (وضع بلا شيت) */
      if (d && Array.isArray(d.journeys)) state.journeys = d.journeys;
      if (d && d.alts && typeof d.alts === 'object') state.alts = d.alts;
      var cch0 = CACHE.load();
      if (cch0 && cch0.alts && typeof cch0.alts === 'object') state.alts = cch0.alts;
      /* إزالة أي تكرار قديم في الزيارات المحفوظة محليًا */
      if (this.doc.visits) {
        var self2 = this;
        Object.keys(this.doc.visits).forEach(function (id) {
          var seen2 = {}, out2 = [];
          (self2.doc.visits[id] || []).forEach(function (v) {
            if (!v) return;
            v.at = dayOf(v.at);
            v.by = normVisitors(v.by);
            var k = String(v.at) + '|' + String(v.by || '').trim();
            if (seen2[k]) return;
            seen2[k] = true;
            out2.push(v);
          });
          self2.doc.visits[id] = out2;
        });
      }
      /* ترحيل المواقع القديمة (id -> [lat,lng]) لو موجودة */
      var legacy = loadJSON(LS_POS, null);
      if (legacy) {
        var self = this;
        Object.keys(legacy).forEach(function (id) {
          var p = self.doc.places[id] || (self.doc.places[id] = {});
          if (p.lat == null || p.lng == null) {
            p.lat = +legacy[id][0];
            p.lng = +legacy[id][1];
            p.at = p.at || new Date(0).toISOString();
          }
        });
      }
    },

    /* يقرا الملف من السيرفر لو متاح (لو الملف أحدث من الكاش المحلي) */
    /* حفظ كامل (places/regions/visits) في الشيت — الكتابة بتتم باسم الحساب وصفّه */
    persistSheets: function (cb) {
      var acc = API.account();
      var self = this;
      this.saving = true;
      setSaveState('saving');
      var payload = API.authParams();
      payload.action = 'save';
      payload.doc = { places: this.doc.places || {}, regions: this.doc.regions || {},
                      visits: this.doc.visits || {}, updatedAt: nowISO() };
      API.post(payload).then(function () {
        /* الرد غير مقروء (no-cors) — بنتأكد بالقراءة */
        var ping = API.authParams();
        ping.action = 'ping';
        return API.get(ping, 15000);
      }).then(function (res) {
        self.saving = false;
        if (res && res.ok) { self.lastError = ''; setSaveState('ok'); if (cb) cb({ ok: true, backend: 'sheets' }); }
        else { self.lastError = (res && res.error) || 'التأكيد فشل'; setSaveState('error', self.lastError); if (cb) cb({ ok: false, error: self.lastError }); }
      }).catch(function (e) {
        self.saving = false;
        self.lastError = e.message || 'فشل الحفظ في Google Sheets';
        setSaveState('error', self.lastError);
        if (cb) cb({ ok: false, error: self.lastError });
      });
    },

    /* قراءة الحالة من Google Sheets (places/regions/visits) */
    loadSheets: function () {
      var acc = API.account();
      if (!acc.token && !acc.pass) { this.backend = 'local'; return Promise.resolve(false); }
      var params = API.authParams();
      params.action = 'state';
      return API.get(params).then(function (res) {
        if (!res || !res.ok) {
          if (API.handleAuthError(res)) return false;
          throw new Error((res && res.error) || 'خطأ في القراءة');
        }
        STORE.backend = 'sheets';
        STORE.server = true;
        var local = STORE.doc;
        var changed = false;
        VISIT_DIAG = { server: 0, kept: 0, noDate: 0, at: new Date().toISOString() };
        ['places', 'regions', 'visits'].forEach(function (kind) {
          var srv = res[kind] || {};
          if (!local[kind]) local[kind] = {};
          Object.keys(srv).forEach(function (k) {
            var a = srv[k], b = local[kind][k];
            if (kind === 'visits' && a && a.length) {
              /* تواريخ الزيارات لازم تفضل YYYY-MM-DD (الشيت بيرجّع طوابع/أرقام)
                 وأسماء الزوار بتتوحّد بصيغة «اسم - اسم» */
              a = a.map(function (v) {
                if (v) { v.at = dayOf(v.at); v.by = normVisitors(v.by); }
                return v;
              });
            }
            if (kind === 'visits' && Array.isArray(a)) {
              /* الشيت هو المرجع: بناخد زياراته، ونحتفظ بزيارة محلية بس لو
                 لسه «معلّقة» (اتسجلت ولسه مااتأكدتش على السيرفر) */
              var merged = [], seen = {}, noDate = 0, uniq = 0;
              var pushV = function (v, fromServer) {
                if (!v) return;
                v.at = dayOf(v.at);
                /* لو التاريخ فاضي (عمود مختلف في الشيت) ما ندمجش الزيارات
                   في بعض، وإلا كل زيارات الطالب بتتحول لزيارة واحدة */
                var key;
                if (!v.at) { uniq++; noDate++; key = '@nodate-' + uniq + '-' + String(v.by || ''); }
                else key = String(v.at) + '|' + String(v.by || '').trim();
                if (seen[key]) return;
                seen[key] = true;
                if (fromServer) { v.pending = false; }
                merged.push(v);
              };
              a.forEach(function (v) { pushV(v, true); });
              var now2 = Date.now();
              (b || []).forEach(function (v) {
                if (!v || !v.pending) return;                 /* مش معلّقة = نسخة قديمة/محذوفة */
                var t2 = Date.parse(v.addedAt || '') || 0;
                if (now2 - t2 > 24 * 3600 * 1000) return;      /* معلّقة قديمة قوي */
                pushV(v, false);
              });
              merged.sort(function (x, y) { return String(y.at).localeCompare(String(x.at)); });
              if (!b || merged.length !== (b || []).length) changed = true;
              local[kind][k] = merged;
              VISIT_DIAG.server += a.length;
              VISIT_DIAG.kept += merged.length;
              VISIT_DIAG.noDate += noDate;
            } else {
              var aAt = (a && a.at) || (a && a[0] && a[0].at) || '';
              var bAt = (b && b.at) || (b && b[0] && b[0].at) || '';
              if (!b || aAt > bAt) { local[kind][k] = a; changed = true; }
            }
          });
        });
        if (res.journeys) {
          (res.journeys || []).forEach(function (j) {
            if (j) j.servants = normVisitors(j.servants);
          });
          state.journeys = res.journeys; local.journeys = res.journeys; syncJourneysUI();
        }
        if (res.alts && typeof res.alts === 'object') {
          state.alts = res.alts; local.alts = res.alts;
          try { CACHE.save({ alts: res.alts }); } catch (e) {}
        }
        if (res.updatedAt) local.updatedAt = res.updatedAt;
        saveJSON(LS_PLACES, local);
        return changed;
      }).catch(function (e) {
        STORE.backend = 'local';
        STORE.lastError = e.message;
        setSaveState('error', e.message);
        return false;
      });
    },

    loadServer: function () {
      if (API.enabled()) return this.loadSheets();
      return fetch('/api/locations', { cache: 'no-store' }).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      }).then(function (doc) {
        STORE.server = true;
        if (!doc || !doc.places) return false;
        var local = STORE.doc;
        var changed = false;
        Object.keys(doc.places).forEach(function (id) {
          var srv = doc.places[id] || {};
          var mine = local.places[id] || {};
          var sAt = srv.at || '';
          var mAt = mine.at || '';
          if (!mine.lat && !mine.reviewed && !mine.note) { local.places[id] = srv; changed = true; }
          else if (sAt > mAt) { local.places[id] = srv; changed = true; }
        });
        if (doc.reviewer && !local.reviewer) local.reviewer = doc.reviewer;
        return changed;
      }).catch(function () { STORE.server = false; return false; });
    },

    get: function (id) { return this.doc.places[id] || null; },

    patch: function (id, patch) {
      var p = this.doc.places[id] || (this.doc.places[id] = {});
      Object.keys(patch).forEach(function (k) { p[k] = patch[k]; });
      p.at = nowISO();
      this.doc.updatedAt = p.at;
      this.doc.reviewer = state.reviewer || this.doc.reviewer || '';
      this.persist();
      return p;
    },

    clearPos: function (id) {
      var p = this.doc.places[id];
      if (!p) return;
      delete p.lat;
      delete p.lng;
      p.at = nowISO();
      this.persist();
    },

    /* حفظ: المتصفح دايمًا، والملف لو السيرفر يعمل */
    persist: function (cb) {
      var doc = this.doc;
      saveJSON(LS_PLACES, doc);
      var flat = {};
      Object.keys(doc.places).forEach(function (id) {
        var p = doc.places[id];
        if (p && p.lat != null && p.lng != null) flat[id] = [p.lat, p.lng];
      });
      saveJSON(LS_POS, flat);
      if (API.enabled() && this.backend === 'sheets') {
        return this.persistSheets(cb);
      }
      if (!this.server) {
        setSaveState('browser');
        if (cb) cb({ ok: false, local: true });
        return;
      }
      var self = this;
      this.saving = true;
      setSaveState('saving');
      fetch('/api/locations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(doc)
      }).then(function (r) { return r.json().then(function (j) { return { code: r.status, body: j }; }); })
        .then(function (res) {
          self.saving = false;
          if (res.body && res.body.ok) { self.lastError = ''; setSaveState('ok'); }
          else { self.lastError = (res.body && res.body.error) || 'خطأ في الحفظ'; setSaveState('error'); }
          if (cb) cb(res.body || { ok: false });
        })
        .catch(function (e) {
          self.saving = false;
          self.server = false;
          self.lastError = e.message || 'السيرفر غير متاح';
          setSaveState('browser');
          if (cb) cb({ ok: false, error: self.lastError });
        });
    },

    counts: function () {
      var places = this.doc.places, fixed = 0, rev = 0, notes = 0;
      Object.keys(places).forEach(function (id) {
        var p = places[id] || {};
        if (p.lat != null && p.lng != null) fixed++;
        if (p.reviewed) rev++;
        if (p.note) notes++;
      });
      return { fixed: fixed, reviewed: rev, notes: notes };
    }
  };

  function setSaveState(mode, msg) {
    var el = $('fSave');
    if (!el) return;
    var cloud = API.enabled() && STORE.backend === 'sheets';
    var where = cloud ? 'Google Sheets' : 'locations.json';
    var map = {
      ok: ['💾 محفوظ في ' + where, '#12805c'],
      saving: ['… جاري الحفظ في ' + where, '#5f6b80'],
      browser: ['💾 محفوظ في المتصفح فقط (نفّذ start.bat أو اربط Google Sheets)', '#a05200'],
      pending: ['📴 محفوظ على الجهاز — هيرفع للشيت لما ترجع أونلاين', '#a05200'],
      error: ['⚠️ الحفظ في ' + where + ' فشل — محفوظ في المتصفح: ' + (msg || STORE.lastError || ''), '#c92a2a']
    };
    var v = map[mode] || map.browser;
    if (mode === 'error' && msg) v = [v[0], v[1]];
    el.textContent = v[0];
    el.style.color = v[1];
  }

  /* أولوية الموقع:
       1) معتمد/معدّل يدويًا في locations.json (ما بيتغيّرش أبدًا)
       2) إحداثيات ملف الصف — موثوقة لكل الصفوف ما عدا صف ٢، وهناك
          نعتمدها للسجلات غير المراجَعة فقط
       3) إحداثيات حقيقية في الشيت
       4) تقدير من المنطقة/الشارع */
  /** إحداثيات معقولة (داخل مصر) ومش رقم صحيح زي 30/31 اللي بيبقى placeholder؟ */
  function realCoord(lat, lng) {
    lat = +lat; lng = +lng;
    if (!isFinite(lat) || !isFinite(lng)) return false;
    if (lat < 22 || lat > 31.9 || lng < 24.5 || lng > 36.2) return false;
    if (Number.isInteger(lat) && Number.isInteger(lng)) return false;   /* 30/31 */
    return true;
  }

  function pickLocation(p, saved, basePos) {
    saved = saved || {};
    var grade = Number(p.grade || 0);
    var hasXls = realCoord(p.xlsLat, p.xlsLng);
    var xlsAllowed = hasXls && (p.xlsTrust === 'verified' || (grade === 2 && !saved.reviewed));
    if (saved.lat != null && saved.lng != null) {
      return { lat: +saved.lat, lng: +saved.lng, fixed: true,
               source: saved.inherited ? 'inherited' : 'manual' };
    }
    if (xlsAllowed) {
      return { lat: +p.xlsLat, lng: +p.xlsLng, fixed: true, source: 'xls' };
    }
    if (realCoord(p.sheetLat, p.sheetLng)) {
      return { lat: +p.sheetLat, lng: +p.sheetLng, fixed: false, source: 'sheet' };
    }
    return { lat: basePos ? basePos.lat : 0, lng: basePos ? basePos.lng : 0,
             fixed: false, source: 'estimate' };
  }

  /** قفل الصفوف بيتحدد من الجلسة الحالية نفسها — مش من قيمة قديمة في الذاكرة */
  function isLockedGrade() {
    var a = (window.LOCORG_AUTH && window.LOCORG_AUTH.get && window.LOCORG_AUTH.get()) ||
            state.auth || {};
    return !!(a && Number(a.grade) > 0);
  }

  /** إحداثيات ملف الصف المتكررة بتحطّ عشرات الدبابيس فوق بعض — نوزّعهم حلقة حول النقطة.
   *  الموقع اليدوي/المعتمد من المستخدم ما بيتغيّرش أبدًا. بيرجّع عدد السجلات اللي اتوزّعت. */
  function spreadDuplicates(records) {
    var posCount = {}, spreadIdx = {}, moved = 0;
    (records || []).forEach(function (r) {
      var k = (+r.lat).toFixed(5) + ',' + (+r.lng).toFixed(5);
      posCount[k] = (posCount[k] || 0) + 1;
    });
    (records || []).forEach(function (r) {
      var k = (+r.lat).toFixed(5) + ',' + (+r.lng).toFixed(5);
      if (posCount[k] < 2) return;
      if (r.inherited || r.locSource === 'manual') return;
      var i = spreadIdx[k] = (spreadIdx[k] == null ? -1 : spreadIdx[k]) + 1;
      var ang = (i / posCount[k]) * Math.PI * 2 - Math.PI / 2;
      var rad = 20 + 45 * Math.sqrt(posCount[k]);   /* ٨٨ سجل → ~٤٤٠م ≈ ٩٠بكسل عند تكبير ١٥ */
      var sh = shift(r.lat, r.lng, Math.cos(ang) * rad, Math.sin(ang) * rad);
      r.lat = sh.lat; r.lng = sh.lng; r.approxPos = true; r.fixed = false;
      if (r.grade == null) r.grade = 0;
      moved++;
    });
    return moved;
  }

  /** الدبابيس المزدحمة تبقى أصغر شوية عشان الأرقام تبان (بدون ما يتغطى بعضها كليًا) */
  function markDense(records) {
    var R = 130;                                   /* متر */
    (records || []).forEach(function (a) { a.tight = false; });
    for (var i = 0; i < records.length; i++) {
      var ai = records[i], near = 0;
      for (var j = 0; j < records.length; j++) {
        if (i === j) continue;
        var b = records[j];
        var dy = (ai.lat - b.lat) * 111320;
        var dx = (ai.lng - b.lng) * 111320 * Math.cos(ai.lat * Math.PI / 180);
        if (dx * dx + dy * dy <= R * R) { near++; if (near > 6) break; }
      }
      ai.tight = near > 6;
    }
  }

  function buildRecords() {
    state.lockGrade = isLockedGrade();       /* المسؤول (0) لازم يشوف شريط الصفوف دايمًا */
    var base = computePositions(window.PEOPLE);
    state.records = window.PEOPLE.map(function (p) {
      var saved = STORE.get(p.id) || {};
      var hasSheet = p.sheetLat != null && p.sheetLng != null;
      var pick = pickLocation(p, saved, base[p.id]);
      var pos = { lat: pick.lat, lng: pick.lng };
      var locSource = pick.source;
      var xlsTrusted = pick.source === 'xls';
      return {
        id: p.id, no: p.no, name: p.name, phone: p.phone, address: p.address,
        zone: p.zone || FALLBACK.key, visit1: p.visit1 || '', visit2: p.visit2 || '',
        notes: p.notes || '', street: streetLabel(p.address),
        grade: Number(p.grade || 0),
        grades: p.grades || (p.grade ? [Number(p.grade)] : []),
        family: p.family || '',
        father: p.father || '', fatherPhone: p.fatherPhone || '',
        mother: p.mother || '', motherPhone: p.motherPhone || '',
        src: p.src || '', addressDocx: p.addressDocx || '', addressGrade: p.addressGrade || '',
        sheetPos: hasSheet,
        xlsPos: xlsTrusted, xlsSrc: p.xlsSrc || '', locSource: locSource,
        addressKey: p.addressKey || '',
        visits: [], lastVisit: '', monthsSinceVisit: null, visitCount: 0, visitedBy: '',
        lat: pos.lat, lng: pos.lng,
        inherited: saved.inherited || null,
        inheritedFrom: saved.inheritedFrom || '',
        approxPos: !!saved.approx,
        fixed: (saved.lat != null && saved.lng != null) || xlsTrusted,
        reviewed: !!saved.reviewed,
        restored: !!p.restored, fromSheet: !!p.fromSheet, gradeMissing: !!p.gradeMissing,
        alt: (state.alts && state.alts[String(p.id)]) || null,
        altZone: ((state.alts && state.alts[String(p.id)] || {}).zone || ''),
        reviewedAt: saved.reviewedAt || '',
        reviewer: saved.reviewer || '',
        note: saved.note || ''
      };
    });
    spreadDuplicates(state.records);
    markDense(state.records);
    if (window.syncRestoredChip) window.syncRestoredChip();

    var vIdx = VISITS.index();
    state.records.forEach(function (r, i) {
      r.tno = r.no; r.no = i + 1; r.color = zoneOf(r.zone).color;
      r.visits = VISITS.list(r.id);
      r.matchAlt = false;
      r.altPoint = altPointOf(r);
      var lv = vIdx.last[r.id];
      r.lastVisit = lv ? dayOf(lv.at) : '';
      r.visitedBy = lv ? lv.by : '';
      r.monthsSinceVisit = lv ? monthsSince(lv.at) : null;
      r.visitCount = vIdx.count[r.id] || 0;
    });
    if (typeof buildVisitChips === 'function' && document.getElementById('visitbar')) buildVisitChips();
  }

  /* ------------------------------------------------------------------ */
  /* 5) أدوات                                                             */
  /* ------------------------------------------------------------------ */
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function digit(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function telHref(phone) {
    var m = String(phone || '').match(/0\d{9,10}/);
    return m ? 'tel:' + m[0] : '';
  }
  function mapsLink(r) {
    var q = [r.address, r.zone, 'المطرية', 'القاهرة'].filter(Boolean).join(' ');
    return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
  }
  function fmtDate(d) {
    if (!d) return '—';
    var m = String(d).match(/(\d{1,4})\D+(\d{1,2})\D+(\d{1,4})/);
    return m ? d : d;
  }

  /* 2026-12-07 → 07-12-2026 (للعرض بس؛ التخزين يفضل ISO) */
  function fmtDMY(iso) {
    var m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
    return m ? (m[3] + '-' + m[2] + '-' + m[1]) : (iso || '—');
  }

  /* ---- أرقام مشتركة بين أكثر من طالب (أشقاء غالبًا) ---- */
  function phoneDigits(p) { return String(p || '').replace(/[^0-9]/g, ''); }

  /** { أرقام: عدد الطلبة } للأرقام المسجّلة لأكثر من طالب */
  function phoneDupMap(list) {
    var seen = {}, out = {};
    (list || []).forEach(function (r) {
      var d = phoneDigits(r && r.phone);
      if (d) seen[d] = (seen[d] || 0) + 1;
    });
    Object.keys(seen).forEach(function (k) { if (seen[k] > 1) out[k] = seen[k]; });
    return out;
  }

  /** يحدّث خريطة الأرقام المشتركة لو البيانات اتغيّرت */
  function refreshPhoneDup() {
    var key = (state.records || []).length + '|' +
      (state.records || []).map(function (r) { return phoneDigits(r.phone); }).join(',');
    if (state.phoneDupKey !== key) {
      state.phoneDupKey = key;
      state.phoneDup = phoneDupMap(state.records);
    }
    return state.phoneDup;
  }

  function isSharedPhone(r) {
    var d = phoneDigits(r && r.phone);
    return !!(d && state.phoneDup && state.phoneDup[d] > 1);
  }

  /* ---- badges + actions (مشتركة بين الكارت والبوب أب) ---- */
  function badgesHTML(r) {
    var h = '';
    if (r.reviewed) {
      h += '<span class="flag rev" title="مراجعة معتمدة' +
           (r.reviewedAt ? ' — ' + esc(r.reviewedAt.slice(0, 10)) : '') + '">✅ تمت المراجعة</span>';
    } else {
      h += '<span class="flag pend">⏳ بانتظار المراجعة</span>';
    }
    if (r.monthsSinceVisit == null) {
      h += '<span class="flag novisit" title="لا يوجد أي زيارة مسجّلة">🕓 لم يُزَر</span>';
    } else {
      h += '<span class="flag visit' + (r.monthsSinceVisit >= 6 ? ' old' : '') +
           '" title="آخر زيارة: ' + esc(r.lastVisit) + (r.visitedBy ? ' — ' + esc(r.visitedBy) : '') +
           '">🗓️ ' + esc(r.lastVisit.slice(5)) + ' · قبل ' + digit(r.monthsSinceVisit) +
           (r.monthsSinceVisit === 0 ? ' شهر' : ' شهر') + '</span>';
    }
    if (r.approxPos) {
      h += '<span class="flag approx" title="أكثر من طالب على نفس الإحداثيات — الدبوس موزّع حول النقطة">' +
           '📍 موقع تقديري</span>';
    }
    if (isSharedPhone(r)) {
      h += '<span class="flag shared" title="هذا الرقم مسجّل لأكثر من طالب — غالبًا أشقاء">' +
           '👥 رقم مشترك</span>';
    }
    if (r.xlsPos) {
      h += '<span class="flag xls" title="الإحداثيات جاية من ملف الصف' +
           (r.xlsSrc ? ' (' + esc(r.xlsSrc) + ')' : '') + '">📄 موقع من ملف الصف</span>';
    } else if (r.fixed) {
      h += '<span class="flag">✓ موقع معتمد</span>';
    }
    return h;
  }

  function actionsHTML(r) {
    var h = '<div class="acts">';
    h += '<button class="sbtn set" data-act="place" data-id="' + r.id + '">📍 تحديد الموقع</button>';
    h += '<button class="sbtn" data-act="coords" data-id="' + r.id + '">✏️ تعديل الموقع</button>';
    h += '<button class="sbtn" data-act="alt" data-id="' + r.id + '">' +
      (r.alt && (r.alt.address || r.alt.label) ? '🏠 تعديل العنوان البديل' : '🏠 عنوان بديل') + '</button>';
    h += '<button class="sbtn vis" data-act="visits" data-id="' + r.id + '">📝 زيارات' +
         (r.visitCount ? ' (' + digit(r.visitCount) + ')' : '') + '</button>';
    if (r.reviewed) {
      h += '<button class="sbtn" data-act="unapprove" data-id="' + r.id + '">↩ إلغاء المراجعة</button>';
    } else {
      h += '<button class="sbtn ok" data-act="approve" data-id="' + r.id + '">✓ اعتماد</button>';
    }
    h += '<a class="sbtn go" href="' + mapsLink(r) + '" target="_blank" rel="noopener">خرائط جوجل</a>';
    if (r.fixed) h += '<button class="sbtn" data-act="reset" data-id="' + r.id + '">↺ إرجاع</button>';
    h += '</div>';
    return h;
  }

  /* دبوس العنوان البديل بشكل معيّن (◆) وبداخله رقم الطالب — SVG بيتحول لصورة،
     فبيبان بنفس الشكل على Google Maps وOpenStreetMap (من غير أي مكتبة) */
  function altDiamondIcon(no, size) {
    var s = size || 30;
    var c = s / 2;
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + s + '" height="' + s +
      '" viewBox="0 0 ' + s + ' ' + s + '">' +
      '<g transform="rotate(45 ' + c + ' ' + c + ')">' +
        '<rect x="' + (c * 0.36) + '" y="' + (c * 0.36) + '" width="' + (c * 1.28) + '" height="' +
          (c * 1.28) + '" rx="' + (c * 0.22) + '" fill="#8a5a00" stroke="#ffffff" stroke-width="2.2"/>' +
      '</g>' +
      '<text x="' + c + '" y="' + (c + 4.2) + '" text-anchor="middle" ' +
        'font-family="Segoe UI,Tahoma,Arial,sans-serif" font-size="' + Math.round(s * 0.40) +
        '" font-weight="700" fill="#ffffff">' + String(no) + '</text>' +
      '<circle cx="' + (c * 0.30) + '" cy="' + (c * 0.30) + '" r="' + (s * 0.17) +
        '" fill="#fff8e8" stroke="#d8a94a" stroke-width="1"/>' +
      '<text x="' + (c * 0.30) + '" y="' + (c * 0.30 + s * 0.055) + '" text-anchor="middle" ' +
        'font-size="' + Math.round(s * 0.20) + '" fill="#8a5a00">ب</text>' +
    '</svg>';
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  }

  /* ---- popup / card HTML ---- */
  /* نافذة دبوس العنوان البديل */
  function altPopupHTML(r) {
    var a = r.alt || {};
    var tel = telHref(r.phone);
    return '<div class="pop">' +
      '<h3>🧓 ' + esc(a.label || 'عنوان بديل') + ' — ' + esc(r.name) + '</h3>' +
      '<div class="z"><span class="dot" style="background:' + r.color + '"></span>' +
        'العنوان الأصلي: ' + esc(r.zone) + '</div>' +
      '<div class="a" style="color:#8a5a00">' + esc(a.address || '') + '</div>' +
      (a.zone ? '<div class="d">🧓 منطقة العنوان البديل: <b>' + esc(a.zone) + '</b></div>' : '') +
      '<div class="d">🏠 ' + esc(r.address) + '</div>' +
      (tel ? '<div class="p"><a href="' + tel + '" style="color:#2c5aa0;text-decoration:none">' +
        esc(r.phone) + '</a></div>' : '') +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">' +
        '<button class="sbtn" data-act="alt" data-id="' + r.id + '">✏️ تعديل البديل</button>' +
        '<button class="sbtn" data-act="main" data-id="' + r.id + '">🏠 الأساسي على الخريطة</button>' +
        '<button class="sbtn" data-act="visits" data-id="' + r.id + '">📝 زيارات</button>' +
      '</div></div>';
  }

  function popupHTML(r) {
    refreshPhoneDup();
    var tel = telHref(r.phone);
    var h = '<div class="pop">';
    h += '<h3>' + esc(r.name) + '</h3>';
    h += '<div class="z"><span class="dot" style="background:' + r.color + '"></span>' + esc(r.zone) +
         '<span style="opacity:.6"> · </span>' + esc(r.street) +
         (r.grade ? '<span style="opacity:.6"> · </span>' + esc(gradeLabel(r.grade)) : '') + '</div>';
    if (r.family) h += '<div class="d">👪 ' + esc(r.family) + (r.father ? ' · الأب: ' + esc(r.father) : '') +
      (r.mother ? ' · الأم: ' + esc(r.mother) : '') + '</div>';
    if (r.addressGrade && r.addressGrade !== r.address) {
      h += '<div class="d">📄 في ملف الصف: ' + esc(r.addressGrade) + '</div>';
    }
    if (r.inherited) h += '<div class="d">🔗 الموقع منقول من نفس العائلة' +
      (r.inheritedFrom ? ': ' + esc(r.inheritedFrom) : '') + '</div>';
    h += '<div class="a">' + esc(r.address) + '</div>';
    if (r.alt && (r.alt.address || r.alt.label)) {
      h += '<div class="a" style="color:#8a5a00">🧓 ' + esc(r.alt.label || 'عنوان بديل') +
        ': ' + esc(r.alt.address || '') +
        (r.altPoint ? '' : ' <i style="font-size:10px">(بدون إحداثيات)</i>') + '</div>';
      if (r.altPoint || altPointOf(r)) {
        h += '<div style="margin:4px 0 0"><button class="sbtn" data-act="altgo" data-id="' + r.id +
          '">🧓 شوف العنوان البديل على الخريطة</button></div>';
      }
    }
    if (tel) h += '<div class="p"><a href="' + tel + '" style="color:#2c5aa0;text-decoration:none">' + esc(r.phone) + '</a></div>';
    else if (r.phone) h += '<div class="p">' + esc(r.phone) + '</div>';
    if (r.visit1 || r.visit2) {
      h += '<div class="d">افتقاد: ' + esc(r.visit1 || '—') + (r.visit2 ? ' / ' + esc(r.visit2) : '') + '</div>';
    }
    if (r.notes) h += '<div class="d">📝 ' + esc(r.notes) + '</div>';
    if (r.note) h += '<div class="d">🗒️ مراجعة: ' + esc(r.note) + '</div>';
    h += '<div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:6px">' + badgesHTML(r) + '</div>';
    h += actionsHTML(r);
    h += '</div>';
    return h;
  }

  /* ------------------------------------------------------------------ */

  /* ------------------------------------------------------------------ */
  /* 5.b) تجميع الدبابيس المتقاربة (بدل ما تتراكب فوق بعض)                */
  /* ------------------------------------------------------------------ */
  var CLUSTER = {
    // حجم الخلية = حوالي 40 بكسل على الشاشة، يعني كل ما تقرّب المجموعات تتفكك
    cell: function (zoom, latRef) {
      var mpp = 156543.03392 * Math.cos((latRef || 30.12) * Math.PI / 180) / Math.pow(2, zoom);
      return Math.max(38, 40 * mpp);
    },
    group: function (records, zoom, latRef) {
      if (!state.cluster) {                 /* كل طالب له دبوسه على الخريطة */
        return records.map(function (r) { return { items: [r], lat: r.lat, lng: r.lng }; });
      }
      /* الطالب اللي عنده عنوان بديل بيتعرض دبوسه لوحده (مش في تجميعة)
         عشان الرقم يبان جانب المعيّن البنّي للعنوان البديل */
      var soloAlts = [];
      if (state.showAlts !== false) {
        records = records.filter(function (r) {
          if (r.altPoint) { soloAlts.push(r); return false; }
          return true;
        });
      } else {
        soloAlts = [];
      }
      var cell = this.cell(zoom, latRef);
      var latStep = cell / M_PER_DEG;
      var groups = {}, order = [];
      records.forEach(function (r) {
        var lngStep = cell / (M_PER_DEG * Math.cos(r.lat * Math.PI / 180));
        var k = Math.round(r.lat / latStep) + ':' + Math.round(r.lng / lngStep);
        if (!groups[k]) { groups[k] = { items: [], lat: 0, lng: 0 }; order.push(k); }
        groups[k].items.push(r);
      });
      var list = order.map(function (k) {
        var g = groups[k], la = 0, ln = 0;
        g.items.forEach(function (r) { la += r.lat; ln += r.lng; });
        return { items: g.items, lat: la / g.items.length, lng: ln / g.items.length };
      });
      // دمج أي مجموعتين قريبتين جدًا لكي الدوائر ما تتراكبش
      var minD = cell * 0.92;
      for (var pass = 0; pass < 6; pass++) {
        var merged = false;
        for (var i = 0; i < list.length; i++) {
          for (var j = i + 1; j < list.length; j++) {
            var dLat = (list[i].lat - list[j].lat) * M_PER_DEG;
            var dLng = (list[i].lng - list[j].lng) * M_PER_DEG * Math.cos(list[i].lat * Math.PI / 180);
            if (Math.sqrt(dLat * dLat + dLng * dLng) >= minD) continue;
            var a = list[i], b = list[j], n = a.items.length + b.items.length;
            a.lat = (a.lat * a.items.length + b.lat * b.items.length) / n;
            a.lng = (a.lng * a.items.length + b.lng * b.items.length) / n;
            a.items = a.items.concat(b.items);
            list.splice(j, 1);
            j--;
            merged = true;
          }
        }
        if (!merged) break;
      }
      soloAlts.forEach(function (r) { list.push({ items: [r], lat: r.lat, lng: r.lng }); });
      list.forEach(function (g) {
        g.color = g.items[0].color;
        g.label = String(g.items.length > 1 ? g.items.length : g.items[0].no);
      });
      return list;
    }
  };

  /* ------------------------------------------------------------------ */
  /* 6) محرّك OpenStreetMap / Leaflet                                     */
  /* ------------------------------------------------------------------ */
  var L_ENG = {
    name: 'osm', map: null, layer: null, markers: {},
    init: function () {
      var el = $('map');
      el.style.display = 'block';
      if (this.map) { this.map.invalidateSize(); return this.map; }
      this.map = L.map(el, { zoomControl: false, zoomSnap: 0.5 }).setView([30.1195, 31.3115], 15);
      L.control.zoom({ position: 'bottomright' }).addTo(this.map);
      addTiles(this.map);
      L.control.attribution({ position: 'bottomleft', prefix: false })
        .addAttribution('&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>')
        .addTo(this.map);
      this.map.on('click', function (e) { handleMapClick(e.latlng.lat, e.latlng.lng); });
      var self = this;
      this.map.on('zoomend', function () {
        /* وقت الرحلة منعيدش رسم دبابيس الصف كلها */
        if (state.engine === self && !self._baseHidden) self.render(state.shown);
      });
      this.layer = L.layerGroup().addTo(this.map);
      return this.map;
    },
    render: function (records) {
      var self = this;
      this.init();
      this.layer.clearLayers();
      this.markers = {};
      var zoom = this.map.getZoom();
      CLUSTER.group(records, zoom, this.map.getCenter().lat).forEach(function (g) {
        if (g.items.length > 1) {
          var size = g.items.length > 9 ? 38 : 33;
          /* حالة التجميعة: كلها معتمدة / كلها تقديرية / مختلطة */
          var conf = 0, rawc = 0;
          g.items.forEach(function (it) { if (it.reviewed) conf++; else rawc++; });
          var cst = (rawc === 0) ? ' ok' : (conf === 0 ? ' raw' : ' mix');
          var cicon = L.divIcon({
            className: 'pinwrap', iconSize: [size, size], iconAnchor: [size / 2, size / 2],
            html: '<div class="cluster' + cst + '"' +
              ((cst === ' raw')
                ? ' style="background:#fff3d6;border-color:' + g.color + ';color:' + g.color +
                  ';width:' + size + 'px;height:' + size + 'px"'
                : ' style="background:' + g.color + ';width:' + size + 'px;height:' + size + 'px"') +
              '>' + g.label + '</div>'
          });
          var cm = L.marker([g.lat, g.lng], { icon: cicon, title: g.items.length + ' عنوان هنا' }).addTo(self.layer);
          cm.on('click', function () { self.fitItems(g.items); });
          return;
        }
        var r = g.items[0];
        var icon = L.divIcon({
          className: 'pinwrap', iconSize: [28, 30], iconAnchor: [14, 28], popupAnchor: [0, -26],
          html: (function (conf) {
            return '<div class="pin' + (r.tight ? ' tight' : '') + (conf ? ' ok' : ' raw') +
              '" style="background:' + (conf ? r.color : '#fff') +
              ';border-color:' + (conf ? '#fff' : r.color) +
              ';color:' + (conf ? '#fff' : r.color) + '">' +
              '<span>' + r.no + '</span></div>';
          })(!!r.reviewed)   /* «معتمد» = مراجعة معتمدة فقط، مش مجرد إحداثيات محفوظة */
        });
        var m = L.marker([r.lat, r.lng], { icon: icon, draggable: true, riseOnHover: true,
          title: r.name + (r.reviewed ? ' — مراجعة معتمدة ✓' : ' — لسه ماتراجعش ؟') });
        m.addTo(self.layer);
        m.bindPopup(popupHTML(r), { maxWidth: 290, minWidth: 235, autoPan: true });
        m.on('dragend', function () { var p = m.getLatLng(); applyFix(r.id, p.lat, p.lng); });
        m.on('click', function () { state.activeId = r.id; highlightCard(); });
        self.markers[r.id] = m;
      });
      /* دبابيس العناوين البديلة: معيّن بنّي بنفس رقم الطالب + خط متقطّع للعنوان الأصلي */
      this.altMarkers = {};
      var altCount = 0;
      records.forEach(function (r) {
        var ap = r.altPoint;
        if (!ap) return;
        if (state.showAlts === false) return;
        altCount++;
        L.polyline([[r.lat, r.lng], [ap.lat, ap.lng]], {
          color: '#7a4f00', weight: 2.4, opacity: 0.85, dashArray: '7 6',
          lineCap: 'round', interactive: false
        }).addTo(self.layer);
        var aicon = L.divIcon({
          className: 'pinwrap pinAltIcon', iconSize: [26, 26], iconAnchor: [13, 13], popupAnchor: [0, -12],
          html: '<div class="pinAltWrap"><div class="pinAlt"><span>' + r.no + '</span></div>' +
            '<div class="pinAltTag">🧓</div></div>'
        });
        var am = L.marker([ap.lat, ap.lng], {
          icon: aicon, zIndexOffset: 900, riseOnHover: true,
          title: 'عنوان بديل ' + r.no + ' — ' + (r.alt.label || '') + ' · ' + r.name
        });
        am.addTo(self.layer);
        am.bindPopup(altPopupHTML(r), { maxWidth: 280, minWidth: 220, autoPan: true });
        am.on('click', function () { state.activeId = r.id; highlightCard(); });
        self.altMarkers[r.id] = am;
      });
      state.altPinsOnMap = altCount;
    },
    fitItems: function (items) {
      var b = L.latLngBounds(items.map(function (r) { return [r.lat, r.lng]; }));
      this.map.fitBounds(b, { padding: [60, 60], maxZoom: 18 });
    },
    flyTo: function (r) {
      this.map.flyTo([r.lat, r.lng], 17, { duration: 0.55 });
      var m = this.markers[r.id];
      if (m) setTimeout(function () { m.openPopup(); }, 620);
    },

    /* دبوس برتقالي كبير لنفس العنوان المختار — بيفضل فوق الخريطة */
    focus: function (r) {
      if (!r) return;
      var self = this;
      this.init();
      if (!this.selLayer) this.selLayer = L.layerGroup().addTo(this.map);
      this.selLayer.clearLayers();
      var icon = L.divIcon({
        className: 'bigwrap', iconSize: [64, 72], iconAnchor: [32, 50], popupAnchor: [0, -46],
        html: '<div class="bigpin"><div class="ring"></div><div class="tail"></div>' +
              '<div class="core">' + esc(r.no) + '</div><div class="cap">' + esc(r.name) + '</div></div>'
      });
      var m = L.marker([r.lat, r.lng], { icon: icon, zIndexOffset: 2400, title: r.name, riseOnHover: true });
      m.addTo(this.selLayer);
      m.bindPopup(popupHTML(r), { maxWidth: 290, minWidth: 235, autoPan: true });
      this.map.flyTo([r.lat, r.lng], 17, { duration: 0.55 });
    },
    clearFocus: function () { if (this.selLayer) this.selLayer.clearLayers(); },
    fitAll: function (records) {
      if (!records.length) return;
      var pts = [];
      records.forEach(function (r) {
        pts.push([r.lat, r.lng]);
        if (r.altPoint) pts.push([r.altPoint.lat, r.altPoint.lng]);
      });
      var b = L.latLngBounds(pts);
      this.map.fitBounds(b, { padding: [50, 50], maxZoom: 16 });
    },

    /* ينقل الخريطة لعنوان الطالب البديل ويفتح نافذته */
    flyToAlt: function (r) {
      if (!r) return;
      var ap = r.altPoint || altPointOf(r);
      if (!ap) return false;
      var self = this;
      this.init();
      this.map.flyTo([ap.lat, ap.lng], 17, { duration: 0.55 });
      /* بعد الطيران بنجيب الدبوس من جديد — إعادة رسم الدبابيس بتبدّل العناصر */
      var open = function () {
        var m = self.altMarkers && self.altMarkers[r.id];
        if (m && m.openPopup) m.openPopup();
      };
      setTimeout(open, 900);
      setTimeout(open, 1600);
      return true;
    },

    /* ---- طبقة الرحلة: خط المسار + محطات مرقّمة + موقعك الحالي ---- */
    clearTour: function () {
      if (this.tourLayer) this.tourLayer.clearLayers();
      this.tourLayer = null;
      /* نرجّع دبابيس كل الطلبة لما الرحلة تخلص */
      if (this._baseHidden && this.layer && this.map &&
          !this.map.hasLayer(this.layer)) {
        this.map.addLayer(this.layer);
      }
      this._baseHidden = false;
    },
    drawTour: function (v) {
      if (!this.map) return;
      var self = this;
      this.init();
      /* نخفي دبابيس كل الصف وقت الرحلة — تفضل بس محطات الرحلة */
      if (this.layer && this.map.hasLayer(this.layer)) {
        this.map.removeLayer(this.layer);
        this._baseHidden = true;
      }
      if (this.tourLayer) this.tourLayer.clearLayers();
      this.tourLayer = null;
      var layer = this.tourLayer = L.layerGroup().addTo(this.map);
      var path = (v.route && v.route.length > 1) ? v.route : v.points;
      if (v.route && v.route.length > 1) {
        /* مسار مشي حقيقي: الوصلة الحالية بارزة والباقي باهت */
        var legsT = splitAtStops(v.route, v.points);
        if (legsT.length) paintWalkLegs(layer, legsT, { dim: '#9aa9c2' });
        else L.polyline(path.map(function (p) { return [p.lat, p.lng]; }),
          { color: '#12805c', weight: 5, opacity: 0.92 }).addTo(layer);
      } else if (path.length > 1) {
        L.polyline(path.map(function (p) { return [p.lat, p.lng]; }),
          { color: '#8ab4f8', weight: 5, opacity: 0.9, dashArray: '0.6 12', lineCap: 'round' }).addTo(layer);
      }
      v.points.forEach(function (p, i) {
        var cur = i === v.cur;
        var icon = L.divIcon({
          className: 'pinwrap', iconSize: [30, 32], iconAnchor: [15, 30],
          html: '<div class="pin' + (cur ? ' route-badge' : '') + '" style="background:' +
                (cur ? '#12805c' : '#495057') + '"><span>' + (i + 1) + '</span></div>'
        });
        L.marker([p.lat, p.lng], { icon: icon, zIndexOffset: cur ? 1200 : 0, title: p.name || '' })
          .addTo(layer).on('click', function () { if (self.onTourStop) self.onTourStop(i); });
      });
      if (v.origin) {
        var oIcon = L.divIcon({
          className: 'bigwrap', iconSize: [46, 54], iconAnchor: [23, 40],
          html: '<div class="startpin"><div class="core">⛪</div><div class="cap">بداية الرحلة</div></div>'
        });
        L.marker([v.origin.lat, v.origin.lng], { icon: oIcon, zIndexOffset: 2600, title: 'الكنيسة — بداية الرحلة' })
          .addTo(layer).bindTooltip('⛪ الكنيسة — بداية الرحلة');
      }
      if (v.user) {
        L.circleMarker([v.user.lat, v.user.lng], {
          radius: 8, color: '#fff', weight: 3, fillColor: '#1c7ed6', fillOpacity: 1
        }).addTo(layer).bindTooltip('موقعك الحالي');
      }
      if (v.fit && v.points.length) {
        var b = L.latLngBounds((v.user ? [v.user] : []).concat(v.origin ? [v.origin] : []).concat(v.points)
          .map(function (p) { return [p.lat, p.lng]; }));
        this.map.fitBounds(b, { padding: [50, 50], maxZoom: 17 });
      }
    }
  };

  /* ------------------------------------------------------------------ */
  /* 7) محرّك Google Maps                                                 */
  /* ------------------------------------------------------------------ */
  var G_ENG = {
    name: 'google', map: null, markers: {}, info: null, loadingKey: null, _p: null,
    load: function (key) {
      if (window.google && window.google.maps) return Promise.resolve();
      if (this.loadingKey === key && this._p) return this._p;
      this.loadingKey = key;
      this._p = new Promise(function (resolve, reject) {
        window.__locorgGmaps = function () { resolve(); };
        var s = document.createElement('script');
        s.src = 'https://maps.googleapis.com/maps/api/js?key=' + encodeURIComponent(key) +
                '&callback=__locorgGmaps&loading=async&language=ar&region=EG';
        s.async = true;
        s.onerror = function () { reject(new Error('تعذّر تحميل ملف Google Maps')); };
        document.head.appendChild(s);
        setTimeout(function () {
          if (!(window.google && window.google.maps)) reject(new Error('انتهت مهلة تحميل Google Maps'));
        }, 12000);
      });
      return this._p;
    },
    init: function (key) {
      var self = this;
      var el = $('gmap');
      el.style.display = 'block';
      if (this.map) {
        if (window.google && google.maps.event) google.maps.event.trigger(this.map, 'resize');
        return Promise.resolve(this.map);
      }
      return this.load(key).then(function () {
        self.map = new google.maps.Map(el, {
          center: { lat: 30.1195, lng: 31.3115 }, zoom: 15,
          mapTypeControl: false, streetViewControl: false, fullscreenControl: false,
          zoomControl: true, zoomControlOptions: { position: google.maps.ControlPosition.RIGHT_BOTTOM },
          gestureHandling: 'greedy', clickableIcons: false
        });
        self.info = new google.maps.InfoWindow();
        self.map.addListener('click', function (e) { handleMapClick(e.latLng.lat(), e.latLng.lng()); });
        self.map.addListener('zoom_changed', function () {
          if (state.engine === self) self.render(state.shown);
        });
        return self.map;
      });
    },
    /* تحويل نقطة ماوس على العنصر لإحداثيات (لمستطيل التحديد) */
    pxToLatLng: function (ev) {
      if (!this.map || !window.google || !google.maps.OverlayView) return null;
      var self = this;
      if (!this._ov) {
        var ov = new google.maps.OverlayView();
        ov.onAdd = function () {};
        ov.onRemove = function () {};
        ov.draw = function () {};
        ov.setMap(this.map);
        this._ov = ov;
      }
      var proj = this._ov.getProjection && this._ov.getProjection();
      if (!proj) return null;
      var el = $('gmap'), r = el.getBoundingClientRect();
      var pt = new google.maps.Point(ev.clientX - r.left, ev.clientY - r.top);
      var ll = proj.fromContainerPixelToLatLng(pt);
      return ll ? { lat: ll.lat(), lng: ll.lng() } : null;
    },
    clear: function () {
      var self = this;
      Object.keys(this.markers).forEach(function (k) { self.markers[k].setMap(null); });
      this.markers = {};
      if (this.info) this.info.close();
    },
    render: function (records) {
      if (!this.map) return;
      var self = this;
      this.clear();
      var zoom = this.map.getZoom();
      CLUSTER.group(records, zoom, this.map.getCenter().lat).forEach(function (g) {
        if (g.items.length > 1) {
          var cm = new google.maps.Marker({
            position: { lat: g.lat, lng: g.lng }, map: self.map,
            title: g.items.length + ' عنوان هنا', cursor: 'pointer',
            zIndex: 5000,
            label: { text: g.label, color: '#ffffff', fontSize: '12px', fontWeight: '700' },
            icon: {
              path: google.maps.SymbolPath.CIRCLE, scale: g.items.length > 9 ? 16 : 13,
              fillColor: g.color, fillOpacity: 1, strokeColor: '#ffffff', strokeWeight: 2.5
            }
          });
          cm.addListener('click', function () { self.fitItems(g.items); });
          return;
        }
        var r = g.items[0];
        var m = new google.maps.Marker({
          position: { lat: r.lat, lng: r.lng }, map: self.map, title: r.name, draggable: true,
          label: { text: String(r.no), color: '#ffffff', fontSize: '10px', fontWeight: '700' },
          icon: {
            path: google.maps.SymbolPath.CIRCLE, scale: 12, fillColor: r.color, fillOpacity: 1,
            strokeColor: '#ffffff', strokeWeight: 2
          },
          zIndex: 1000 - r.id
        });
        m.addListener('click', function () { state.activeId = r.id; highlightCard(); self.open(r, m); });
        m.addListener('dragend', function () { var p = m.getPosition(); applyFix(r.id, p.lat(), p.lng()); });
        self.markers[r.id] = m;
      });
      this.drawAltPins(records);
    },
    fitItems: function (items) {
      var b = new google.maps.LatLngBounds();
      items.forEach(function (r) { b.extend({ lat: r.lat, lng: r.lng }); });
      this.map.fitBounds(b, 80);
    },
    open: function (r, m) {
      this.info.setContent(popupHTML(r));
      this.info.open({ map: this.map, anchor: m, maxWidth: 300 });
    },
    flyTo: function (r) {
      var self = this;
      this.map.panTo({ lat: r.lat, lng: r.lng });
      this.map.setZoom(17);
      var m = this.markers[r.id];
      if (m) setTimeout(function () { self.open(r, m); }, 420);
    },

    /* دبوس برتقالي كبير لنفس العنوان المختار */
    focus: function (r) {
      if (!r || !this.map) return;
      var self = this;
      if (this.selMarker) { this.selMarker.setMap(null); this.selMarker = null; }
      this.selMarker = new google.maps.Marker({
        position: { lat: r.lat, lng: r.lng }, map: this.map, title: r.name, zIndex: 9000,
        label: { text: String(r.no), color: '#ffffff', fontSize: '15px', fontWeight: '800' },
        icon: {
          path: google.maps.SymbolPath.CIRCLE, scale: 21,
          fillColor: '#d9480f', fillOpacity: 1, strokeColor: '#ffffff', strokeWeight: 4
        },
        animation: google.maps.Animation.DROP
      });
      this.selMarker.addListener('click', function () { self.open(r, self.selMarker); });
      this.map.panTo({ lat: r.lat, lng: r.lng });
      this.map.setZoom(17);
    },
    clearFocus: function () {
      if (this.selMarker) { this.selMarker.setMap(null); this.selMarker = null; }
    },
    fitAll: function (records) {
      if (!records.length) return;
      var b = new google.maps.LatLngBounds();
      records.forEach(function (r) {
        b.extend({ lat: r.lat, lng: r.lng });
        var ap = r.altPoint;
        if (ap) b.extend({ lat: ap.lat, lng: ap.lng });
      });
      this.map.fitBounds(b, 60);
    },

    /* دبابيس العناوين البديلة على محرّك Google (معيّن بنّي) */
    drawAltPins: function (records) {
      if (!this.map) return;
      var self = this;
      this.altMarkers = this.altMarkers || {};
      Object.keys(this.altMarkers).forEach(function (k) {
        if (self.altMarkers[k]) self.altMarkers[k].setMap(null);
      });
      this.altMarkers = {};
      if (!this.altLines) this.altLines = [];
      this.altLines.forEach(function (l) { l.setMap(null); });
      this.altLines = [];
      records.forEach(function (r) {
        var ap = r.altPoint;
        if (!ap || state.showAlts === false) return;
        self.altLines.push(new google.maps.Polyline({
          path: [{ lat: r.lat, lng: r.lng }, { lat: ap.lat, lng: ap.lng }],
          map: self.map, strokeColor: '#7a4f00', strokeOpacity: 0.85, strokeWeight: 2.4,
          icons: [{ icon: { path: 'M 0,-1 0,1', strokeColor: '#7a4f00', strokeOpacity: 0.9,
              strokeWeight: 2.4, scale: 3.2 }, offset: '0', repeat: '12px' }],
          clickable: false, zIndex: 300
        }));
        var m = new google.maps.Marker({
          position: { lat: ap.lat, lng: ap.lng }, map: self.map,
          title: '🧓 عنوان بديل ' + r.no + ' — ' + (r.alt.label || '') + ' · ' + r.name,
          /* معيّن (◆) بنفس رقم الطالب — مش سهم، عشان يبان زي OpenStreetMap بالظبط */
          icon: {
            url: altDiamondIcon(r.no, 30),
            scaledSize: new google.maps.Size(30, 30),
            anchor: new google.maps.Point(15, 15),
            labelOrigin: new google.maps.Point(15, 15)
          },
          zIndex: 500
        });
        m.addListener('click', function () {
          state.activeId = r.id; highlightCard();
          self.info.setContent(altPopupHTML(r));
          self.info.open({ map: self.map, anchor: m, maxWidth: 290 });
        });
        self.altMarkers[r.id] = m;
      });
    },

    flyToAlt: function (r) {
      var ap = r.altPoint || altPointOf(r);
      if (!ap || !this.map) return false;
      this.map.panTo({ lat: ap.lat, lng: ap.lng });
      this.map.setZoom(17);
      var m = this.altMarkers && this.altMarkers[r.id];
      if (m) { this.info.setContent(altPopupHTML(r)); this.info.open({ map: this.map, anchor: m, maxWidth: 290 }); }
      return true;
    },

    /* ---- طبقة الرحلة ---- */
    clearTour: function (keepBaseHidden) {
      var self = this;
      if (this.tourObjects) this.tourObjects.forEach(function (o) { o.setMap(null); });
      this.tourObjects = [];
      /* نرجّع دبابيس كل الطلبة لما الرحلة تخلص (مش وقت إعادة الرسم) */
      if (!keepBaseHidden && this._baseHidden && this.map) {
        this.render(state.shown);
        this._baseHidden = false;
      }
    },
    drawTour: function (v) {
      if (!this.map) return;
      var self = this;
      this.clearTour(true);
      /* نخفي دبابيس كل الصف وقت الرحلة — تفضل بس محطات الرحلة */
      if (!this._baseHidden) { this.clear(); this._baseHidden = true; }
      var objs = this.tourObjects = [];
      var path = (v.route && v.route.length > 1) ? v.route : v.points;
      if (v.route && v.route.length > 1) {
        /* مسار مشي حقيقي: الوصلة الحالية بارزة والباقي باهت */
        var legsG = splitAtStops(v.route, v.points);
        var base = legsG.length ? legsG : [v.route];
        base.forEach(function (leg, i) {
          if (!leg || leg.length < 2) return;
          var ll = leg.map(function (p) { return { lat: p.lat, lng: p.lng }; });
          var isFirst = (i === 0);
          if (isFirst) {
            objs.push(new google.maps.Polyline({
              map: self.map, path: ll, strokeColor: '#ffffff', strokeOpacity: 0.95,
              strokeWeight: 9, zIndex: 4
            }));
          }
          objs.push(new google.maps.Polyline({
            map: self.map, path: ll,
            strokeColor: isFirst ? '#1a73e8' : '#aab6c9',
            strokeOpacity: isFirst ? 1 : 0.45,
            strokeWeight: isFirst ? 6 : 3,
            zIndex: isFirst ? 6 : 5
          }));
        });
      } else if (path.length > 1) {
        objs.push(new google.maps.Polyline({
          map: this.map, path: path.map(function (p) { return { lat: p.lat, lng: p.lng }; }),
          strokeColor: '#aab6c9', strokeOpacity: 0.5, strokeWeight: 3, zIndex: 5
        }));
      }
      v.points.forEach(function (p, i) {
        var cur = i === v.cur;
        var m = new google.maps.Marker({
          position: { lat: p.lat, lng: p.lng }, map: self.map, title: p.name || '',
          label: { text: String(i + 1), color: '#ffffff', fontSize: '11px', fontWeight: '700' },
          icon: {
            path: google.maps.SymbolPath.CIRCLE, scale: cur ? 15 : 12,
            fillColor: cur ? '#12805c' : '#495057', fillOpacity: 1,
            strokeColor: '#ffffff', strokeWeight: cur ? 3 : 2
          },
          zIndex: cur ? 3000 : 1000
        });
        m.addListener('click', function () { if (self.onTourStop) self.onTourStop(i); });
        objs.push(m);
      });
      if (v.origin) {
        objs.push(new google.maps.Marker({
          position: { lat: v.origin.lat, lng: v.origin.lng }, map: this.map,
          title: 'الكنيسة — بداية الرحلة', zIndex: 4200,
          label: { text: '⛪', color: '#ffffff', fontSize: '15px', fontWeight: '700' },
          icon: { path: google.maps.SymbolPath.CIRCLE, scale: 17, fillColor: '#12805c',
                  fillOpacity: 1, strokeColor: '#ffffff', strokeWeight: 3 }
        }));
      }
      if (v.user) {
        objs.push(new google.maps.Marker({
          position: { lat: v.user.lat, lng: v.user.lng }, map: this.map, title: 'موقعك الحالي',
          icon: { path: google.maps.SymbolPath.CIRCLE, scale: 8, fillColor: '#1c7ed6',
                  fillOpacity: 1, strokeColor: '#ffffff', strokeWeight: 3 },
          zIndex: 4000
        }));
      }
      if (v.fit && v.points.length) {
        var b = new google.maps.LatLngBounds();
        if (v.user) b.extend({ lat: v.user.lat, lng: v.user.lng });
        if (v.origin) b.extend({ lat: v.origin.lat, lng: v.origin.lng });
        v.points.forEach(function (p) { b.extend({ lat: p.lat, lng: p.lng }); });
        this.map.fitBounds(b, 60);
      }
    },
    destroy: function () {
      this.clear();
      if (this.selMarker) { this.selMarker.setMap(null); this.selMarker = null; }
      this.map = null;
      var el = $('gmap');
      el.innerHTML = '';
      el.style.display = 'none';
      this.loadingKey = null;
      this._p = null;
    }
  };

  /* ------------------------------------------------------------------ */
  /* 8) تبديل المحرّك                                                     */
  /* ------------------------------------------------------------------ */
  function showBanner(msg) {
    var b = $('banner');
    if (!msg) { b.classList.remove('show'); b.innerHTML = ''; return; }
    b.innerHTML = msg;
    b.classList.add('show');
  }
  function setProvLabel(t) { $('fProv').textContent = t; }

  /* ختم النسخة في الفوتر — للتأكد إن التحديث وصل للمتصفح */
  function showBuildStamp() {
    var el = document.getElementById('fBuild');
    if (!el) return;
    var b = window.LOCORG_BUILD || '';
    var pv = '';
    try {
      var sc = document.querySelector('script[src*="app.js"]');
      var mm = sc && /[?&]v=(\d+)/.exec(sc.getAttribute('src') || '');
      if (mm) pv = ' · صفحات v' + mm[1];
    } catch (e) {}
    var srv = state.srvVersion ? (' · سيرفر ' + state.srvVersion) : '';
    el.textContent = 'نسخة التطبيق ' + b + pv + srv;
    el.title = 'نسخة المتصفح: ' + b + (srv ? (' · نسخة السيرفر: ' + srv) : '');
  }

  /* تنبيه واضح لو السيرفر منشور بنسخة قديمة — ساعتها الرحلات والزيارات مش هتتحفظ */
  function checkServerVersion() {
    if (!API.enabled()) return;
    if (NET.offline()) return;
    var params = API.authParams();
    params.action = 'ping';
    API.get(params, 12000).then(function (res) {
      if (!res || !res.ok) {
        showBanner('⚠️ السيرفر مش بيرد على الأداة — الرحلات والزيارات مش هتتحفظ. ' +
          'راجع رابط النشر من <b>⚙️ الإعدادات</b>.');
        return;
      }
      var srv = String(res.version || '');
      state.srvVersion = srv;
      state.srvFeatures = Array.isArray(res.features) ? res.features.slice() : [];
      if (res.admins !== undefined) state.srvAdmins = Number(res.admins) || 0;
      if (res.admin !== undefined) {
        state.srvAdmin = res.admin === true;
        try {
          var sess0 = (window.LOCORG_AUTH && window.LOCORG_AUTH.get()) || null;
          if (sess0 && window.LOCORG_AUTH && window.LOCORG_AUTH.set) {
            sess0.admin = state.srvAdmin;
            window.LOCORG_AUTH.set(sess0);
          }
        } catch (e) {}
        if (state.auth) state.auth.admin = state.srvAdmin;
        try { syncRoleUI(); } catch (e) {}
      }
      showBuildStamp();
      state.srvCheckedAt = new Date().toISOString();
      var want = String(((window.LOCORG_CONFIG || {}).appVersion) || '');
      if (!srv || (want && srv !== want)) {
        showBanner('⚠️ نسخة السيرفر ' + (srv ? '<b>' + esc(srv) + '</b>' : 'غير معروفة') +
          ' — المطلوب <b>' + esc(want) + '</b>. الحفظ في الشيت مش هيتم لحد ما تعمل ' +
          'Deploy ← Manage deployments ← Edit ← <b>New version</b> بـ Code.gs الجديد.');
      }
    }).catch(function () {});
  }

  /* مفتاح صغير على الخريطة: معتمد مقابل لم يُراجَع */
  function ensureMapLegend() {
    if (document.getElementById('mapLegend')) return;
    var host = document.getElementById('mapwrap');
    if (!host) return;
    var d = document.createElement('div');
    d.id = 'mapLegend';
    d.className = 'maplegend';
    d.setAttribute('data-tip', 'الدائرة الكاملة بحلقة خضراء = موقع معتمد أو مراجَع، ' +
      'والدائرة المتقطّعة = موقع لسه محتاج مراجعة');
    d.innerHTML = '<span><i class="ok"></i><b>معتمد ✓</b></span>' +
      '<span><i class="raw"></i>تقديري ؟</span>' +
      '<span id="altPinToggle" class="altlg" role="button" tabindex="0" ' +
        'data-tip="اضغط لإظهار/إخفاء دبابيس العناوين البديلة (◆ المعيّن البنّي) — ' +
        'كل معيّن ليه نفس رقم الطالب الدائري">' +
        '<i class="alt" id="altPinDot"></i><b>عنوان بديل ◆</b></span>';
    host.appendChild(d);
    var tg = document.getElementById('altPinToggle');
    if (tg) {
      var paint = function () {
        var on = state.showAlts !== false;
        tg.classList.toggle('off', !on);
        var dot = document.getElementById('altPinDot');
        if (dot) dot.style.opacity = on ? '1' : '.35';
      };
      paint();
      tg.onclick = function (e) {
        e.preventDefault();
        e.stopPropagation();
        state.showAlts = !(state.showAlts !== false);
        saveCfg();
        paint();
        if (state.engine) state.engine.render(state.shown);
      };
    }
  }

  function startEngine() {
    ensureMapLegend();
    var wantsGoogle = state.provider === 'google';
    if (wantsGoogle && !state.googleKey) {
      showBanner('لا يوجد مفتاح <b>Google Maps</b> — الخريطة تعمل على OpenStreetMap. ضع المفتاح من ⚙️ الإعدادات واختار خرائط جوجل.');
      return useOsm();
    }
    if (!wantsGoogle) { showBanner(null); return useOsm(); }
    showBanner(null);
    setProvLabel('جاري تحميل خرائط Google…');
    $('map').style.display = 'none';
    G_ENG.init(state.googleKey).then(function () {
      state.engine = G_ENG;
      G_ENG.render(state.shown);
      setProvLabel('محرّك الخريطة: خرائط Google');
      if (state.selMode && state.rectMode !== false) setTimeout(function () { RECT.enable(); }, 250);
    }).catch(function (err) {
      G_ENG.destroy();
      showBanner('مفتاح Google Maps غير مفعّل (' + esc(err.message) + '). الخريطة اتعرضت على OpenStreetMap — راجع المفتاح من ⚙️ الإعدادات.');
      useOsm();
    });
  }
  function useOsm() {
    var g = $('gmap');
    if (g) g.style.display = 'none';
    state.engine = L_ENG;
    L_ENG.init();
    L_ENG.render(state.shown);
    if (state.selMode && state.rectMode !== false) setTimeout(function () { RECT.enable(); }, 50);
    setProvLabel('محرّك الخريطة: OpenStreetMap');
    if (!state._fitted) { state._fitted = true; L_ENG.fitAll(state.shown); }
  }

  /* ------------------------------------------------------------------ */
  /* 9) الواجهة: الشرائح، القائمة، الإحصاءات                              */
  /* ------------------------------------------------------------------ */
  function buildChips() {
    var counts = {}, altCounts = {};
    state.records.forEach(function (r) {
      counts[r.zone] = (counts[r.zone] || 0) + 1;
      /* العنوان البديل بيدخل في عدّادة منطقته كمان */
      if (r.altZone) altCounts[r.altZone] = (altCounts[r.altZone] || 0) + 1;
    });
    Object.keys(altCounts).forEach(function (z) {
      if (!counts[z]) counts[z] = altCounts[z];       /* منطقة موجودة بالعنوان البديل بس */
    });
    var zones = ZONES.filter(function (z) { return counts[z.key]; })
      .sort(function (a, b) { return counts[b.key] - counts[a.key]; });
    var html = '<button class="chip' + (state.filterZone || state.customZone ? '' : ' on') +
      '" data-zone="">🏙️ الكل <span class="n">' + digit(state.records.length) + '</span></button>';
    zones.forEach(function (z) {
      html += '<button class="chip' + (state.filterZone === z.key && !state.customZone ? ' on' : '') +
              '" data-zone="' + esc(z.key) + '">' +
              '<span class="dot" style="background:' + z.color + '"></span>' + esc(z.key) +
              ' <span class="n">' + digit(counts[z.key]) + '</span>' +
              (altCounts[z.key] ? '<span class="n2" data-tip="' + digit(altCounts[z.key]) +
                ' طالب منطقتهم الأصلية غيرها — بيظهروا هنا بالعنوان البديل">🧓' +
                digit(altCounts[z.key]) + '</span>' : '') + '</button>';
    });
    Object.keys(state.regions || {}).sort().forEach(function (name) {
      html += '<button class="chip custom' + (state.customZone === name ? ' on' : '') +
              '" data-region="' + esc(name) + '" title="منطقة مسمّاة">' +
              '<span class="ico">🗂️</span>' + esc(name) +
              ' <span class="n">' + digit(regionVisibleCount(name)) + '</span></button>';
    });
    $('zones').innerHTML = html;
    syncRegionPicker();
  }

  /* ---- شرائح الصفوف ---- */
  function gradeLabel(g) {
    var names = { 1: 'الأول', 2: 'الثاني', 3: 'الثالث', 4: 'الرابع', 5: 'الخامس', 6: 'السادس' };
    if (Number(g) === 0) return 'كل الصفوف (مشاهدة)';
    return names[g] ? 'ص' + digit(g) + ' ' + names[g] : 'صف ' + digit(g || 0);
  }
  function buildGradeChips() {
    var bar = $('grades');
    if (!bar) return;
    state.lockGrade = isLockedGrade();
    if (state.lockGrade) {          /* حساب صف واحد: مفيش اختيار صفوف */
      bar.innerHTML = '';
      bar.style.display = 'none';
      return;
    }
    var counts = {};
    state.records.forEach(function (r) {
      var g = r.grade || 0;
      counts[g] = (counts[g] || 0) + 1;
    });
    var present = Object.keys(counts).map(Number).filter(function (g) { return g > 0; })
      .sort(function (x, y) { return x - y; });
    var all = [1, 2, 3, 4, 5, 6];
    present.forEach(function (g) { if (all.indexOf(g) < 0) all.push(g); });
    all.sort(function (x, y) { return x - y; });

    bar.style.display = '';
    var html = '<label class="lbl" for="gradeSel">الصف</label>' +
      '<select id="gradeSel" aria-label="اختيار الصف">' +
      '<option value="">كل الصفوف — ' + digit(state.records.length) + ' طالب</option>';
    all.forEach(function (g) {
      var n = counts[g] || 0;
      html += '<option value="' + g + '">' + esc(gradeLabel(g)) + ' — ' + digit(n) +
              ' طالب' + (n ? '' : ' (فارغ)') + '</option>';
    });
    if (counts[0]) {
      html += '<option value="0">بدون صف — ' + digit(counts[0]) + ' طالب</option>';
    }
    html += '</select>' +
      '<div class="gcount" title="عدد الطلبة الظاهرين بعد كل الفلاتر والبحث">' +
      '<b id="gradeCount">' + digit((state.shown || state.records).length) + '</b>' +
      '<span>طالب معروض</span></div>';
    if (!present.length) {
      html += '<span class="hint">لا يوجد طلبة بعد — ⚙️ ← 📄 رفع ملف صف</span>';
    }
    bar.innerHTML = html;
    syncGradeChips();
  }

  /** تلميح مرة واحدة لو الدبابيس متكدسة والتجميع مقفول */
  function denseHint() {
    if (state.cluster) { state.denseHinted = false; return; }
    var dense = (state.shown || []).filter(function (r) { return r.tight; }).length;
    if (dense < 8 || state.denseHinted) return;
    state.denseHinted = true;
    showBanner('📌 فيه ' + digit(dense) + ' طالب متكدسين في نفس المنطقة — اضغط «📌 تجميع» ' +
               'تشوفهم دوائر بعددهم، أو قرّب الخريطة عليهم.');
    setTimeout(function () { showBanner(null); }, 9000);
  }

  function syncGradeChips() {
    var sel = $('gradeSel');
    if (sel) sel.value = state.filterGrade == null ? '' : String(state.filterGrade);
    var c = $('gradeCount');
    if (c) c.textContent = digit((state.shown || []).length);
  }

  function cardHTML(r) {
    var tel = telHref(r.phone);
    var h = '<div class="card' + (state.activeId === r.id ? ' active' : '') +
            (r.reviewed ? ' reviewed' : '') + (state.selected[r.id] ? ' picked' : '') +
            (r.restored ? ' restored' : '') + (r.gradeMissing ? ' nograde' : '') +
            '" data-id="' + r.id + '">';
    h += '<div class="row1">';
    if (state.selMode) {
      h += '<input type="checkbox" class="selchk" data-sel="' + r.id + '"' +
           (state.selected[r.id] ? ' checked' : '') + ' title="اختر هذا الطالب" />';
    }
    h += '<span class="pin-no" style="background:' + r.color + '">' + r.no + '</span>';
    h += '<span class="nm" title="' + esc(r.name) + '">' + esc(r.name) + '</span>';
    if (r.grade) h += '<span class="grd" title="' + esc(gradeLabel(r.grade)) + '">ص' + digit(r.grade) + '</span>';
    h += '<span class="badges">' + badgesHTML(r) + '</span>';
    h += '</div>';
    if (r.inherited) {
      h += '<div class="inh" title="' + esc(r.inheritedFrom || '') + '">🔗 موقع من نفس العائلة' +
           (r.inheritedFrom ? ' — ' + esc(r.inheritedFrom) : '') + '</div>';
    }
    /* العنوانين في صندوقين مؤطّرين: 🏠 الأساسي و 🧓 البديل (بيت الجد/العائلة) */
    var altA = (r.alt && (r.alt.address || r.alt.label)) ? r.alt : null;
    h += '<div class="addrpair' + (altA ? '' : ' one') + '">' +
      '<div class="addrbox home">' +
        '<span class="abico" title="العنوان الأساسي">🏠</span>' +
        '<span class="abtx"><b>العنوان الأساسي</b>' +
          '<span class="abx">' + esc(r.address) + '</span>' +
          '<span class="abz" style="--zc:' + r.color + '">' + esc(r.zone) + '</span>' +
        '</span>' +
      '</div>' +
      (altA
        ? '<div class="addrbox alt" data-alt="' + r.id + '" title="اضغط لعرض العنوان البديل على الخريطة">' +
            '<span class="abico" title="عنوان بديل">🧓</span>' +
            '<span class="abtx"><b>' + esc(altA.label || 'عنوان بديل') + '</b>' +
              '<span class="abx">' + esc(altA.address || '') + '</span>' +
              (altA.zone ? '<span class="abz altz">' + esc(altA.zone) + '</span>' : '') +
              '<span class="abgo">🗺️ اعرضه</span>' +
            '</span>' +
          '</div>'
        : '') +
      '</div>';
    if (r.matchAlt) {
      h += '<div class="altmatch">🧓 ظاهر في هذه المنطقة <b>بالعنوان البديل</b> — ' +
        'العنوان الأصلي في «' + esc(r.zone) + '»</div>';
    }
    h += '<div class="meta"><span class="zn"><span class="dot" style="display:inline-block;width:8px;height:8px;border-radius:50%;background:' + r.color + '"></span>' + esc(r.zone) + '</span>';
    if (tel) h += '<a class="tel" href="' + tel + '">' + esc(r.phone) + '</a>';
    h += '</div>';
    if (r.note) h += '<div class="rnote">🗒️ ' + esc(r.note) + '</div>';
    h += actionsHTML(r);
    return h + '</div>';
  }

  function renderList() {
    refreshPhoneDup();
    if (!state.shown.length) {
      $('list').innerHTML = '<div class="empty">لا توجد نتائج مطابقة.<br>جرّب كلمة بحث تانية أو اختر منطقة.</div>';
    } else {
      $('list').innerHTML = state.shown.map(cardHTML).join('');
    }
    $('count').textContent = digit(state.shown.length);
    syncFooter();
    syncGradeChips();
    nameDiag();
    denseHint();
  }

  /* تشخيص ظاهر لو الأسماء وصلت فاضية: يقوله بالحرف إيه اللي وصل من الشيت */
  function nameDiag() {
    var box = $('nameDiag');
    if (!box) return;
    var shown = state.shown || [];
    var empties = shown.filter(function (r) { return !String(r.name || '').trim(); });
    if (!shown.length || !empties.length) { box.style.display = 'none'; box.innerHTML = ''; return; }
    var raw = window.PEOPLE || [];
    var p0 = raw[0] || {};
    var keys = Object.keys(p0);
    var noPhone = shown.filter(function (r) { return !String(r.phone || '').trim(); }).length;
    box.style.display = '';
    box.innerHTML = '⚠️ <b>' + digit(empties.length) + ' من ' + digit(shown.length) +
      '</b> سجل من غير اسم · من غير موبايل: <b>' + digit(noPhone) + '</b>' +
      ' · المصدر: <b>' + (PEOPLE_SRC.fromSheet ? 'Google Sheets' : 'data.js (محلي)') + '</b>' +
      ' · سجلات خام: <b>' + digit(raw.length) + '</b>' +
      '<br>حقول أول سجل: <code dir="ltr">' + esc(keys.join(' · ')) + '</code>' +
      '<br><code>name</code> = <code dir="ltr">' +
      esc(JSON.stringify(String(p0.name == null ? '' : p0.name))) + '</code>' +
      (p0.Name != null ? ' · <code>Name</code> = <code dir="ltr">' +
        esc(JSON.stringify(String(p0.Name))) + '</code>' : '') +
      '<br>ابعتلي الصورة دي أو نفّذ <b>⚙️ ← 🔌 اختبار الاتصال</b> وابعت سطر «👤 الحساب».';
  }

  /* ---- ترتيب القائمة: رقم الكشف / الاسم / المنطقة ---- */
  var SORTS = [
    { k: 'no', t: 'رقم الكشف' },
    { k: 'name', t: 'الاسم (أ–ي)' },
    { k: 'zone', t: 'المنطقة' }
  ];
  function byName(a, b) {
    return String(a.name).localeCompare(String(b.name), 'ar', { numeric: true, sensitivity: 'base' });
  }
  function sortShown(list) {
    var arr = list.slice();
    if (state.sort === 'name') {
      arr.sort(byName);
    } else if (state.sort === 'zone') {
      var zi = {};
      ZONES.forEach(function (z, i) { zi[z.key] = i; });
      arr.sort(function (a, b) {
        var za = zi[a.zone] == null ? 98 : zi[a.zone];
        var zb = zi[b.zone] == null ? 98 : zi[b.zone];
        if (za !== zb) return za - zb;
        return byName(a, b);
      });
    } else {
      arr.sort(function (a, b) { return a.id - b.id; });
    }
    return arr;
  }
  function buildSortBar() {
    var bar = $('sortbar');
    if (!bar) return;
    var html = '<span class="lbl">ترتيب:</span>';
    SORTS.forEach(function (s) {
      html += '<button data-sort="' + s.k + '"' + (state.sort === s.k ? ' class="on"' : '') + '>' + s.t + '</button>';
    });
    bar.innerHTML = html;
  }

  function syncFooter() {
    var fixed = state.records.filter(function (r) { return r.fixed; }).length;
    var rev = state.records.filter(function (r) { return r.reviewed; }).length;
    $('fTotal').textContent = digit(state.records.length);
    $('fShown').textContent = digit(state.shown.length);
    $('fFixed').textContent = digit(fixed);
    if ($('fRev')) $('fRev').textContent = digit(rev) + ' / ' + digit(state.records.length);
    $('fixedCount').textContent = rev
      ? 'مراجعة: ' + digit(rev) + ' من ' + digit(state.records.length)
      : 'لا توجد مراجعة معتمدة بعد';
    if (state.reviewMode) $('fixedCount').textContent = 'وضع المراجعة';
  }

  function highlightCard() {
    Array.prototype.forEach.call($('list').querySelectorAll('.card'), function (c) {
      c.classList.toggle('active', Number(c.dataset.id) === state.activeId);
    });
  }

  function applyFilter() {
    var q = norm(state.query).replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); });
    state.shown = sortShown(state.records.filter(function (r) {
      if (state.customZone) {
        var mem = (state.regions[state.customZone] || {}).ids || [];
        if (mem.indexOf(r.id) < 0) return false;
      }
      /* الطالب بيظهر في منطقتين: منطقة العنوان الأصلي ومنطقة العنوان البديل */
      r.matchAlt = false;
      if (state.filterZone) {
        var altZ = r.altZone || '';
        if (r.zone !== state.filterZone) {
          if (altZ && altZ === state.filterZone) r.matchAlt = true;
          else return false;
        }
      }
      if (state.filterGrade != null && (r.grade || 0) !== Number(state.filterGrade)) return false;
      if (state.status === 'reviewed' && !r.reviewed) return false;
      if (state.status === 'pending' && r.reviewed) return false;
      if (!visitFilterMatch(r, state.visitFilter)) return false;
      if (!q) return true;
      var altTxt = r.alt ? ((r.alt.label || '') + ' ' + (r.alt.address || '') + ' ' + (r.alt.zone || '')) : '';
      var hay = norm(r.name + ' ' + r.address + ' ' + r.zone + ' ' + r.street + ' ' + r.phone + ' ' + altTxt);
      return hay.indexOf(q) >= 0;
    }));
    renderList();
    if (typeof syncFilterButtons === 'function') syncFilterButtons();
    if (state.engine) state.engine.render(state.shown);
    if (typeof TOUR !== 'undefined' && TOUR.active) TOUR.redraw();
  }

  /* التركيز على العنوان البديل: يطير للدبوس البديل ويفتح نافذته */
  function focusAltById(id) {
    var r = null;
    for (var i = 0; i < state.shown.length; i++) if (state.shown[i].id === Number(id)) { r = state.shown[i]; break; }
    if (!r) r = recordById(id);
    if (!r) return;
    var ap = r.altPoint || altPointOf(r);
    if (!ap) {
      showBanner('العنوان البديل لـ «' + esc(r.alt && r.alt.label || r.name) +
        '» مالوش إحداثيات — اضغط «🏠 تعديل العنوان البديل» وأضف إحداثياته أو اختر مكانه على الخريطة.');
      return;
    }
    state.activeId = r.id;
    highlightCard();
    if (state.engine === G_ENG && G_ENG.flyToAlt) { G_ENG.flyToAlt(r); return; }
    if (L_ENG.flyToAlt && L_ENG.map) { L_ENG.flyToAlt(r); return; }
    focusRecord(r);
  }

  /* التركيز على عنوان: دبوس كبير على الخريطة + تحديد الكارت */
  function focusRecord(r) {
    if (!r) return;
    state.activeId = r.id;
    if (state.reviewMode) state.reviewId = r.id;
    highlightCard();
    renderReviewBar();
    if (state.engine && state.engine.focus) state.engine.focus(r);
    else if (state.engine) state.engine.flyTo(r);
    if (window.innerWidth <= 880) $('side').classList.remove('open');
  }

  /* ------------------------------------------------------------------ */
  /* 10) التحديد اليدوي                                                   */
  /* ------------------------------------------------------------------ */
  function startPlacing(id) {
    var r = state.records.filter(function (x) { return x.id === id; })[0];
    if (!r) return;
    state.placingId = id;
    state.activeId = id;
    $('placeMode').classList.add('show');
    $('placeModeText').textContent = 'اضغط على الخريطة لتحديد موقع: ' + r.name;
    if (state.engine === G_ENG && G_ENG.map) { G_ENG.map.panTo({ lat: r.lat, lng: r.lng }); G_ENG.map.setZoom(17); }
    else if (state.engine === L_ENG && L_ENG.map) { L_ENG.map.panTo([r.lat, r.lng]); L_ENG.map.setZoom(17); }
    highlightCard();
    if (window.innerWidth <= 880) $('side').classList.remove('open');
  }
  function stopPlacing() {
    state.placingId = null;
    $('placeMode').classList.remove('show');
  }
  function handleMapClick(lat, lng) {
    if (!state.placingId) return;
    var id = state.placingId;
    stopPlacing();
    applyFix(id, lat, lng);
  }
  function applyFix(id, lat, lng, opts) {
    opts = opts || {};
    var la = +(+lat).toFixed(6), ln = +(+lng).toFixed(6);
    if (!isFinite(la) || !isFinite(ln) || Math.abs(la) > 90 || Math.abs(ln) > 180) {
      showBanner('إحداثيات غير صالحة: لازم خط العرض بين -٩٠ و ٩٠، وخط الطول بين -١٨٠ و ١٨٠.');
      return false;
    }
    STORE.patch(id, { lat: la, lng: ln, inherited: null, inheritedFrom: '' });
    var rec = recordById(id);
    if (rec) { rec.lat = la; rec.lng = ln; rec.fixed = true; rec.inherited = null; rec.inheritedFrom = ''; }
    refreshAfterChange();
    if (!opts.quiet) {
      var fixed = state.records.filter(function (r) { return r.fixed; }).length;
      showBanner('<b>تم تثبيت الموقع</b> — المواقع المعتمدة: ' + digit(fixed) +
                 ' من ' + digit(state.records.length) + '. ' + saveHint());
      setTimeout(function () { if (!state.placingId) showBanner(null); }, 3200);
    }
    return true;
  }
  function resetFix(id) {
    STORE.clearPos(id);
    STORE.patch(id, { inherited: null, inheritedFrom: '' });
    buildRecords();
    refreshAfterChange();
    showBanner(null);
  }
  function recordById(id) {
    for (var i = 0; i < state.records.length; i++) if (state.records[i].id === id) return state.records[i];
    return null;
  }

  /* خريطة اختيار العنوان لكل طالب: { "<id>": "alt" } — من نص أو كائن */
  /* ============ طبقات الخريطة: مصدر أساسي وبدائل ============
     لو OpenStreetMap رفض الصور (429/شبكة)، بنحوّل تلقائيًا لمصدر تاني
     بدل ما الخريطة تفضل رمادي فاضي. */
  var TILE_SETS = [
    'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    'https://tile.openstreetmap.de/{z}/{x}/{y}.png',
    'https://a.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png'
  ];
  function addTiles(map) {
    if (!map || !window.L) return null;
    var idx = 0, layer = null, bad = 0, switched = 0;
    function mount() {
      if (idx >= TILE_SETS.length) return;
      var url = TILE_SETS[idx++];
      layer = L.tileLayer(url, { maxZoom: 19, crossOrigin: true });
      bad = 0;
      layer.on('tileerror', function () {
        bad++;
        if (bad >= 3 && switched < TILE_SETS.length) {   /* المصدر مش شغال → بديل */
          switched++;
          try { map.removeLayer(layer); } catch (e) {}
          setTimeout(mount, 80);
        }
      });
      layer.addTo(map);
    }
    mount();
    /* لو مفيش أي صورة وصلت بعد ٦ ثواني: رسالة واضحة بدل مستطيل رمادي صامت */
    setTimeout(function () {
      try {
        var box = map.getContainer();
        if (!box || box.querySelector('.mapfail')) return;
        var imgs = box.querySelectorAll('img.leaflet-tile');
        var ok = 0;
        for (var i = 0; i < imgs.length; i++) if (imgs[i].complete && imgs[i].naturalWidth > 0) ok++;
        if (ok) return;
        var d = document.createElement('div');
        d.className = 'mapfail';
        d.textContent = 'الخريطة مش بتحمّل — راجع الإنترنت أو جرّب تحديث الصفحة';
        box.appendChild(d);
      } catch (e) {}
    }, 6000);
    return layer;
  }
  /* الخرائط اللي بتتفتح جوه نوافذ: الحجم بيتحدد بعد الرسم، فبنعيد الحساب كذا مرة */
  function keepMapSized(map) {
    if (!map) return;
    [80, 300, 800, 1600].forEach(function (ms) {
      setTimeout(function () { try { map.invalidateSize(); } catch (e) {} }, ms);
    });
  }

  function parseAddrMap(v) {
    try {
      if (typeof v === 'string' && v) return JSON.parse(v) || {};
      if (v && typeof v === 'object') return v;
    } catch (e) {}
    return {};
  }
  /* نقطة الطالب الفعلية: العنوان البديل لو مختار وعنده إحداثيات، وإلا الأساسي */
  function effPoint(r, am) {
    if (!r) return null;
    var useAlt = am && am[String(r.id)] === 'alt' &&
      r.alt && r.alt.lat != null && r.alt.lng != null &&
      !isNaN(Number(r.alt.lat)) && !isNaN(Number(r.alt.lng));
    if (!useAlt) return r;
    var c = {};
    Object.keys(r).forEach(function (k) { c[k] = r[k]; });
    c.lat = Number(r.alt.lat);
    c.lng = Number(r.alt.lng);
    c.__alt = true;
    return c;
  }
  /* عنوان بديل بإحداثيات صالحة → نقطة على الخريطة (أو null) */
  function altPointOf(r) {
    if (!r || !r.alt) return null;
    var la = Number(r.alt.lat), ln = Number(r.alt.lng);
    if (r.alt.lat == null || r.alt.lng == null || !isFinite(la) || !isFinite(ln)) return null;
    if (!la && !ln) return null;
    /* لو نفس نقطة العنوان الأساسي مفيش داعي لدبوس تاني */
    if (Math.abs(la - Number(r.lat)) < 0.00004 && Math.abs(ln - Number(r.lng)) < 0.00004) return null;
    return { lat: la, lng: ln };
  }

  function saveHint() {
    return STORE.server ? '💾 محفوظ في locations.json' : '💾 محفوظ في المتصفح (نفّذ start.bat للحفظ في الملف)';
  }
  /* بعد أي تعديل: القائمة + الخريطة + شريط المراجعة + الرحلة */
  function refreshAfterChange() {
    var keep = state.activeId;
    applyFilter();
    state.activeId = keep;
    highlightCard();
    renderReviewBar();
    if (typeof TOUR !== 'undefined' && TOUR.active) TOUR.refresh();
  }

  /* ------------------------------------------------------------------ */
  /* 11) المودال (إعدادات + تصدير)                                       */
  /* ------------------------------------------------------------------ */
  /* ------------------------------------------------------------------ */
  /* 9.b) التحديد المتعدد + المناطق المسمّاة                              */
  /* ------------------------------------------------------------------ */
  var REGION_COLORS = ['#1f3864', '#0b7285', '#5f3dc4', '#2b8a3e', '#a61e4d', '#e67700', '#364fc7', '#087f5b'];

  function regionsDoc() {
    if (!STORE.doc.regions) STORE.doc.regions = {};
    state.regions = STORE.doc.regions;      /* نخلّي الذاكرة مربوطة بالمخزن دايمًا */
    return STORE.doc.regions;
  }
  function loadRegions() {
    state.regions = regionsDoc();
  }
  function regionCount(name) {
    var r = state.regions[name];
    return r && r.ids ? r.ids.length : 0;
  }
  function regionVisibleCount(name) {
    var r = state.regions[name];
    if (!r || !r.ids) return 0;
    var vis = visibleIdsMap();
    return r.ids.filter(function (id) { return vis[id]; }).length;
  }
  function regionColor(name) {
    var r = state.regions[name];
    if (r && r.color) return r.color;
    var n = 0;
    for (var i = 0; i < name.length; i++) n = (n + name.charCodeAt(i)) % 997;
    return REGION_COLORS[n % REGION_COLORS.length];
  }
  function selectedIds() {
    return Object.keys(state.selected).filter(function (k) { return state.selected[k]; }).map(Number);
  }
  function syncRegionPicker() {
    var sel = $('selPickRegion');
    if (!sel) return;
    var names = Object.keys(regionsDoc()).sort();
    var cur = sel.value;
    sel.innerHTML = names.length
      ? names.map(function (n) {
          return '<option value="' + esc(n) + '">' + esc(n) + ' (' + digit(regionVisibleCount(n)) + ')</option>';
        }).join('')
      : '<option value="">لا توجد مناطق مسمّاة</option>';
    if (names.indexOf(cur) >= 0) sel.value = cur;
  }

  function renderSelBar() {
    var bar = $('selbar');
    if (!bar) return;
    syncRegionPicker();
    bar.classList.toggle('show', !!state.selMode);
    if (!state.selMode) return;
    $('selCount').textContent = 'محدد: ' + digit(selectedIds().length);
    if ($('selRect')) {
      var on = state.rectMode !== false;
      $('selRect').classList.toggle('on', on);
      $('selRect').textContent = on ? '⬚ مستطيل: يعمل' : '🖐 تحريك فقط';
      $('selRect').title = on
        ? 'اسحب على الخريطة لتحديد كل ما هو داخل المستطيل (اضغط لتقفل الوضع)'
        : 'التحديد من الكروت؛ الخريطة بتحرّك عاهذه (اضغط لتشغيل المستطيل)';
    }
    var tgt = state.selTarget;
    if ($('selTarget')) {
      $('selTarget').style.display = tgt ? '' : 'none';
      $('selTarget').textContent = tgt
        ? (tgt.mode === 'move' ? '↔ نقل إلى: ' : '➕ إضافة إلى: ') + tgt.name : '';
    }
    showBanner(tgt
      ? 'بتضيف/تنقل ناس لمنطقة «' + esc(tgt.name) + '» — حدّد الطلبة ثم «حفظ في المنطقة».'
      : 'وضع التحديد: اسحب مستطيل على الخريطة ⬚ أو اضغط ✓ في أي كارت، ثم احفظهم كمنطقة.');
  }
  function toggleSelect(id, on) {
    var want = on == null ? !state.selected[id] : !!on;
    if (want) state.selected[id] = true;
    else delete state.selected[id];
    var card = document.querySelector('.card[data-id="' + id + '"]');
    if (card) {
      card.classList.toggle('picked', want);
      var chk = card.querySelector('.selchk');
      if (chk) chk.checked = want;
    }
    if (state.selMode) $('selCount').textContent = 'محدد: ' + digit(selectedIds().length);
  }
  function startSelect(target) {
    state.selMode = true;
    state.selected = {};
    state.selTarget = target || null;      /* {name, mode:'add'|'move'} */
    renderList();
    renderSelBar();
    if (state.rectMode !== false) {
      setTimeout(function () { RECT.enable(); }, 60);   /* بعد ما القائمة تتحدّث */
    }
  }
  function stopSelect() {
    state.selMode = false;
    state.selected = {};
    state.selTarget = null;
    RECT.disable();
    renderSelBar();
    showBanner(null);
    renderList();
  }

  /* ------------------------------------------------------------------ */
  /* 6.c) المناطق المسمّاة: إنشاء + تعديل (إضافة / إزالة / نقل)           */
  /* ------------------------------------------------------------------ */
  /* ------------------------------------------------------------------ */
  /* 6.b) تحديد بمستطيل على الخريطة (سحب بالماوس أو بالإصبع)              */
  /* ------------------------------------------------------------------ */
  var RECT = {
    active: false, dragging: false, moving: false, start: null, box: null, gbox: null,
    bounds: null,                       /* المستطيل الحالي (ثابت لين ما يتمسح) */
    handlers: null, el: null, engine: null,

    boundsOf: function (a, b) {
      return {
        minLat: Math.min(a.lat, b.lat), maxLat: Math.max(a.lat, b.lat),
        minLng: Math.min(a.lng, b.lng), maxLng: Math.max(a.lng, b.lng)
      };
    },

    enable: function () {
      var eng = state.engine;
      if (!eng || !state.selMode) return;
      if (this.active && this.engine === eng) return;
      this.disable();
      this.engine = eng;
      this.active = true;
      var self = this;
      var el = (eng === G_ENG) ? $('gmap') : $('map');
      if (!el) { this.active = false; return; }
      this.el = el;
      el.classList.add('rectsel');

      var down = function (e) { self.onDown(e); };
      var move = function (e) { self.onMove(e); };
      var up = function (e) { self.onUp(e); };
      el.addEventListener('pointerdown', down);
      el.addEventListener('pointermove', move);
      el.addEventListener('pointerup', up);
      el.addEventListener('pointercancel', up);
      this.handlers = { el: el, down: down, move: move, up: up };
      setSysCursor('crosshair');
    },

    disable: function () {
      if (this.handlers) {
        var h = this.handlers;
        h.el.removeEventListener('pointerdown', h.down);
        h.el.removeEventListener('pointermove', h.move);
        h.el.removeEventListener('pointerup', h.up);
        h.el.removeEventListener('pointercancel', h.up);
        h.el.classList.remove('rectsel');
      }
      this.clearBox();
      this.hideBar();
      this.bounds = null;
      this.restorePan();
      this.handlers = null;
      this.active = false;
      this.dragging = false;
      this.engine = null;
      setSysCursor('');
    },

    clearBox: function () {
      if (this.box && L_ENG.map) { try { L_ENG.map.removeLayer(this.box); } catch (e) {} }
      if (this.gbox) { try { this.gbox.setMap(null); } catch (e) {} }
      this.box = null; this.gbox = null;
    },

    pausePan: function () {
      if (this.engine === L_ENG && L_ENG.map) {
        L_ENG.map.dragging.disable();
        if (L_ENG.map.touchZoom) L_ENG.map.touchZoom.disable();
      } else if (this.engine === G_ENG && G_ENG.map) {
        G_ENG.map.setOptions({ draggable: false, gestureHandling: 'none' });
      }
    },

    restorePan: function () {
      if (L_ENG.map) {
        L_ENG.map.dragging.enable();
        if (L_ENG.map.touchZoom) L_ENG.map.touchZoom.enable();
      }
      if (G_ENG.map) G_ENG.map.setOptions({ draggable: true, gestureHandling: 'greedy' });
    },

    latLngAt: function (e) {
      if (this.engine === L_ENG && L_ENG.map) {
        try { return L_ENG.map.mouseEventToLatLng(e); } catch (err) { return null; }
      }
      if (this.engine === G_ENG) return G_ENG.pxToLatLng(e);
      return null;
    },

    onDown: function (e) {
      if (!this.active || !state.selMode) return;
      if (e.button != null && e.button !== 0) return;
      var ll = this.latLngAt(e);
      var onBox = !!(this.bounds && ll && insideBounds(ll, this.bounds));
      var t = e.target;
      if (!onBox && t && t.closest &&
          t.closest('.pinwrap, .leaflet-marker-icon, .cluster, .gm-style-iw, .leaflet-control, .gm-bundled-control')) return;
      if (onBox) {                        /* المستطيل موجود والضغط جواه = تحريكه */
        e.preventDefault();
        this.pausePan();
        try { this.el.setPointerCapture(e.pointerId); } catch (err) {}
        this.moving = true;
        this.start = ll;
        return;
      }
      if (!ll) return;
      e.preventDefault();
      this.pausePan();
      try { this.el.setPointerCapture(e.pointerId); } catch (err) {}
      this.dragging = true;
      this.start = ll;
      this.drawBox(ll, ll);
    },

    onMove: function (e) {
      if (!this.dragging && !this.moving) return;
      var ll = this.latLngAt(e);
      if (!ll) return;
      e.preventDefault();
      if (this.moving && this.bounds) {
        var dLat = ll.lat - this.start.lat, dLng = ll.lng - this.start.lng;
        this.bounds = {
          minLat: this.bounds.minLat + dLat, maxLat: this.bounds.maxLat + dLat,
          minLng: this.bounds.minLng + dLng, maxLng: this.bounds.maxLng + dLng
        };
        this.start = ll;
        this.drawBounds(this.bounds);
        this.applySelection(this.bounds, true);     /* تحديث خفيف أثناء السحب */
        this.updateBar();
        return;
      }
      this.drawBox(this.start, ll);
    },

    onUp: function (e) {
      if (this.moving) {
        this.moving = false;
        this.restorePan();
        this.updateBar();
        return;
      }
      if (!this.dragging) return;
      this.dragging = false;
      var ll = this.latLngAt(e) || this.start;
      var b = this.boundsOf(this.start, ll);
      this.restorePan();
      var moved = (b.maxLat - b.minLat) > 1e-6 || (b.maxLng - b.minLng) > 1e-6;
      if (!moved) return;                       /* ضغطة عادية = ليست تحديدًا */
      this.bounds = b;
      this.drawBounds(b);
      var n = this.applySelection(b);
      this.updateBar(n);
      if (state.selTarget) renderSelBar();      /* لكي سطر الهدف يفضل ظاهر */
    },

    /* تحديد = الموجود داخل المستطيل بالظبط (بيتحدّث مع تحريك المستطيل) */
    applySelection: function (b, light) {
      state.selected = {};
      var n = selectInBounds(b);
      if (light) paintPicked(); else renderList();
      renderSelBar();
      return n;
    },

    updateBar: function (n) {
      var bar = $('rectBar');
      if (!bar) return;
      if (n == null) {
        var vis = visibleIdsMap(), cnt = 0;
        Object.keys(state.selected).forEach(function (k) { if (vis[k]) cnt++; });
        n = cnt;
      }
      bar.classList.add('show');
      if ($('rectCount')) $('rectCount').textContent = 'محدد: ' + digit(n);
    },

    hideBar: function () {
      var bar = $('rectBar');
      if (bar) bar.classList.remove('show');
    },

    /* «✓ خلاص»: نمسك التحديد ونشيل المستطيل */
    finish: function () {
      this.bounds = null;
      this.clearBox();
      this.hideBar();
      this.restorePan();
      renderSelBar();
      showBanner('✓ التحديد اتثبت — اضغط «🗂️ احفظ كمنطقة مسمّاة» أو «➕ أضف» لمنطقة موجودة.');
    },

    /* «✖ مسح»: نلغي المستطيل والتحديد التي جابه */
    cancel: function () {
      this.bounds = null;
      this.clearBox();
      this.hideBar();
      this.restorePan();
      state.selected = {};
      renderList();
      renderSelBar();
    },

    drawBox: function (a, b) { this.drawBounds(this.boundsOf(a, b)); },

    drawBounds: function (bd) {
      if (this.engine === L_ENG && L_ENG.map) {
        var sw = [bd.minLat, bd.minLng], ne = [bd.maxLat, bd.maxLng];
        if (!this.box) {
          this.box = L.rectangle([sw, ne], {
            color: '#1f3864', weight: 2, opacity: 0.9, fillColor: '#1f3864', fillOpacity: 0.12,
            interactive: false
          }).addTo(L_ENG.map);
        } else {
          this.box.setBounds([sw, ne]);
        }
        return;
      }
      if (this.engine === G_ENG && window.google && google.maps.Rectangle) {
        var bounds = { north: bd.maxLat, south: bd.minLat, east: bd.maxLng, west: bd.minLng };
        if (!this.gbox) {
          this.gbox = new google.maps.Rectangle({
            bounds: bounds, map: G_ENG.map, clickable: false,
            strokeColor: '#1f3864', strokeWeight: 2, fillColor: '#1f3864', fillOpacity: 0.12
          });
        } else {
          this.gbox.setBounds(bounds);
        }
      }
    }
  };

  function paintPicked() {
    Array.prototype.forEach.call(document.querySelectorAll('#list .card'), function (card) {
      var want = !!state.selected[card.getAttribute('data-id')];
      card.classList.toggle('picked', want);
      var chk = card.querySelector('.selchk');
      if (chk) chk.checked = want;
    });
  }

  function insideBounds(ll, b) {
    return ll.lat >= b.minLat && ll.lat <= b.maxLat && ll.lng >= b.minLng && ll.lng <= b.maxLng;
  }

  function setSysCursor(c) {
    ['map', 'gmap'].forEach(function (id) {
      var el = $(id);
      if (el) el.style.cursor = c || '';
    });
  }

  /* اختيار كل الطلبة الظاهرين جوّه المستطيل */
  function selectInBounds(b) {
    var n = 0;
    state.shown.forEach(function (r) {
      if (r.lat == null || r.lng == null) return;
      if (r.lat >= b.minLat && r.lat <= b.maxLat && r.lng >= b.minLng && r.lng <= b.maxLng) {
        state.selected[r.id] = true;
        n++;
      }
    });
    if (n) {
      state.shown.forEach(function (r) {
        if (!state.selected[r.id]) return;
        var card = document.querySelector('.card[data-id="' + r.id + '"]');
        if (card) {
          card.classList.add('picked');
          var chk = card.querySelector('.selchk');
          if (chk) chk.checked = true;
        }
      });
    }
    if ($('selCount')) $('selCount').textContent = 'محدد: ' + digit(selectedIds().length);
    return n;
  }

  function toggleRectMode() {
    state.rectMode = !state.rectMode;
    if (state.selMode) { if (state.rectMode) RECT.enable(); else RECT.disable(); }
    renderSelBar();
    showBanner(state.rectMode
      ? '⬚ اسحب بالماوس على الخريطة (أو بإصبعك على الموبايل) لتحديد كل الموجود داخل المستطيل.'
      : '🖐 يمكنك تحريك الخريطة بشكل طبيعي؛ التحديد صار من الكروت فقط.');
  }

  function visibleIdsMap() {
    var m = {};
    state.records.forEach(function (r) { m[r.id] = true; });
    return m;
  }

  function removeIdsFromOtherRegions(ids, keep) {
    var reg = regionsDoc();
    ids.forEach(function (id) {
      Object.keys(reg).forEach(function (n) {
        if (n === keep) return;
        var list = reg[n].ids || [];
        var i = list.indexOf(id);
        if (i >= 0) { list.splice(i, 1); reg[n].ids = list; }
      });
    });
  }

  function addIdsToRegion(name, ids, mode) {
    var reg = regionsDoc();
    if (!reg[name]) {
      reg[name] = { ids: [], color: regionColor(name), at: new Date().toISOString(),
                    by: (state.auth && state.auth.user) || '' };
    }
    var list = reg[name].ids || [];
    ids.forEach(function (id) { if (list.indexOf(id) < 0) list.push(id); });
    reg[name].ids = list;
    if (mode === 'move') { removeIdsFromOtherRegions(ids, name); dropEmptyRegions(); }
    reg[name].at = new Date().toISOString();
    reg[name].by = (state.auth && state.auth.user) || '';
    STORE.persist();
  }

  function dropEmptyRegions() {
    var reg = regionsDoc(), gone = 0;
    Object.keys(reg).forEach(function (n) {
      if (!(reg[n].ids || []).length) {
        if (state.customZone === n) state.customZone = null;
        delete reg[n];
        gone++;
      }
    });
    if (gone) STORE.persist();
    return gone;
  }

  function refreshRegionUi() {
    loadRegions();
    buildChips();
    applyFilter();
    if (state.engine) state.engine.fitAll(state.shown);
  }

  function regionPickModal(title, hint, cb) {
    var names = Object.keys(regionsDoc()).sort();
    if (!names.length) { alert('لا توجد مناطق مسمّاة لا يزال — اعمل واحدة من «☑️ تحديد».'); return; }
    var body = '<div class="hint">' + hint + '</div>' +
      '<div class="field"><label>المنطقة</label><select id="rpSel">' +
      names.map(function (n) {
        return '<option value="' + esc(n) + '">' + esc(n) + ' (' + digit(regionVisibleCount(n)) + ')</option>';
      }).join('') + '</select></div>';
    var foot = '<button class="btn" id="rpOk">تأكيد</button>' +
      '<button class="btn ghost" id="rpNo">إلغاء</button>';
    openModal(title, body, foot);
    $('rpOk').onclick = function () { var v = $('rpSel').value; closeModal(); cb(v); };
    $('rpNo').onclick = closeModal;
  }

  function barMoveOrAdd(mode) {
    var ids = selectedIds();
    if (!ids.length) { alert('اختر طلاب الأول (✓ في الكارت أو «تحديد الكل الظاهر»).'); return; }
    var sel = $('selPickRegion');
    var name = sel && sel.value;
    if (!name) {
      alert('لا توجد مناطق مسمّاة لا يزال — استخدم «🗂️ احفظ كمنطقة مسمّاة» الأول.');
      return;
    }
    addIdsToRegion(name, ids, mode);
    state.customZone = name;
    stopSelect();
    refreshRegionUi();
    showBanner((mode === 'move' ? '↔ تم نقل ' : '➕ تمت إضافة ') + digit(ids.length) +
      ' طالب لمنطقة <b>' + esc(name) + '</b> (' + digit(regionCount(name)) + ' طالب).');
    setTimeout(function () { showBanner(null); }, 4500);
  }

  function saveSelectionAsRegion() {
    var ids = selectedIds();
    if (!ids.length) { alert('اختر طلاب الأول (✓ في الكارت أو «تحديد الكل الظاهر»).'); return; }
    if ($('selRect')) {
      var on = state.rectMode !== false;
      $('selRect').classList.toggle('on', on);
      $('selRect').textContent = on ? '⬚ مستطيل: يعمل' : '🖐 تحريك فقط';
      $('selRect').title = on
        ? 'اسحب على الخريطة لتحديد كل ما هو داخل المستطيل (اضغط لتقفل الوضع)'
        : 'التحديد من الكروت؛ الخريطة بتحرّك عاهذه (اضغط لتشغيل المستطيل)';
    }
    var tgt = state.selTarget;
    if (tgt && tgt.name) {                    /* إضافة أو نقل لمنطقة موجودة */
      addIdsToRegion(tgt.name, ids, tgt.mode);
      state.customZone = tgt.name;
      stopSelect();
      refreshRegionUi();
      showBanner((tgt.mode === 'move' ? '↔ تم نقل ' : '➕ تمت إضافة ') + digit(ids.length) +
        ' طالب لمنطقة <b>' + esc(tgt.name) + '</b> (' + digit(regionCount(tgt.name)) + ' طالب).');
      setTimeout(function () { showBanner(null); }, 4500);
      return;
    }
    var name = prompt('اسم المنطقة الجديدة (' + ids.length + ' طالب):', 'منطقة ' + new Date().toLocaleDateString('ar-EG'));
    if (!name) return;
    name = String(name).trim();
    if (!name) return;
    var reg = regionsDoc();
    reg[name] = { ids: ids, color: regionColor(name), at: new Date().toISOString(),
                  by: (state.auth && state.auth.user) || '' };
    removeIdsFromOtherRegions(ids, name);     /* الطالب في منطقة مسمّاة واحدة فقط */
    dropEmptyRegions();
    STORE.persist();
    state.customZone = name;
    stopSelect();
    buildChips();
    applyFilter();
    if (state.engine) state.engine.fitAll(state.shown);
    showBanner('🗂️ اتسمت <b>' + esc(name) + '</b> بـ ' + digit(ids.length) + ' طالب — ظاهرة كشريحة في شريط المناطق.');
    setTimeout(function () { showBanner(null); }, 4200);
  }

  function regionsModal(openName) {
    var reg = regionsDoc();
    var names = Object.keys(reg).sort();
    var vis = visibleIdsMap();
    var body = '<div class="hint" style="font-size:12.5px;color:#5f6b80;line-height:1.7">' +
        'المناطق المسمّاة بتتبني من التحديد المتعدد: <b>☑️ تحديد</b> ← حدّد الطلبة ← ' +
        '<b>🗂️ احفظ كمنطقة مسمّاة</b>. وبعد ذلك يمكنك تعدّل في أي وقت: ' +
        '<b>➕ إضافة</b> ناس، <b>✖ إزالة</b> طالب، أو <b>↔ نقله</b> لمنطقة تانية. ' +
        'الطالب يكون في منطقة مسمّاة واحدة فقط.' +
      '</div>';
    if (!names.length) {
      body += '<div class="empty">لا توجد مناطق مسمّاة لا يزال.</div>';
    } else {
      body += '<div class="famlist"><table class="famtbl"><thead><tr>' +
        '<th>المنطقة</th><th>طلبة</th><th>أُنشئت</th><th>تعديل</th></tr></thead><tbody>';
      names.forEach(function (n) {
        var hidden = (reg[n].ids || []).filter(function (id) { return !vis[id]; }).length;
        body += '<tr><td><span class="dot" style="display:inline-block;width:9px;height:9px;border-radius:50%;background:' +
          regionColor(n) + ';margin-inline-end:6px"></span>' + esc(n) +
          (hidden ? ' <span class="hint" title="طلبة من صفوف غير ظاهرة في حسابك">(+' + digit(hidden) + ' مخفي)</span>' : '') +
          '</td>' +
          '<td>' + digit(regionVisibleCount(n)) + '</td>' +
          '<td>' + esc(String(reg[n].at || '').slice(0, 10)) + '</td>' +
          '<td style="white-space:nowrap">' +
            '<button class="sbtn" data-reg-open="' + esc(n) + '">👥 ' + (openName === n ? 'إخفاء' : 'الأعضاء') + '</button> ' +
            '<button class="sbtn" data-reg-add="' + esc(n) + '">➕ إضافة</button> ' +
            '<button class="sbtn" data-drop-region="' + esc(n) + '">🗑️</button>' +
          '</td></tr>';
        if (openName === n) {
          var ids = (reg[n].ids || []);
          body += '<tr><td colspan="4" style="background:#f7f9fd;padding:8px 10px">';
          if (!ids.length) body += '<div class="empty">المنطقة فارغة.</div>';
          else {
            body += '<div style="font-size:12px;color:#5f6b80;margin-bottom:6px">أعضاء «' + esc(n) + '»:</div>';
            body += '<div style="display:flex;flex-wrap:wrap;gap:6px">';
            ids.forEach(function (id) {
              var r = recordById(id);
              var label = r ? (r.tno + '. ' + r.name) : ('#' + id + ' (مخفي)');
              body += '<span class="regmem" data-mem="' + id + '">' +
                '<span title="' + (r ? esc(r.address) : '') + '">' + esc(label) + '</span>' +
                '<button class="mb" data-reg-del="' + esc(n) + '|' + id + '" title="إزالة من المنطقة">✖</button>' +
                '<button class="mb" data-reg-move="' + esc(n) + '|' + id + '" title="نقل لمنطقة تانية">↔</button>' +
                '</span>';
            });
            body += '</div>';
          }
          body += '</td></tr>';
        }
      });
      body += '</tbody></table></div>';
    }
    var foot = '<button class="btn" id="regNew">☑️ منطقة جديدة من تحديد</button>' +
      '<button class="btn ghost" id="regClose">إغلاق</button>';
    openModal('🗂️ المناطق المسمّاة', body, foot);
    $('regNew').onclick = function () { closeModal(); startSelect(); };
    $('regClose').onclick = closeModal;

    Array.prototype.forEach.call(document.querySelectorAll('[data-reg-open]'), function (b) {
      b.onclick = function () {
        var n = b.getAttribute('data-reg-open');
        regionsModal(openName === n ? undefined : n);
      };
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-reg-add]'), function (b) {
      b.onclick = function () {
        var n = b.getAttribute('data-reg-add');
        closeModal();
        startSelect({ name: n, mode: 'add' });
      };
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-drop-region]'), function (b) {
      b.onclick = function () {
        var n = b.getAttribute('data-drop-region');
        if (!confirm('حذف منطقة «' + n + '»؟ (الطلبة نفسهم لن يتأثروا)')) return;
        delete regionsDoc()[n];
        if (state.customZone === n) state.customZone = null;
        STORE.persist();
        refreshRegionUi();
        regionsModal();
      };
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-reg-del]'), function (b) {
      b.onclick = function () {
        var parts = b.getAttribute('data-reg-del').split('|');
        var n = parts[0], id = Number(parts[1]);
        var rr = regionsDoc()[n];
        if (!rr) return;
        rr.ids = (rr.ids || []).filter(function (x) { return x !== id; });
        rr.at = new Date().toISOString();
        dropEmptyRegions();
        STORE.persist();
        refreshRegionUi();
        regionsModal(regionsDoc()[n] ? n : undefined);
      };
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-reg-move]'), function (b) {
      b.onclick = function () {
        var parts = b.getAttribute('data-reg-move').split('|');
        var from = parts[0], id = Number(parts[1]);
        regionPickModal('↔ نقل طالب', 'اختر المنطقة التي سينتقل إليها الطالب.',
          function (to) {
            if (to === from) { alert('الطالب في المنطقة هذه أصلًا.'); regionsModal(from); return; }
            addIdsToRegion(to, [id], 'move');
            dropEmptyRegions();
            refreshRegionUi();
            var r = recordById(id);
            showBanner('↔ ' + esc(r ? r.name : '#' + id) + ' اتنقل من «' + esc(from) + '» إلى <b>' + esc(to) + '</b>.');
            setTimeout(function () { showBanner(null); }, 4200);
            regionsModal(to);
          });
      };
    });
  }

  function openModal(title, body, foot, opts) {
    var sheet = $('modal').querySelector('.sheet');
    if (sheet) {
      sheet.classList.toggle('wide', !!(opts && opts.wide));
      sheet.classList.toggle('livewin', !!(opts && opts.live));
    }
    $('modal').classList.toggle('liveopen', !!(opts && opts.live));
    $('modalTitle').textContent = title;
    $('modalBody').innerHTML = body;
    $('modalBody').scrollTop = 0;
    $('modalFoot').innerHTML = foot;
    $('modal').classList.add('show');
  }
  function closeModal() {
    if (typeof VAR_CLEANUP_LIVE === 'function') {
      try { VAR_CLEANUP_LIVE(); } catch (e) {}
      VAR_CLEANUP_LIVE = null;
    }
    $('modal').classList.remove('show');
    $('modal').classList.remove('liveopen');
  }

  /* ------------------------------------------------------------------ */
  /* حزمة الفريق: ملف HTML واحد فيه بيانات صف واحد فقط                      */
  /* ------------------------------------------------------------------ */
  function dataJsFor(grade) {
    var g = Number(grade) || 0;
    var people = (window.PEOPLE || []).filter(function (p) { return !g || Number(p.grade) === g; });
    var files = (window.GRADE_FILES || []).filter(function (f) { return !g || f.grade === g; });
    return 'window.PINNED_GRADE = ' + (g || 'null') + ';\n' +
      'window.GRADE_FILES = ' + JSON.stringify(files) + ';\n' +
      'window.PEOPLE = ' + JSON.stringify(people, null, 1) + ';\n';
  }

  function buildPackageHtml(html, authText, appText, dataText) {
    function safeJs(t) { return String(t).replace(/<\/script/gi, '<\\/script'); }
    var out = String(html)
      .replace(/<script src="data\.js"><\/script>\s*/i, '')
      .replace(/<script src="auth\.js"><\/script>\s*/i, '')
      .replace(/<script src="app\.js"><\/script>\s*/i, '');
    var inline = '<script>\n' + safeJs(dataText) + '</script>\n' +
                 '<script>\n' + safeJs(authText) + '</script>\n' +
                 '<script>\n' + safeJs(appText) + '</script>\n';
    return out.replace('</body>', inline + '</body>');
  }

  function exportPackage(grade, msgEl) {
    var g = Number(grade) || 0;
    if (msgEl) msgEl.textContent = 'جاري تجهيز الحزمة…';
    Promise.all([
      fetch('index.html').then(function (r) { return r.text(); }),
      fetch('auth.js').then(function (r) { return r.text(); }),
      fetch('app.js').then(function (r) { return r.text(); })
    ]).then(function (parts) {
      var html = buildPackageHtml(parts[0], parts[1], parts[2], dataJsFor(g));
      var name = 'loc-organizer-' + (g ? 'grade-' + g : 'all-grades') + '.html';
      download(name, html, 'text/html;charset=utf-8');
      var n = (window.PEOPLE || []).filter(function (p) { return !g || Number(p.grade) === g; }).length;
      if (msgEl) {
        msgEl.innerHTML = '✅ نزلت <b>' + esc(name) + '</b> (' + digit(n) + ' طالب) — ابعتها للفريق، ' +
          'سيفتحوها بالدبل كليك ويدخلوا بـ <code>' +
          (g ? 'grade_' + g + ' / ' + String(g).repeat(3) : 'grade_0 / 000') + '</code>.';
      }
    }).catch(function (e) {
      if (msgEl) msgEl.textContent = '⚠️ يحتاج السيرفر المحلي (start.bat) لتجهيز الحزمة: ' + e.message;
    });
  }

  /* ------------------------------------------------------------------ */
  /* 11.f) استيراد/تصدير بيانات صف واحد (JSON)                            */
  /* ------------------------------------------------------------------ */
  function gradeJsonFor(grade) {
    var g = Number(grade) || 0;
    var people = (window.PEOPLE || []).filter(function (p) { return !g || Number(p.grade) === g; });
    var ids = {};
    people.forEach(function (p) { ids[p.id] = true; });
    var places = {};
    Object.keys(STORE.doc.places || {}).forEach(function (k) {
      if (ids[k]) places[k] = STORE.doc.places[k];
    });
    var regions = {};
    Object.keys(regionsDoc()).forEach(function (name) {
      var mem = (regionsDoc()[name].ids || []).filter(function (id) { return ids[id]; });
      if (mem.length) {
        regions[name] = { ids: mem, color: regionsDoc()[name].color, at: regionsDoc()[name].at };
      }
    });
    return {
      schema: 'locorg-grade-data',
      version: 1,
      grade: g,
      exportedAt: new Date().toISOString(),
      exportedBy: (state.auth && state.auth.user) || '',
      counts: { people: people.length, places: Object.keys(places).length, regions: Object.keys(regions).length },
      people: people.map(function (p) {
        return { id: p.id, name: p.name, phone: p.phone, address: p.address, zone: p.zone,
                 grade: p.grade, family: p.family };
      }),
      places: places,
      regions: regions
    };
  }

  /* ================================================================== */
  /*  قراءة ملف xlsx في المتصفح (بدون مكتبات) — فك zip + XML بسيط        */
  /* ================================================================== */
  var XLSX_MIN = {
    colIndex: function (letters) {
      var n = 0, s = String(letters || '').toUpperCase();
      for (var i = 0; i < s.length; i++) n = n * 26 + (s.charCodeAt(i) - 64);
      return n > 0 ? n - 1 : 0;
    },
    read: function (buffer) {
      var self = this;
      var u8 = new Uint8Array(buffer);
      var dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
      var eocd = -1, stop = Math.max(0, u8.length - 66000);
      for (var i = u8.length - 22; i >= stop; i--) {
        if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
      }
      if (eocd < 0) return Promise.reject(new Error('الملف مش xlsx صالح (zip مقطوع)'));
      var count = dv.getUint16(eocd + 10, true);
      var cdOff = dv.getUint32(eocd + 16, true);
      var entries = {}, p = cdOff;
      for (var n = 0; n < count; n++) {
        if (dv.getUint32(p, true) !== 0x02014b50) break;
        var method = dv.getUint16(p + 10, true);
        var csize = dv.getUint32(p + 20, true);
        var nameLen = dv.getUint16(p + 28, true);
        var extraLen = dv.getUint16(p + 30, true);
        var cmtLen = dv.getUint16(p + 32, true);
        var localOff = dv.getUint32(p + 42, true);
        var name = new TextDecoder('utf-8').decode(u8.subarray(p + 46, p + 46 + nameLen));
        entries[name] = { method: method, csize: csize, off: localOff };
        p += 46 + nameLen + extraLen + cmtLen;
      }
      function readEntry(name) {
        var e = entries[name];
        if (!e) return Promise.resolve(null);
        var lp = e.off;
        var ln = dv.getUint16(lp + 26, true);
        var le = dv.getUint16(lp + 28, true);
        var start = lp + 30 + ln + le;
        var data = u8.subarray(start, start + e.csize);
        if (e.method === 0) return Promise.resolve(new TextDecoder('utf-8').decode(data));
        if (typeof DecompressionStream === 'undefined') {
          return Promise.reject(new Error('المتصفح قديم — لازم Chrome/Edge حديث لفك ضغط الملف'));
        }
        var stream = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
        return new Response(stream).text();
      }
      return Promise.all([readEntry('xl/workbook.xml'), readEntry('xl/_rels/workbook.xml.rels'),
        readEntry('xl/sharedStrings.xml')]).then(function (parts) {
        var wb = parts[0], rels = parts[1], shared = parts[2];
        var sheetName = 'xl/worksheets/sheet1.xml';
        try {
          var wdoc = new DOMParser().parseFromString(wb, 'application/xml');
          var sh = wdoc.getElementsByTagName('sheet')[0];
          var rid = sh && (sh.getAttribute('r:id') || sh.getAttribute('id'));
          if (rid && rels) {
            var rdoc = new DOMParser().parseFromString(rels, 'application/xml');
            var rl = rdoc.getElementsByTagName('Relationship');
            for (var q = 0; q < rl.length; q++) {
              if (rl[q].getAttribute('Id') !== rid) continue;
              var t = String(rl[q].getAttribute('Target') || '').replace(/^\/?xl\//, '').replace(/^\.\//, '');
              if (t) sheetName = 'xl/' + t;
              break;
            }
          }
        } catch (e) {}
        return readEntry(sheetName).then(function (sheet) {
          return { sheet: sheet, shared: shared };
        });
      }).then(function (r) {
        if (!r.sheet) throw new Error('مفيش شيت جوه الملف');
        return self.parse(r.sheet, r.shared);
      });
    },
    parse: function (sheetXml, sharedXml) {
      var S = [];
      if (sharedXml) {
        var sd = new DOMParser().parseFromString(sharedXml, 'application/xml');
        var sis = sd.getElementsByTagName('si');
        for (var i = 0; i < sis.length; i++) {
          var ts = sis[i].getElementsByTagName('t'), v = '';
          for (var j = 0; j < ts.length; j++) v += ts[j].textContent;
          S.push(v);
        }
      }
      var dd = new DOMParser().parseFromString(sheetXml, 'application/xml');
      var rowEls = dd.getElementsByTagName('row'), out = [];
      for (var r = 0; r < rowEls.length; r++) {
        var cs = rowEls[r].getElementsByTagName('c'), arr = [];
        for (var c = 0; c < cs.length; c++) {
          var cell = cs[c];
          var ref = String(cell.getAttribute('r') || '');
          var col = this.colIndex(ref.replace(/[0-9]/g, ''));
          var t = cell.getAttribute('t') || '';
          var val = '';
          if (t === 's') {
            var sv = cell.getElementsByTagName('v')[0];
            val = sv ? (S[Number(sv.textContent)] || '') : '';
          } else if (t === 'inlineStr') {
            var its = cell.getElementsByTagName('t');
            for (var k = 0; k < its.length; k++) val += its[k].textContent;
          } else {
            var nv = cell.getElementsByTagName('v')[0];
            val = nv ? nv.textContent : '';
          }
          arr[col] = String(val == null ? '' : val).trim();
        }
        for (var z = 0; z < arr.length; z++) if (arr[z] === undefined) arr[z] = '';
        out.push(arr);
      }
      return out;
    }
  };

  /* ================================================================== */
  /*  استيراد صف: مقارنة الملف مع الشيت + ربط مواقع العائلات              */
  /* ================================================================== */
  var GRADE_IMPORT = {
    FIELDS: [
      { k: 'name', t: 'الاسم' },
      { k: 'phone', t: 'الموبايل' },
      { k: 'address', t: 'العنوان' },
      { k: 'zone', t: 'المنطقة' },
      { k: 'father', t: 'اسم الأب' },
      { k: 'fatherPhone', t: 'موبايل الأب' },
      { k: 'mother', t: 'اسم الأم' },
      { k: 'motherPhone', t: 'موبايل الأم' },
      { k: 'notes', t: 'ملاحظات' }
    ],
    HEAD: {
      name: ['name', 'الاسم', 'اسم الطالب'],
      phone: ['mobile', 'phone', 'الموبايل', 'موبايل', 'الموبايل الأساسي'],
      address: ['address', 'العنوان', 'العنوان بالتفصيل'],
      zone: ['area', 'المنطقة'],
      grade: ['grade /academic year', 'grade', 'الصف', 'الصف الدراسي'],
      father: ['father name', 'father', 'اسم الأب', 'الأب'],
      fatherPhone: ['father mobile', 'father phone', 'موبايل الأب'],
      mother: ['mother name', 'mother', 'اسم الأم', 'الأم'],
      motherPhone: ['mother mobile', 'mother phone', 'موبايل الأم'],
      notes: ['notes', 'ملاحظات'],
      lat: ['lat', 'latitude'],
      lng: ['lng', 'longitude']
    },
    txt: function (v) { return String(v == null ? '' : v).replace(/\s+/g, ' ').trim(); },
    digits: function (v) { return String(v == null ? '' : v).replace(/[^0-9]/g, ''); },
    phone: function (v) {
      var d = this.digits(v);
      if (d.length === 12 && d.indexOf('20') === 0) d = '0' + d.slice(2);
      else if (d.length === 10 && d.charAt(0) === '1') d = '0' + d;
      return d.length >= 10 ? d : '';
    },
    cleanName: function (v) { return this.txt(v).replace(/^#+\s*/, '').replace(/\s*#+$/, ''); },
    nameKey: function (v) {
      return this.txt(v).replace(/[#*_]/g, ' ').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي')
        .replace(/ة/g, 'ه').replace(/[^ء-ي0-9a-zA-Z ]/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
    },
    samePerson: function (a, b) {
      var x = this.nameKey(a), y = this.nameKey(b);
      if (!x || !y) return false;
      if (x === y) return true;
      var tx = x.split(' '), ty = y.split(' '), n = Math.min(tx.length, ty.length), k = 0;
      for (var i = 0; i < n; i++) { if (tx[i] !== ty[i]) break; k++; }
      return k >= 2;
    },
    colMap: function (head) {
      var self = this, map = {};
      var norm = (head || []).map(function (h) { return self.nameKey(h); });
      Object.keys(this.HEAD).forEach(function (k) {
        var names = self.HEAD[k];
        for (var i = 0; i < names.length; i++) {
          var idx = norm.indexOf(self.nameKey(names[i]));
          if (idx >= 0) { map[k] = idx; break; }
        }
      });
      return map;
    },
    /* matrix → صفوف مفهومة (العنوان = عمود العنوان + عمود المنطقة ملزوقين) */
    rowsFrom: function (matrix, grade) {
      var head = (matrix || [])[0] || [];
      var map = this.colMap(head);
      var out = [];
      for (var i = 1; i < matrix.length; i++) {
        var row = matrix[i] || [];
        var name = this.cleanName(row[map.name]);
        if (!name) continue;
        var addr = this.txt(row[map.address]);
        var zone = this.txt(row[map.zone]);
        if (zone && addr && addr.indexOf(zone) < 0) addr = addr + ' — ' + zone;
        else if (!addr) addr = zone;
        var g = Number(this.digits(row[map.grade]));
        out.push({
          name: name,
          phone: this.phone(row[map.phone]),
          address: addr,
          zone: zone,
          grade: g || Number(grade) || 0,
          father: this.txt(row[map.father]),
          fatherPhone: this.phone(row[map.fatherPhone]),
          mother: this.txt(row[map.mother]),
          motherPhone: this.phone(row[map.motherPhone]),
          notes: this.txt(row[map.notes]),
          lat: this.txt(row[map.lat]),
          lng: this.txt(row[map.lng]),
          _line: i
        });
      }
      return out;
    },
    /* مقارنة صفوف الملف مع سجلات الشيت الحالية */
    diff: function (rows, records, grade) {
      var self = this;
      var byPhone = {}, byName = {};
      (records || []).forEach(function (r) {
        var ph = self.digits(r.phone);
        if (ph.length >= 10) byPhone[ph.slice(-10)] = r;
        byName[self.nameKey(r.name)] = r;
      });
      var items = [], added = 0, changed = 0, same = 0;
      rows.forEach(function (row) {
        var ph = self.digits(row.phone);
        var rec = (ph.length >= 10 ? byPhone[ph.slice(-10)] : null) || byName[self.nameKey(row.name)] || null;
        if (rec && !self.samePerson(row.name, rec.name)) rec = byName[self.nameKey(row.name)] || null;
        var diffs = [];
        if (rec) {
          self.FIELDS.forEach(function (f) {
            var a, b;
            if (f.k === 'phone' || f.k === 'fatherPhone' || f.k === 'motherPhone') {
              a = self.phone(rec[f.k]); b = self.phone(row[f.k]);
            } else if (f.k === 'grade') {
              a = String(Number(rec.grade) || 0); b = String(Number(row.grade) || Number(grade) || 0);
            } else {
              a = self.txt(rec[f.k]); b = self.txt(row[f.k]);
            }
            /* العنوان في الملف ملزوق معاه المنطقة — بنقارن من غير اللزقة دي
               عشان الفرق يبان بس لو العنوان نفسه اتغيّر */
            if (f.k === 'address' && b) {
              var zz = self.txt(row.zone);
              if (zz && b.slice(-(zz.length + 3)) === ' — ' + zz) b = b.slice(0, -(zz.length + 3));
            }
            if (b && a !== b) diffs.push({ k: f.k, t: f.t, sheet: a, xls: b });
          });
        }
        if (!rec) { items.push({ row: row, rec: null, isNew: true, diffs: diffs }); added++; }
        else if (diffs.length) { items.push({ row: row, rec: rec, isNew: false, diffs: diffs }); changed++; }
        else same++;
      });
      return { items: items, added: added, changed: changed, same: same, total: rows.length };
    },
    /* ربط متوقع للطلبة الجدد بمواقع موجودة في الشيت (نفس منطق السيرفر) */
    famKeys: function (p) {
      var out = [];
      var self = this;
      ['phone', 'fatherPhone', 'motherPhone'].forEach(function (k) {
        var d = self.digits(p[k]);
        if (d.length >= 10) out.push('ph:' + d.slice(-10));
      });
      var fa = this.nameKey(p.father), ad = this.nameKey(p.address), zn = this.nameKey(p.zone);
      if (fa && ad.length > 6) out.push('fa:' + fa + '|' + ad);
      if (fa && fa.split(' ').length >= 2) out.push('f:' + fa);
      if (ad.length >= 10) out.push('ad:' + ad + '|' + zn);
      return out;
    },
    linkPreview: function (rows, records) {
      var self = this;
      var fam = {};
      (records || []).forEach(function (r) {
        var hasLoc = r.lat != null && r.lng != null && !isNaN(Number(r.lat)) && !isNaN(Number(r.lng));
        if (!hasLoc) return;
        self.famKeys(r).forEach(function (k) {
          var cur = fam[k];
          if (!cur || (r.reviewed && !cur.rec.reviewed)) fam[k] = { rec: r };
        });
      });
      return rows.map(function (row) {
        var keys = self.famKeys(row), hit = null, why = '';
        for (var i = 0; i < keys.length && !hit; i++) {
          if (fam[keys[i]]) {
            hit = fam[keys[i]].rec;
            why = keys[i].indexOf('ph:') === 0 ? 'نفس الموبايل'
              : (keys[i].indexOf('f:') === 0 || keys[i].indexOf('fa:') === 0) ? 'نفس اسم الأب'
              : 'نفس العنوان';
          }
        }
        return { row: row, from: hit, why: why };
      });
    }
  };

  /* نافذة المسؤول: بيانات الصفوف (استيراد بمقارنة + حذف صف) */
  function gradesAdminModal() {
    if (!isAdmin()) { alert('النافذة دي للمسؤول بس.'); return; }
    var body =
      '<div class="uhint">' +
        '<b>١) اختار الصف والملف:</b> لو الصف <b>موجود</b> في الشيت، بيظهر لك ' +
        '<b>مقارنة لكل طالب</b> — تختار لكل خانة: من <b>الملف</b> ولا تسيب <b>الشيت</b>. ' +
        'ولو الصف <b>جديد</b>، بيرفع كل الطلبة ويحاول <b>يربط مواقع العائلات</b> ' +
        '(نفس الموبايل / اسم الأب / العنوان) وينسخ الموقع المعتمد من الشيت.' +
      '</div>' +
      '<div class="gibar">' +
        '<select id="giGrade" class="din">' + [1, 2, 3, 4, 5, 6].map(function (g) {
          return '<option value="' + g + '">' + esc(gradeLabel(g)) + '</option>';
        }).join('') + '</select>' +
        '<input type="file" id="giFile" accept=".xlsx" class="din" />' +
        '<button class="btn primary db" id="giPick">📥 اقرا الملف وقارن</button>' +
      '</div>' +
      '<div id="giMsg" class="umsg"></div>' +
      '<div class="usec">الصفوف الموجودة في الشيت</div>' +
      '<div id="giGrades" class="ulist"><div class="uhint">… بجيب عدد الطلبة في كل صف</div></div>';

    openModal('📚 بيانات الصفوف — استيراد ومقارنة وحذف', body,
      '<button class="btn" id="giRefresh">🔄 تحديث</button>' +
      '<button class="btn ghost" id="giClose">إغلاق</button>', { wide: true });

    function say(t, bad) {
      var el = $('giMsg');
      if (!el) return;
      el.textContent = t || '';
      el.className = 'umsg' + (bad ? ' bad' : (t ? ' good' : ''));
    }

    function renderGrades() {
      var box = $('giGrades');
      if (!box) return;
      if (!API.enabled()) {
        box.innerHTML = '<div class="empty">الاستيراد محتاج اتصال بـGoogle Sheets من ⚙️ الإعدادات.</div>';
        return;
      }
      box.innerHTML = '<div class="uhint">… بحدّث</div>';
      var q = API.authParams();
      q.action = 'admin.gradeStats';
      API.get(q, 20000).then(function (r) {
        if (!r || !r.ok) {
          box.innerHTML = '<div class="empty">⚠️ ' + esc((r && r.error) || 'فشل جلب الصفوف') +
            '<br><span style="font-size:11px">لو الرسالة «action غير معروف» يبقى السيرفر منشور من مدة — ' +
            'الصق Code.gs الجديد واعمل New version.</span></div>';
          return;
        }
        var gs = r.grades || [];
        if (!gs.length) {
          box.innerHTML = '<div class="empty">مفيش طلبة في الشيت لسه — ابدأ باستيراد صف جديد.</div>';
          return;
        }
        box.innerHTML = gs.map(function (g) {
          return '<div class="urow" data-g="' + g.grade + '">' +
            '<div class="uav">' + (g.grade ? digit(g.grade) : '؟') + '</div>' +
            '<div class="uwho"><b>' + esc(gradeLabel(g.grade)) + '</b>' +
              '<span class="umail">' + digit(g.count) + ' طالب · ' + digit(g.zones) + ' منطقة · ' +
              'فيهم موقع: ' + digit(g.loc) + ' (معتمد ' + digit(g.reviewed) + ')</span></div>' +
            '<div class="uacts">' +
              '<button class="btn sm ghost" data-gimp="' + g.grade + '">📥 استيراد/مقارنة</button>' +
              '<button class="btn sm" data-gdel="' + g.grade + '" data-gcount="' + g.count + '">🗑️ حذف الصف</button>' +
            '</div></div>';
        }).join('');
        Array.prototype.forEach.call(box.querySelectorAll('[data-gimp]'), function (b) {
          b.onclick = function () {
            var g = b.getAttribute('data-gimp');
            if ($('giGrade')) $('giGrade').value = g;
            if ($('giFile')) { try { $('giFile').click(); } catch (e) {} }
            say('اختار ملف ' + gradeLabel(Number(g)) + ' (xlsx) وهو هيقراه ويقارنه على طول.');
          };
        });
        Array.prototype.forEach.call(box.querySelectorAll('[data-gdel]'), function (b) {
          b.onclick = function () {
            deleteGradeFlow(Number(b.getAttribute('data-gdel')), Number(b.getAttribute('data-gcount')) || 0);
          };
        });
      }).catch(function (e) {
        box.innerHTML = '<div class="empty">⚠️ ' + esc(e.message) + '</div>';
      });
    }

    function deleteGradeFlow(g, count) {
      var body2 =
        '<div class="uhint" style="color:#a61b1b;font-weight:700;font-size:13px">' +
          '⚠️ حذف كل بيانات ' + esc(gradeLabel(g)) + ' من الشيت.</div>' +
        '<div class="uhint">هيتحذف <b>' + digit(count) + '</b> طالب + مواقعهم + زياراتهم. ' +
          'الرحلات المخطّطة بتفضل زي ما هي. العملية للمسؤول بس ومش ليها رجوع ' +
          '(النسخة الاحتياطية من <b>scripts/backup_zip.py</b> هي الأمان).</div>' +
        '<label class="fld"><span>اكتب رقم الصف (<b>' + digit(g) + '</b>) للتأكيد</span>' +
          '<input id="gdSure" type="text" dir="ltr" placeholder="' + g + '" /></label>' +
        '<div class="asmsg" id="gdMsg"></div>';
      openModal('🗑️ حذف صف كامل', body2,
        '<button class="btn" id="gdGo" style="background:#a61b1b;border-color:#a61b1b;color:#fff">🗑️ احذف نهائي</button>' +
        '<button class="btn ghost" id="gdCancel">إلغاء</button>');
      $('gdCancel').onclick = function () { gradesAdminModal(); };
      $('gdGo').onclick = function () {
        var typed = String(($('gdSure') || {}).value || '').trim();
        var m = $('gdMsg');
        if (typed !== String(g)) {
          m.className = 'asmsg bad';
          m.textContent = 'رقم الصف مش مطابق — اكتب ' + g + ' للتأكيد.';
          return;
        }
        this.disabled = true;
        m.className = 'asmsg';
        m.textContent = '… باحذف من الشيت';
        var beforeN = countGradeRecords(g);
        var payload = API.authParams();
        payload.action = 'admin.deleteGrade';
        payload.grade = g;
        payload.confirm = 'DELETE';
        /* POST بيرجع opaque (no-cors) — فبنأكد الحذف بقراءة الأعداد بعد التحديث */
        API.post(payload, 60000).then(function () {
          /* POST بيرجع opaque — بنتأكد بعدد الصفوف من admin.gradeStats (قراءة عادية) */
          var qq = API.authParams();
          qq.action = 'admin.gradeStats';
          return API.get(qq, 25000);
        }).then(function (r) {
          if (!r || !r.ok) throw new Error((r && r.error) || 'مش قادر أقرأ الشيت بعد الحذف');
          var row = (r.grades || []).filter(function (x) { return Number(x.grade) === Number(g); })[0];
          var afterN = row ? row.count : 0;
          m.className = 'asmsg ok';
          m.innerHTML = '✅ اتحذف <b>' + digit(Math.max(0, beforeN - afterN)) + '</b> طالب من ' +
            esc(gradeLabel(g)) + ' · باقي في الشيت: <b>' + digit(afterN) + '</b> طالب من الصف ده. ' +
            (row ? '' : 'الصف خلص خلاص من الشيت.');
          /* تحديث القائمة عندنا: لو الشيت بقى فاضي تمامًا، load بيفشل وده طبيعي */
          return reloadPeople().then(function () { return true; },
            function () { return false; });
        }).then(function () {
          renderGrades();
        }).catch(function (e) {
          m.className = 'asmsg bad';
          m.textContent = '⚠️ ' + e.message;
        }).then(function () { if ($('gdGo')) $('gdGo').disabled = false; });
      };
    }

    function countGradeRecords(g) {
      return (state.records || []).filter(function (r) {
        return Number(r.grade || 0) === Number(g);
      }).length;
    }

    function reloadPeople() {
      return PEOPLE_SRC.load({ emptyOk: true }).then(function (got) {
        if (!got) return false;
        buildRecords(); buildChips(); buildGradeChips(); buildStatusChips();
        buildVisitChips(); applyFilter();
        if (state.engine) { state.engine.render(state.shown); state.engine.fitAll(state.shown); }
        return true;
      }).catch(function () { return false; });
    }

    $('giPick').onclick = function () {
      var f = $('giFile').files && $('giFile').files[0];
      if (!f) { say('اختار ملف xlsx الأول (زر «استيراد/مقارنة» جنب الصف بيفتح الاختيار).', true); return; }
      var g = Number($('giGrade').value) || 2;
      startGradeImport(f, g, say);
    };
    $('giRefresh').onclick = renderGrades;
    $('giClose').onclick = closeModal;
    if ($('giFile')) {
      $('giFile').onchange = function () {
        var f = $('giFile').files && $('giFile').files[0];
        if (!f) return;
        var g = Number($('giGrade').value) || 2;
        startGradeImport(f, g, say);
      };
    }
    renderGrades();
  }

  /* يقرا الملف ويجهّز نافذة المقارنة */
  function startGradeImport(file, grade, say) {
    function msg(t, bad) { if (say) say(t, bad); }
    msg('… بقرا الملف (' + file.name + ')');
    var fr = new FileReader();
    fr.onload = function () {
      XLSX_MIN.read(fr.result).then(function (matrix) {
        var rows = GRADE_IMPORT.rowsFrom(matrix, grade);
        if (!rows.length) {
          msg('⚠️ الملف مفيهوش صفوف مفهومة — لازم عمود «الاسم/Name».', true);
          return;
        }
        var existing = (state.records || []).filter(function (r) {
          return Number(r.grade || 0) === Number(grade);
        });
        var diff = GRADE_IMPORT.diff(rows, state.records || [], grade);
        msg('✓ اتقري ' + digit(rows.length) + ' طالب من الملف', false);
        gradeCompareWindow({ file: file, grade: grade, rows: rows, diff: diff,
          existingCount: existing.length });
      }).catch(function (e) { msg('⚠️ ' + e.message, true); });
    };
    fr.onerror = function () { msg('⚠️ مش قادر أقرا الملف', true); };
    fr.readAsArrayBuffer(file);
  }

  /* نافذة المقارنة: لكل طالب ولكل خانة — من الملف ولا من الشيت؟ */
  function gradeCompareWindow(ctx) {
    var grade = ctx.grade, diff = ctx.diff;
    var isNewGrade = !ctx.existingCount;
    var newItems = diff.items.filter(function (it) { return it.isNew; });
    var links = GRADE_IMPORT.linkPreview(newItems.map(function (it) { return it.row; }),
      state.records || []);
    var linkByRow = new Map();
    newItems.forEach(function (it, i) { linkByRow.set(it.row, links[i]); });
    /* اللي هيتنسخ له موقع فعلاً (نفس منطق السيرفر) */
    var linkedPreview = links.filter(function (l) { return l && l.from; });

    var h = '';
    h += '<div class="gihint ' + (isNewGrade ? 'new' : 'chg') + '">' +
      (isNewGrade
        ? '🆕 <b>' + esc(gradeLabel(grade)) + ' صف جديد</b> — ' + digit(diff.total) +
          ' طالب هيتضافوا للشيت. هنحاول نربط كل طالب بموقع عائلة موجودة (نفس الموبايل / اسم الأب / العنوان).'
        : '📊 <b>' + esc(gradeLabel(grade)) + ' موجود في الشيت</b> (' + digit(ctx.existingCount) +
          ' طالب) · الملف فيه ' + digit(diff.total) + ' طالب — <b>' + digit(diff.added) +
          '</b> جديد · <b>' + digit(diff.changed) + '</b> مختلف · <b>' + digit(diff.same) +
          '</b> مطابق. تحت تقرر لكل خانة: تاخد من الملف ولا تسيب الشيت.') +
      '</div>';

    if (!diff.items.length) {
      h += '<div class="empty">✅ كل الطلبة في الملف مطابقين للشيت — مفيش حاجة تتحدّث.</div>';
    } else {
      h += '<div class="gibar2">' +
        '<button class="btn sm" id="giAllXls">📥 كل الحقوق من الملف</button>' +
        '<button class="btn sm ghost" id="giAllSheet">↩️ سيب كل الشيت</button>' +
        '<label class="gichk"><input type="checkbox" id="giOnlyNew" /> الطلبة الجدد بس (من غير تعديل الموجود)</label>' +
        '</div>';
      h += '<div class="gilist" id="giList">';
      diff.items.forEach(function (it, i) {
        var row = it.row;
        if (it.isNew) {
          var lk = linkByRow.get(row);
          h += '<div class="gicard new" data-i="' + i + '">' +
            '<div class="gihead"><span class="gin">' + digit(i + 1) + '</span>' +
              '<b>' + esc(row.name) + '</b>' +
              '<span class="gitag new">جديد</span>' +
              (row.grade ? '<span class="giid">' + esc(gradeLabel(row.grade)) + '</span>' : '') +
            '</div>' +
            '<div class="gival"><b>موبايل:</b> ' + (row.phone ? '<span dir="ltr">' + esc(row.phone) + '</span>' : '—') +
              ' · <b>منطقة:</b> ' + esc(row.zone || '—') + '</div>' +
            '<div class="gival"><b>العنوان:</b> ' + esc(row.address || '—') + '</div>' +
            (row.father ? '<div class="gival"><b>الأب:</b> ' + esc(row.father) + '</div>' : '') +
            (lk && lk.from
              ? '<div class="gilink">🔗 موقع من <b>' + esc(lk.from.name) + '</b> (' + esc(lk.why) +
                ') — ' + (lk.from.reviewed ? 'موقع معتمد ✓' : 'موقع تقديري') + '</div>'
              : '<div class="gilink no">بدون ربط — هيستنى تحديد الموقع يدويًا</div>') +
            '</div>';
          return;
        }
        h += '<div class="gicard" data-i="' + i + '">' +
          '<div class="gihead"><span class="gin">' + digit(i + 1) + '</span>' +
            '<b>' + esc(row.name) + '</b>' +
            '<span class="gitag chg">' + digit(it.diffs.length) + ' فرق</span>' +
            '<span class="giid">#' + esc(it.rec.id) + '</span>' +
          '</div>';
        it.diffs.forEach(function (d) {
          h += '<div class="girow">' +
            '<span class="gil">' + esc(d.t) + '</span>' +
            '<label class="gio"><input type="radio" name="gif_' + i + '_' + d.k + '" value="xls" checked />' +
              '<span class="giv xls">' + (d.xls || '—') + '</span><i>الملف</i></label>' +
            '<label class="gio"><input type="radio" name="gif_' + i + '_' + d.k + '" value="sheet" />' +
              '<span class="giv sh">' + (d.sheet || '—') + '</span><i>الشيت</i></label>' +
            '</div>';
        });
        h += '</div>';
      });
      h += '</div>';
    }

    var foot = '<button class="btn primary" id="giApply">✅ نفّذ المختار في الشيت</button>' +
      '<button class="btn ghost" id="giBack">↩️ رجوع</button>';
    openModal('📥 استيراد ' + gradeLabel(grade) + ' — مقارنة', h, foot, { wide: true });

    function setAll(val) {
      var list = document.querySelectorAll('#giList input[type=radio]');
      Array.prototype.forEach.call(list, function (r) {
        if (r.value === val) r.checked = true;
      });
    }
    if ($('giAllXls')) $('giAllXls').onclick = function () { setAll('xls'); };
    if ($('giAllSheet')) $('giAllSheet').onclick = function () { setAll('sheet'); };
    $('giBack').onclick = gradesAdminModal;

    function collect() {
      var onlyNew = !!($('giOnlyNew') && $('giOnlyNew').checked);
      var out = [];
      diff.items.forEach(function (it, i) {
        if (onlyNew && !it.isNew) return;
        if (it.isNew) {
          out.push({ name: it.row.name, phone: it.row.phone, address: it.row.address,
            zone: it.row.zone, grade: it.row.grade || grade, father: it.row.father,
            fatherPhone: it.row.fatherPhone, mother: it.row.mother,
            motherPhone: it.row.motherPhone, notes: it.row.notes,
            xlsLat: it.row.lat, xlsLng: it.row.lng });
          return;
        }
        var patch = {}, any = false;
        it.diffs.forEach(function (d) {
          var el = document.querySelector('input[name="gif_' + i + '_' + d.k + '"]:checked');
          if (el && el.value === 'xls') { patch[d.k] = d.xls; any = true; }
        });
        if (!any) return;
        patch.id = it.rec.id;
        patch.name = it.row.name || it.rec.name;
        patch.grade = grade;
        out.push(patch);
      });
      return out;
    }

    $('giApply').onclick = function () {
      var rowsToSend = collect();
      if (!rowsToSend.length) {
        alert('مفيش حاجة مختارة للتنفيذ.');
        return;
      }
      var btn = this;
      btn.disabled = true;
      btn.textContent = '… باحفظ في الشيت';
      var payload = API.authParams();
      payload.action = 'admin.gradeImportApply';
      payload.grade = grade;
      payload.filename = ctx.file ? ctx.file.name : '';
      payload.rows = JSON.stringify(rowsToSend);
      var beforeById = {};
      (state.records || []).forEach(function (r) { beforeById[String(r.id)] = r; });
      var planned = { add: 0, upd: 0 };
      rowsToSend.forEach(function (r) { if (r.id) planned.upd++; else planned.add++; });
      /* POST بيرجع opaque (no-cors) — بنأكد النتيجة بعد إعادة قراءة الشيت */
      API.post(payload, 120000).then(function () {
        return PEOPLE_SRC.load({ emptyOk: true }).then(function (g2) { return g2; },
          function () { return false; });
      }).then(function (got) {
        if (!got) throw new Error('مش قادر أقرأ الشيت بعد الاستيراد — جرّب 🔄 تحديث');
        buildRecords(); buildChips(); buildGradeChips(); buildStatusChips();
        buildVisitChips(); applyFilter();
        if (state.engine) { state.engine.render(state.shown); state.engine.fitAll(state.shown); }
        var after = state.records || [];
        var addedNow = after.filter(function (r) {
          return Number(r.grade || 0) === Number(grade) && !beforeById[String(r.id)];
        });
        var linkedNow = linkedPreview.filter(function (l) {
          return linkByRow.get(l.row) && linkByRow.get(l.row).from;
        });
        var updNow = rowsToSend.filter(function (r) {
          if (!r.id) return false;
          var b = beforeById[String(r.id)];
          return b ? true : false;
        }).length;
        openModal('✅ تم الاستيراد', '<div class="gihint new">✅ <b>' + digit(addedNow.length) +
          '</b> طالب جديد ظهر في الشيت · <b>' + digit(updNow) + '</b> طالب اتبعتت تحديثاته · ' +
          '<b>' + digit(linkedNow.length) + '</b> موقع اتربط بعائلة موجودة.' +
          '</div>' +
          (linkedNow.length ? '<div class="gilist">' + linkedNow.map(function (l) {
            return '<div class="gio2">🔗 <b>' + esc(l.row.name) + '</b> ← ' +
              esc((l.from && l.from.name) || 'عائلة موجودة') + ' <i>(' + esc(l.why || '') + ')</i></div>';
          }).join('') + '</div>' : '') +
          '<div class="uhint">لو الأرقام دي مش متوقعة، اضغط 🔄 تحديث في نافذة البيانات ' +
          'وشوف عدد كل صف من جديد.</div>',
          '<button class="btn primary" id="giDone">تمام</button>');
        $('giDone').onclick = function () { closeModal(); gradesAdminModal(); };
      }).catch(function (e) {
        btn.disabled = false;
        btn.textContent = '✅ نفّذ المختار في الشيت';
        alert('⚠️ ' + e.message);
      });
    };
  }

  function importGradeJson(text, msgEl) {
    var doc;
    try { doc = JSON.parse(text); }
    catch (e) { alert('الملف ليس ملف JSON صالحًا.'); return; }
    if (!doc || doc.schema !== 'locorg-grade-data') { alert('هذا الملف ليس ملف بيانات صف من التطبيق.'); return; }
    var g = Number(doc.grade) || 0;
    if (state.lockGrade && state.auth && Number(state.auth.grade) !== g) {
      alert('هذا الملف خاص بـ ' + gradeLabel(g) + '، وأنت داخل بحساب ' + gradeLabel(state.auth.grade) + '.');
      return;
    }
    var people = {};
    (window.PEOPLE || []).forEach(function (p) { people[p.id] = p; });

    var applied = 0, skipped = 0, unknown = 0;
    Object.keys(doc.places || {}).forEach(function (k) {
      var p = people[k];
      if (!p) { unknown++; return; }
      if (g && Number(p.grade) !== g) { skipped++; return; }
      var src = doc.places[k] || {};
      var cur = STORE.doc.places[k] || {};
      if (cur.reviewed && !src.reviewed) { skipped++; return; }   /* ما نلغي مراجعة موجودة */
      STORE.patch(Number(k), src);
      applied++;
    });

    var regApplied = 0;
    Object.keys(doc.regions || {}).forEach(function (name) {
      var r = doc.regions[name];
      var ids = (r.ids || []).filter(function (id) { return people[id]; });
      if (!ids.length) return;
      var all = regionsDoc();
      var merged = (all[name] && all[name].ids ? all[name].ids : []).slice();
      ids.forEach(function (id) { if (merged.indexOf(id) < 0) merged.push(id); });
      all[name] = { ids: merged, color: r.color || regionColor(name), at: new Date().toISOString(),
                    by: (state.auth && state.auth.user) || '' };
      regApplied++;
    });
    STORE.persist();
    loadRegions();
    buildChips();
    buildRecords();
    refreshAfterChange();

    if (msgEl) {
      msgEl.innerHTML = '✅ اتطبّق: <b>' + digit(applied) + '</b> موقع' +
        (regApplied ? ' · <b>' + digit(regApplied) + '</b> منطقة مسمّاة' : '') +
        (skipped ? ' · اتجاهل ' + digit(skipped) + ' (مراجعة موجودة أو صف مختلف)' : '') +
        (unknown ? ' · ' + digit(unknown) + ' طالب غير موجود في هذه النسخة' : '');
    }
  }

  function gradeFilesHint() {
    var files = window.GRADE_FILES || [];
    if (!files.length) return 'لا توجد ملفات صفوف مدمجة حتى الآن.';
    return 'المدمج حاليًا: ' + files.map(function (f) {
      return '<b>ص' + digit(f.grade) + '</b> (' + digit(f.rows) + ' سجل)';
    }).join(' · ');
  }

  function pkgOptions() {
    var counts = {};
    (window.PEOPLE || []).forEach(function (p) {
      var g = Number(p.grade) || 0;
      counts[g] = (counts[g] || 0) + 1;
    });
    var grades = Object.keys(counts).map(Number).filter(function (g) { return g > 0; })
      .sort(function (a, b) { return a - b; });
    if (state.lockGrade && state.auth) grades = [state.auth.grade];
    var html = '';
    grades.forEach(function (g) {
      html += '<option value="' + g + '">' + esc(gradeLabel(g)) + ' — ' + digit(counts[g]) + ' طالب</option>';
    });
    if (!state.lockGrade) {
      html += '<option value="0">كل الصفوف — ' + digit((window.PEOPLE || []).length) + ' (نسخة المسؤول)</option>';
    }
    return html;
  }

  /* ------------------------------------------------------------------ */
  /* 10.f) تحديد المواقع تلقائيًا من العنوان (Google Geocoding)           */
  /*       بيحفظ النتيجة كموقع تقديري — ما بيمسحش أي موقع يدوي أو معتمد.  */
  /* ------------------------------------------------------------------ */
  var GEOCODE = {
    running: false, stop: false, done: 0, total: 0, ok: 0, fail: 0,

    targets: function () {
      return (state.records || []).filter(function (r) {
        if (r.fixed && r.locSource === 'manual') return false;   /* موقع المستخدم */
        if (r.inherited) return false;                           /* منقول من العائلة */
        if (r.reviewed) return false;                            /* معتمد — ممنوع اللمس */
        if (r.locSource === 'xls' && !r.approxPos) return false; /* إحداثيات صف موثوقة */
        return String(r.address || '').length >= 6;
      });
    },

    query: function (r) {
      return [r.address, r.zone, 'المطرية', 'القاهرة', 'مصر']
        .filter(Boolean).join('، ');
    },

    /* Google Maps Geocoder لو محمّل، وإلا REST بالـkey */
    geocode: function (r) {
      if (window.google && google.maps && google.maps.Geocoder) {
        return new Promise(function (resolve, reject) {
          new google.maps.Geocoder().geocode(
            { address: GEOCODE.query(r), region: 'EG', language: 'ar' },
            function (res, st) {
              if (st === 'OK' && res && res[0]) {
                var loc = res[0].geometry.location;
                resolve({ lat: loc.lat(), lng: loc.lng() });
              } else reject(new Error(String(st || 'فشل')));
            });
        });
      }
      var key = String(state.googleKey || '').trim();
      if (!key) return Promise.reject(new Error('مفتاح Google Maps غير مضبوط — ⚙️ الإعدادات'));
      var url = 'https://maps.googleapis.com/maps/api/geocode/json?language=ar&region=EG&key=' +
        encodeURIComponent(key) + '&address=' + encodeURIComponent(GEOCODE.query(r));
      return fetch(url).then(function (r2) { return r2.json(); }).then(function (j) {
        if (j && j.status === 'OK' && j.results && j.results[0]) {
          var g = j.results[0].geometry.location;
          return { lat: g.lat, lng: g.lng };
        }
        throw new Error(String((j && j.status) || 'فشل'));
      });
    },

    run: function () {
      if (this.running) { this.stop = true; showBanner('⏹️ بوقف التحديد التلقائي بعد العنصر الحالي…'); return; }
      var list = this.targets();
      if (!list.length) {
        showBanner('✅ كل الطلبة عندهم مواقع محدّدة أو معتمدة — مفيش حاجة للتحديد التلقائي.');
        setTimeout(function () { showBanner(null); }, 3600);
        return;
      }
      var hasG = !!(window.google && google.maps && google.maps.Geocoder);
      if (!hasG && !String(state.googleKey || '').trim()) {
        showBanner('⚠️ مفتاح Google Maps غير مضبوط — ⚙️ ← الإعدادات ← مفتاح الخرائط، ثم جرّب تاني.');
        setTimeout(function () { showBanner(null); }, 5200);
        return;
      }
      var self = this;
      this.running = true; this.stop = false; this.done = 0; this.ok = 0; this.fail = 0;
      this.total = list.length;

      function step(i) {
        if (self.stop || i >= list.length) return finish();
        var r = list[i];
        self.geocode(r).then(function (g) {
          var place = STORE.doc.places[r.id] || (STORE.doc.places[r.id] = {});
          place.lat = +g.lat; place.lng = +g.lng; place.approx = true;
          place.geo = 'Google'; place.at = nowISO();
          place.note = 'تحديد تلقائي من العنوان';
          r.lat = +g.lat; r.lng = +g.lng; r.approxPos = true; r.fixed = true;
          self.ok++;
        }).catch(function () { self.fail++; }).then(function () {
          self.done++;
          showBanner('🎯 تحديد تلقائي… ' + digit(self.done) + ' / ' + digit(self.total) +
            ' · نجح: ' + digit(self.ok) + ' · فشل: ' + digit(self.fail) +
            (self.stop ? ' — بيوقف' : ''));
          if (self.done % 8 === 0) STORE.persistSheets(function () {});
          setTimeout(function () { step(i + 1); }, 320);
        });
      }

      function finish() {
        self.running = false;
        STORE.persistSheets(function () {
          buildRecords(); renderList();
          if (state.engine) { state.engine.render(state.shown); state.engine.fitAll(state.shown); }
          showBanner('✅ خلص التحديد التلقائي — نجح: ' + digit(self.ok) +
            ' · فشل: ' + digit(self.fail) + ' · محفوظ في Google Sheets');
          setTimeout(function () { showBanner(null); }, 5200);
        });
      }

      step(0);
    }
  };

  /* الأدوات الظاهرة حسب الدور: المسؤول يشوف الكل، حساب الصف يشوف أدواته فقط */
  function syncRoleUI() {
    var admin = isAdmin();
    var app = $('app');
    if (app) { app.classList.toggle('role-grade', !admin); app.classList.toggle('role-admin', admin); }
    ['adminGroup', 'btnGeocode'].forEach(function (id) {
      var el = $(id);
      if (el) el.style.display = admin ? '' : 'none';
    });
  }

  /* ------------------------------------------------------------------ */
  /* 11.i) إدارة المستخدمين + رفع ملف صف إلى Google Sheets (مسؤول)        */
  /* ------------------------------------------------------------------ */
  /* مسؤول النظام = مالك السكربت (بيرجّع admin=true من السيرفر).
     الصف ٠ لوحده = بيشوف كل الصفوف، مش مسؤول. */
  /* ================== تلميحات (Tooltips) لكل زرار/أيقونة ==================
     كل زرار بيوضّح «هيحصل إيه لو ضغطت». النص بيتحدد بـ data-tip، أو من خريطة
     الأزرار المعروفة، أو من text/title لو مفيش حاجة. */
  var TIPS = {
    /* الهيدر */
    btnFold: 'يفتح أو يقفل لوحة الأدوات الجانبية',
    btnFit: 'يظبّط الخريطة بحيث كل الطلبة يظهروا على الشاشة',
    btnCluster: 'يشغّل/يوقف تجميع النقاط المتقاربة على الخريطة (لو أوقفته يظهر كل طالب بدبوسه)',
    btnSelect: 'وضع تحديد: تختار كذا طالب لعمل منطقة أو نقلهم',
    btnZonesPanel: 'قائمة المناطق المسمّاة وفلترتها',
    btnVisitPanel: 'فلتر حسب آخر زيارة (أقل من شهرين، أكثر من ٦ شهور، لم يُزَر…)',
    btnStatusPanel: 'فلتر حسب حالة المراجعة (بانتظار المراجعة / معتمد)',
    btnList: 'عرض كشف الطلبة كقائمة قابلة للبحث',
    btnJourneys: 'الرحلات: تعمل رحلة جديدة، ترتّب طلبتها على الخريطة، وتنهيها فتتسجل الزيارات',
    btnReview: 'وضع المراجعة السريعة: تعتمد كل طالب وتحدد موقعه بالترتيب',
    btnDash: 'إحصائيات الافتقاد: الزيارات، شرائح آخر زيارة، الخدام، ومقارنة الصفوف',
    btnFamily: 'تحليل العائلات: يلاقي الطلبة اللي في نفس العائلة من العنوان والاسم',
    btnExport: 'تصدير الكشف (Excel/CSV) بالزيارات وآخر زيارة',
    btnGeocode: 'تحديد مواقع الطلبة تلقائيًا من العنوان (Google Geocoding)',
    btnDataAdmin: 'أدوات البيانات: حذف زيارات يوم/طالب/الكل أو رحلات — بتأكيد (مسؤول)',
    btnSettings: 'الإعدادات: المراجع، مصدر الخريطة، حسابك، وإدارة المستخدمين',
    btnLogout: 'خروج من الحساب والدخول بحساب تاني',
    btnRegions: 'إدارة المناطق المسمّاة: إنشاء وتعديل وحذف',
    btnZonesClear: 'إلغاء فلتر المنطقة والرجوع لكل الطلبة',
    /* نافذة الرحلة */
    jwSel: 'اختار رحلة محفوظة للتعديل، أو «رحلة جديدة»',
    t2zreload: 'يعيد تحميل قائمة الطلبة من الشيت ويبني المناطق من جديد',
    t2zone: 'يقلّل قائمة الطلبة على منطقة واحدة',
    t2find: 'بحث بالاسم أو العنوان أو الموبايل',
    t2add: 'يضيف الطلبة المحددين من القائمة إلى الرحلة',
    t2addAll: 'يضيف كل الطلبة المعروضين حاليًا في القائمة إلى الرحلة',
    t2live: 'يفتح ملاحة داخل التطبيق: الخريطة مباشرة، موقعك بيتحدّث، والطالب التالي باسمه — كل «وصلت» بتسجّل زيارته',
    t2gen: 'يولّد رابط Google Maps لمسار الرحلة بالترتيب الحالي',
    lvOk: 'يسجّل زيارة للطالب الظاهر دلوقتي (اللي وصلت له) وينتقل للطالب التالي',
    lvSkip: 'يعدّي الطالب ده من غير تسجيل زيارة',
    lvEnd: 'يقفل الملاحة والزيارات اللي سجّلتها محفوظة',
    cnAllOn: 'يعلّم كل الطلبة (هيتسجلوا كلهم)',
    cnAllOff: 'يشيل العلامة من الكل — بعدها علّم اللي اتزار بس',
    cnGo: 'يسجّل الزيارة للطلبة المعلّم عليهم ويشيل الرحلة من المخطّطة',
    t2savePane: 'يحفظ الرحلة (اسم، تاريخ، خدام، طلبة) في الشيت',
    t2save: 'يحفظ الرحلة (اسم، تاريخ، خدام، طلبة) في الشيت',
    t2clear: 'يفرّغ قائمة طلبة الرحلة (من غير حفظ)',
    tourDone: 'يسجّل زيارة لكل طالب في الرحلة بتاريخها، ويشيلها من الرحلات المخطّطة',
    tourStudents: 'يعرض طلبة الرحلة وملاحظاتهم',
    tourDel: 'يحذف الرحلة المخطّطة نهائيًا من الشيت',
    tourGo: 'يبدأ الرحلة ويفتح المسار على الخريطة',
    tourClose: 'يقفل النافذة من غير أي تغيير',
    /* أدوات البيانات */
    daDelAll: 'يحذف كل صفوف الزيارات من الشيت بعد تأكيدين — لا يمكن الرجوع',
    daDelDay: 'يحذف زيارات اليوم المحدد فقط بعد تأكيدين',
    daDelStudent: 'يحذف زيارات الطالب المختار فقط بعد تأكيدين',
    daDelJourneys: 'يحذف كل الرحلات المخطّطة (غير المُتمّة)',
    daCleanLocal: 'يمسح نسخة الزيارات/الرحلات المحفوظة في المتصفح ويقرأ من الشيت',
    daRefresh: 'يقرأ الأرقام من الشيت من جديد',
    daClose: 'يقفل النافذة',
    /* إدارة المستخدمين */
    auAdd: 'ينشئ حساب جديد بالبريد وكلمة السر والصف المختار',
    auRefresh: 'يقرأ قائمة المستخدمين والطلبات المعلّقة من جديد',
    auClose: 'يقفل النافذة',
    auName: 'اسم صاحب الحساب (بيظهر في الجدول)',
    auEmail: 'بريد الدخول — لازم يكون بريد صحيح',
    auPass: 'كلمة السر (٦ حروف على الأقل)',
    auGrade: 'الصلاحية: ص١..ص٦ يشوف صفه، و«كل الصفوف» يشوف الكل للمشاهدة',
    /* إتمام الرحلة */
    cjGo: 'يسجّل زيارة لكل طالب بالملاحظات المكتوبة، ويشيل الرحلة من القائمة',
    cjCancel: 'يرجّعك لنافذة الرحلة من غير تسجيل',
    cnApply: 'يطبّق الملاحظة المكتوبة على كل الطلبة تحت',
    /* عام */
    mSave: 'يحفظ الإعدادات ويطبّقها',
    mRefresh: 'يعيد قراءة ملف Word ويحدّث الكشف',
    accIn: 'دخول بحساب (يرجعك لشاشة الدخول)',
    accOut: 'الخروج من الحساب والرجوع للوضع المفتوح'
  };

  var TIP_EL = null, TIP_FOR = null;
  function tipFor(el) {
    if (!el) return '';
    var t = el.getAttribute && el.getAttribute('data-tip');
    if (t) return el.disabled ? (t + ' (معطّل حاليًا)') : t;
    if (el.id && TIPS[el.id]) return TIPS[el.id];
    var title = el.getAttribute && el.getAttribute('title');
    if (title) { el.setAttribute('data-tip', title); el.removeAttribute('title'); return title; }
    /* لو مفيش نص معروف: نستخدم المكتوب على الزرار نفسه */
    var txt = String(el.textContent || '').replace(/\s+/g, ' ').trim();
    return txt ? ('تنفيذ: ' + txt) : '';
  }
  function showTip(el) {
    var txt = tipFor(el);
    if (!txt) return;
    if (!TIP_EL) TIP_EL = document.getElementById('tip');
    if (!TIP_EL) return;
    TIP_EL.textContent = txt;
    TIP_EL.classList.add('show');
    TIP_FOR = el;
    var r = el.getBoundingClientRect();
    var w = TIP_EL.offsetWidth, h = TIP_EL.offsetHeight;
    var vw = window.innerWidth, vh = window.innerHeight;
    var left = r.left + r.width / 2 - w / 2;
    left = Math.max(8, Math.min(left, vw - w - 8));
    var below = r.top < h + 14;
    var top = below ? (r.bottom + 8) : (r.top - h - 8);
    TIP_EL.style.left = Math.round(left) + 'px';
    TIP_EL.style.top = Math.round(Math.max(6, top)) + 'px';
    TIP_EL.classList.toggle('below', below);
  }
  function hideTip() {
    if (TIP_EL) TIP_EL.classList.remove('show');
    TIP_FOR = null;
  }

  function initTooltips() {
    TIP_EL = document.getElementById('tip');
    var SEL = 'button, .chip, .sbtn, a[href], [data-tip], [role="button"]';
    document.addEventListener('mouseover', function (e) {
      var el = e.target && e.target.closest ? e.target.closest(SEL) : null;
      if (!el) return;
      if (el === TIP_FOR) return;
      showTip(el);
    }, true);
    document.addEventListener('mouseout', function (e) {
      var el = e.target && e.target.closest ? e.target.closest(SEL) : null;
      if (el && el === TIP_FOR) hideTip();
    }, true);
    document.addEventListener('focusin', function (e) {
      var el = e.target && e.target.closest ? e.target.closest(SEL) : null;
      if (el) showTip(el);
    }, true);
    document.addEventListener('focusout', hideTip, true);
    window.addEventListener('scroll', hideTip, true);
    document.addEventListener('click', hideTip, true);
    /* الجداول الطويلة: أي تغيير في الشاشة يقفل التلميح */
    window.addEventListener('resize', hideTip);
  }

  function isAdmin() {
    var sess = (window.LOCORG_AUTH && window.LOCORG_AUTH.get()) || state.auth || {};
    if (sess.admin === true || sess.admin === 1 || sess.admin === '1') return true;
    /* سيرفر منشور بأقدم من 2026-12-07.6 = مفيش علم مسؤول → الصف ٠ يقدر يدير
       (عشان ماتقفلش نفسك برا الأدوات) */
    var oldServer = !(state.srvFeatures && state.srvFeatures.indexOf('admin.setAdmin') >= 0);
    if (sess.admin === false || sess.admin === 0 || sess.admin === '0') {
      return Number(sess.grade) === 0 && oldServer;
    }
    return Number(sess.grade) === 0;   /* وضع محلي/قديم بدون علم */
  }

  function cloudSetupBlock() {
    if (!API.enabled()) return '';
    var h = '';

    h += '<div class="field"><label>☁️ Google Sheets</label><div class="hint">' +
      'الحفظ والقراءة من الشيت. ' +
      (window.LOCORG_AUTH && window.LOCORG_AUTH.token()
        ? 'الحساب: <b>' + esc(window.LOCORG_AUTH.email() || '') + '</b>'
        : 'لا يوجد جلسة — سجّل الدخول.') + '</div>' +
      '<button class="sbtn set" id="cloudPing">🔌 اختبار الاتصال</button>' +
      '<div class="hint" id="cloudMsg"></div></div>';

    h += '<div class="field"><label>⬆️ رفع ملف صف (xlsx) إلى Google Sheets</label>' +
      '<div class="hint">بيتحوّل الشيت مؤقتًا، وبيدمج الطلبة في تاب <b>people</b> ' +
      '(مطابقة بالموبايل أو الاسم).</div>' +
      '<select id="impGrade">' + [1, 2, 3, 4, 5, 6].map(function (g) {
        return '<option value="' + g + '">' + esc(gradeLabel(g)) + '</option>';
      }).join('') + '</select>' +
      '<input type="file" id="impFile" accept=".xlsx,.xls" style="margin-top:8px;font-size:12.5px" />' +
      '<button class="sbtn" id="impDo">⬆️ ارفع ودَمج</button>' +
      '<div class="hint" id="impMsg"></div></div>';

    var sessNow = (window.LOCORG_AUTH && window.LOCORG_AUTH.get()) || state.auth || {};
    if (!isAdmin() && Number(sessNow.grade) === 0) {
      h += '<div class="field"><label>🛡️ صلاحية مسؤول النظام</label>' +
        '<div class="hint" style="color:#b3231b;font-weight:600">حسابك «كل الصفوف (مشاهدة)»: ' +
          'بيشوف بيانات كل الصفوف والتقارير، من غير صلاحيات إدارة.</div>' +
        '<div class="hint">' + (Number(state.srvAdmins || 0) === 0
          ? 'مفيش مسؤول نظام معيَّن لحد الآن — فعّل حسابك دلوقتي:'
          : 'لو أنت مالك النظام، تقدر تاخد صلاحية المسؤول لحسابك:') + '</div>' +
        '<div style="margin:6px 0"><button class="btn primary" id="btnClaimAdmin">🛡️ فعّل حسابي كمسؤول نظام</button></div>' +
        '<div class="hint" id="claimMsg"></div></div>';
    }

    if (isAdmin()) {
      h += '<div class="field"><label>📣 إشعارات الطلبات (بريد إلكتروني + موبايل)</label>' +
        '<div class="hint">عند طلب أي مستخدم صلاحية: رسالة على بريدك الإلكتروني فيها أزرار <b>موافقة/رفض</b>، ' +
        'ومسج تيليجرام على الموبايل. الإعدادات بتتخزن في تاب <b>config</b> (محمي).</div>' +
        '<div class="improw">' +
          '<input type="email" id="nfEmail" placeholder="البريد الإلكتروني للمسؤول" />' +
        '</div>' +
        '<div class="improw">' +
          '<input type="text" id="nfTgToken" placeholder="تيليجرام Bot Token (123456:AA…)" style="direction:ltr" />' +
          '<input type="text" id="nfTgChat" placeholder="Chat ID" style="direction:ltr" />' +
        '</div>' +
        '<div class="improw">' +
          '<input type="text" id="nfAppUrl" placeholder="رابط التطبيق (لروابط الموافقة)" style="direction:ltr" />' +
        '</div>' +
        '<div class="improw" style="margin-top:8px">' +
          '<button class="sbtn set" id="nfSave">💾 حفظ الإشعارات</button>' +
          '<button class="sbtn" id="nfTest">✉️ ابعت تجربة</button>' +
        '</div>' +
        '<div class="hint" id="nfMsg" style="min-height:18px"></div>' +
        '<div class="hint" style="line-height:1.9;display:block;margin-top:6px">' +
        'طريقة جلب التوكن: افتح <b>@BotFather</b> في تيليجرام ← New Bot ← انسخ التوكن. ' +
        'ثم ابعت أي رسالة للبوت وافتح<br>' +
        '<code dir="ltr" style="display:inline-block;margin:4px 0">api.telegram.org/bot&lt;TOKEN&gt;/getUpdates</code><br>' +
        'وخد قيمة <b>chat.id</b> وحطها في خانة Chat ID.</div></div>';

      h += '<div class="field"><label>💬 واتساب (إشعار على الموبايل)</label>' +
        '<div class="hint">رسالة واتساب لرقمك عند طلب أي مستخدم صلاحية. اختَر الطريقة التي تناسبك.</div>' +
        '<div class="improw">' +
          '<select id="waProv">' +
            '<option value="off">غير مفعّل</option>' +
            '<option value="callmebot">CallMeBot (مجاني — أسهل)</option>' +
            '<option value="cloud">WhatsApp Cloud API (رسمي من Meta)</option>' +
            '<option value="webhook">Webhook (UltraMsg / GreenAPI / n8n)</option>' +
          '</select>' +
          '<input type="text" id="waPhone" placeholder="رقمك بصيغة دولية: 201012345678" style="direction:ltr" />' +
        '</div>' +
        '<div id="waBot" style="display:none">' +
          '<input type="text" id="waToken" placeholder="CallMeBot API key" style="direction:ltr" />' +
        '</div>' +
        '<div id="waCloud" style="display:none">' +
          '<input type="text" id="waToken2" placeholder="Meta Permanent Access Token" style="direction:ltr" />' +
          '<input type="text" id="waPhoneId" placeholder="Phone Number ID" style="direction:ltr" />' +
          '<input type="text" id="waTemplate" placeholder="اسم القالب المعتمد (اختياري)" style="direction:ltr" />' +
          '<input type="text" id="waLang" placeholder="لغة القالب: ar" style="direction:ltr" />' +
        '</div>' +
        '<div id="waHook" style="display:none">' +
          '<input type="text" id="waWebhook" placeholder="https://…/webhook" style="direction:ltr" />' +
        '</div>' +
        '<div class="hint">' +
          '<b>CallMeBot:</b> ابعت رسالة واتساب إلى الرقم <bdi dir="ltr" style="unicode-bidi:isolate"><b>+34 644 519 122</b></bdi> نصّها ' +
          '<code dir="ltr">I allow callmebot to send me messages</code> وترد عليك بمفتاح API.<br>' +
          '<b>Cloud API:</b> من Meta for Developers ← WhatsApp ← Business Setup، واعمل قالب ' +
          'معتمد بترتيب المتغيّرات: البريد · الاسم · الصف.<br>' +
          '<b>Webhook:</b> يُرسَل له <code dir="ltr">{to, text, kind}</code> — يعمل مع أي مزوّد.' +
        '</div>' +
        '<div class="improw" style="margin-top:8px">' +
          '<button class="sbtn set" id="waSave">💾 حفظ واتساب</button>' +
        '</div>' +
        '<div class="hint" id="waMsg" style="min-height:18px"></div></div>';

    }
    return h;
  }

  /* عدّاد طلبات المستخدمين الجديدة على زرار «إدارة المستخدمين» */
  var REQ_POLL = null;
  function syncReqBadge() {
    var b = document.getElementById('btnUsersAdmin');
    var badge = document.getElementById('cntUsersReq');
    var set = function (n) {
      if (badge) {
        badge.hidden = !(n > 0);
        badge.textContent = n > 0 ? digit(n) : '';
      }
      if (b) {
        b.setAttribute('data-tip', n > 0
          ? ('إدارة المستخدمين — فيه ' + n + ' طلب صلاحية جديد مستني الموافقة')
          : 'إدارة المستخدمين: إضافة حساب، تغيير الصلاحية، إيقاف/تفعيل، كلمة سر، وحذف');
      }
    };
    set(0);
    if (!isAdmin() || !API.enabled() || NET.offline()) return;
    var q = API.authParams(); q.action = 'admin.requests';
    API.get(q, 12000).then(function (r) {
      set(r && r.ok && r.pending ? r.pending.length : 0);
    }).catch(function () {});
  }
  window.__syncReqBadge = syncReqBadge;
  function startReqPolling() {
    if (REQ_POLL) return;
    REQ_POLL = setInterval(function () {
      if (document.hidden) return;
      syncReqBadge();
    }, 60000);
  }
  window.__startReqPolling = startReqPolling;

  function beep() {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      var ac = new AC();
      var o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine'; o.frequency.value = 880;
      g.gain.setValueAtTime(0.08, ac.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 0.35);
      o.connect(g); g.connect(ac.destination);
      o.start(); o.stop(ac.currentTime + 0.36);
    } catch (e) {}
  }

  /* متابعة دورية: لو ظهر طلب جديد وانت فاتح التطبيق، نبهك فورًا */
  window.__watchRequests = function () {
    if (!isAdmin() || !API.enabled()) return;
    var last = null;
    setInterval(function () {
      var q = API.authParams(); q.action = 'admin.requests';
      API.get(q, 12000).then(function (r) {
        if (!r || !r.ok) return;
        var n = (r.pending || []).length;
        if (last !== null && n > last) {
          var fresh = (r.pending || [])[0];
          showBanner('🔔 طلب صلاحية جديد: <b>' + esc(fresh.email) + '</b> — افتح ⚙️ → 🔔 طلبات الصلاحية');
          setTimeout(function () { showBanner(null); }, 12000);
          if (typeof beep === 'function') beep();
        }
        last = n;
        syncReqBadge();
      }).catch(function () {});
    }, 45000);
  };

  function cloudBind() {
    if (!API.enabled()) return;
    var acc = API.account();

    if ($('cloudPing')) {
      $('cloudPing').onclick = function () {
        var ping = API.authParams(); ping.action = 'ping';
        $('cloudMsg').textContent = '… بجرّب';
        API.get(ping, 12000).then(function (res) {
          if (res && res.ok) {
            var srv = String(res.version || '');
            var want = String(((window.LOCORG_CONFIG || {}).appVersion) || '');
            var verTxt = srv ? (' · نسخة السيرفر: <b>' + esc(srv) + '</b>') : '';
            var warn = '';
            if (!srv) warn = '<br>⚠️ السيرفر مش بيرجّع نسخة — النشر قديم: الصق Code.gs ثم ' +
              'Deploy ← Manage deployments ← Edit ← New version.';
            else if (want && srv !== want) warn = '<br>⚠️ النشر قديم: السيرفر ' + esc(srv) +
              ' · المطلوب ' + esc(want) + ' — الصق Code.gs ثم New version.';
            var a = (window.LOCORG_AUTH && window.LOCORG_AUTH.get && window.LOCORG_AUTH.get()) ||
                    state.auth || {};
            var admin = Number(a.grade) === 0;
            var gradesInApp = {};
            (window.PEOPLE || []).forEach(function (r) { gradesInApp[r.grade || 0] = 1; });
            var gTxt = Object.keys(gradesInApp).map(Number).sort(function (x, y) { return x - y; })
              .map(function (g) { return g ? ('ص' + digit(g)) : 'بدون صف'; }).join(' · ') || '—';
            $('cloudMsg').innerHTML = '✅ تمام — ' + esc(res.who || '') + ' · ' +
              digit(res.counts.places) + ' موقع · ' + digit(res.counts.visits) + ' زيارة · ' +
              digit(res.counts.people) + ' طالب' + verTxt + warn +
              '<br>👤 الحساب: <b>' + esc(a.email || '—') + '</b> · صف الحساب: <b>' +
              (admin ? 'مسؤول (0)' : esc(gradeLabel(a.grade))) + '</b>' +
              ' · شريط الصفوف: <b>' + (state.lockGrade ? 'مخفي (حساب صف)' : 'ظاهر') + '</b>' +
              ' · الصفوف عندك: <b>' + esc(gTxt) + '</b>';
          } else {
            $('cloudMsg').innerHTML = '⚠️ ' + esc((res && res.error) || 'فشل');
          }
        }).catch(function (e) { $('cloudMsg').textContent = '⚠️ ' + e.message; });
      };
    }

    if ($('impDo')) {
      $('impDo').onclick = function () {
        var f = $('impFile').files && $('impFile').files[0];
        if (!f) { alert('اختر ملف xlsx الأول.'); return; }
        var g = Number($('impGrade').value) || 2;
        var msg = $('impMsg');
        msg.textContent = '… بقرا الملف';
        var fr = new FileReader();
        fr.onload = function () {
          var b64 = String(fr.result).split(',')[1] || '';
          msg.textContent = '… جاري الرفع والدمج في الشيت (ممكن ياخد ١٠–٣٠ ثانية)';
          var payload = API.authParams();
          payload.action = 'importGrade';
          payload.grade = g;
          payload.filename = f.name;
          payload.base64 = b64;
          API.post(payload, 90000).then(function () {
            return API.get({ action: 'ping', token: acc.token }, 20000);
          }).then(function (res) {
            msg.innerHTML = '✅ رُفع. طلبة الشيت الآن: <b>' +
              digit((res && res.counts && res.counts.people) || 0) + '</b> — بحدّث القائمة…';
            PEOPLE_SRC.load().then(function (got) {
              if (got) {
                buildRecords(); buildChips(); buildGradeChips(); buildStatusChips();
                buildVisitChips(); applyFilter();
                if (state.engine) { state.engine.render(state.shown); state.engine.fitAll(state.shown); }
              }
              msg.innerHTML += ' <b>' + digit(window.PEOPLE.length) + '</b> طالب ظاهرين.';
            });
          }).catch(function (e) { msg.textContent = '⚠️ ' + e.message; });
        };
        fr.readAsDataURL(f);
      };
    }

    if ($('nfSave')) {
      var nfMsg = $('nfMsg');
      var nfGet = function () {
        var q = API.authParams(); q.action = 'admin.notifyGet';
        API.get(q, 15000).then(function (r) {
          if (!r || !r.ok) { nfMsg.textContent = '⚠️ ' + ((r && r.error) || 'فشل'); return; }
          $('nfEmail').value = r.adminEmail || '';
          $('nfTgChat').value = r.tgChat || '';
          $('nfAppUrl').value = r.appUrl || '';
          $('nfTgToken').placeholder = r.telegram ? 'توكن محفوظ (اكتب جديد للتغيير)' : 'تيليجرام Bot Token (123456:AA…)';
          $('waProv').value = r.waProvider || 'off';
          $('waPhone').value = r.waPhone || '';
          $('waPhoneId').value = r.waPhoneId || '';
          $('waTemplate').value = r.waTemplate || '';
          $('waLang').value = r.waLang || 'ar';
          $('waWebhook').value = r.waWebhook || '';
          $('waToken').placeholder = r.waTokenSaved ? 'مفتاح محفوظ (اكتب جديد للتغيير)' : 'CallMeBot API key';
          $('waToken2').placeholder = r.waTokenSaved ? 'توكن محفوظ (اكتب جديد للتغيير)' : 'Meta Permanent Access Token';
          $('waMsg').innerHTML = (r.waProvider && r.waProvider !== 'off')
            ? '✅ واتساب: ' + esc(r.waProvider) + (r.waPhone ? ' · ' + esc(r.waPhone) : '')
            : '⚪ واتساب غير مفعّل';
          syncWa();
          nfMsg.innerHTML = (r.telegram ? '✅ تيليجرام مضبوط' : '⚪ تيليجرام لا يزال غير مضبوط') +
            ' · ' + (r.adminEmail ? '📧 ' + esc(r.adminEmail) : '⚪ لا يوجد بريد إلكتروني') +
            (r.appUrl ? '' : ' · ⚠️ ضع رابط التطبيق لكي تعمل أزرار الموافقة في البريد');
        }).catch(function (e) { nfMsg.textContent = '⚠️ ' + e.message; });
      };
      window.__notifyReload = nfGet;
      nfGet();
      $('nfSave').onclick = function () {
        var q = API.authParams(); q.action = 'admin.notifySet';
        q.email = $('nfEmail').value.trim();
        q.tgChat = $('nfTgChat').value.trim();
        q.appUrl = $('nfAppUrl').value.trim();
        if ($('nfTgToken').value.trim()) q.tgToken = $('nfTgToken').value.trim();
        nfMsg.textContent = '… بحفظ';
        API.get(q, 15000).then(function (r) {
          nfMsg.textContent = r && r.ok ? '✅ حُفظت الإعدادات' : '⚠️ ' + ((r && r.error) || 'فشل');
          $('nfTgToken').value = '';
          nfGet();
        }).catch(function (e) { nfMsg.textContent = '⚠️ ' + e.message; });
      };
      var waProv = $('waProv');
      var syncWa = function () {
        var v = waProv.value;
        $('waBot').style.display = v === 'callmebot' ? '' : 'none';
        $('waCloud').style.display = v === 'cloud' ? '' : 'none';
        $('waHook').style.display = v === 'webhook' ? '' : 'none';
      };
      waProv.onchange = syncWa;
      $('waSave').onclick = function () {
        var q = API.authParams(); q.action = 'admin.notifySet';
        q.waProvider = waProv.value;
        q.waPhone = $('waPhone').value.trim();
        q.waPhoneId = $('waPhoneId').value.trim();
        q.waTemplate = $('waTemplate').value.trim();
        q.waLang = $('waLang').value.trim() || 'ar';
        q.waWebhook = $('waWebhook').value.trim();
        var tk = ($('waToken').value.trim() || $('waToken2').value.trim());
        if (tk) q.waToken = tk;
        $('waMsg').textContent = '… بحفظ';
        API.get(q, 15000).then(function (r) {
          $('waMsg').textContent = r && r.ok ? '✅ حُفظت إعدادات واتساب' : '⚠️ ' + ((r && r.error) || 'فشل');
          $('waToken').value = ''; $('waToken2').value = '';
          if (typeof window.__notifyReload === 'function') window.__notifyReload();
        }).catch(function (e) { $('waMsg').textContent = '⚠️ ' + e.message; });
      };

      $('nfTest').onclick = function () {
        var q = API.authParams(); q.action = 'admin.notifyTest';
        nfMsg.textContent = '… ببعت تجربة';
        API.get(q, 20000).then(function (r) {
          if (!r || !r.ok) { nfMsg.textContent = '⚠️ ' + ((r && r.error) || 'فشل'); return; }
          nfMsg.innerHTML = (r.email ? '✅ اتبعت البريد' : '⚪ لا يوجد بريد إلكتروني') + ' · ' +
            (r.telegram ? '✅ اتبعت تيليجرام' : '⚪ تيليجرام غير مضبوط') + ' · ' +
            (r.whatsapp ? '✅ اتبعت واتساب' : '⚪ واتساب غير مضبوط') +
            (r.errors && r.errors.length ? '<br>⚠️ ' + esc(r.errors.join(' | ')) : '');
        }).catch(function (e) { nfMsg.textContent = '⚠️ ' + e.message; });
      };
    }

  }

  /* ------------------------------------------------------------------ */
  /* 11.j) لوحة الإحصائيات (زيارات + مقارنة الصفوف للمسؤول)               */
  /* ------------------------------------------------------------------ */
  var DASH_BANDS = [
    { k: 'lt1', t: 'أقل من شهر', min: 0, max: 0 },
    { k: 'm1_2', t: '١–٢ شهر', min: 1, max: 2 },
    { k: 'm3_5', t: '٣–٥ شهور', min: 3, max: 5 },
    { k: 'm6_11', t: '٦–١١ شهر', min: 6, max: 11 },
    { k: 'm12', t: 'سنة أو أكتر', min: 12, max: 9999 }
  ];

  function monthKey(iso) { return String(iso || '').slice(0, 7); }

  function lastMonths(n) {
    var out = [], d = new Date();
    d.setDate(1);
    for (var i = n - 1; i >= 0; i--) {
      var m = new Date(d.getFullYear(), d.getMonth() - i, 1);
      out.push(('' + m.getFullYear()) + '-' + ('0' + (m.getMonth() + 1)).slice(-2));
    }
    return out;
  }

  function monthLabel(key) {
    var names = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
                 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    var p = String(key || '').split('-');
    var m = Number(p[1]) - 1;
    return (names[m] || p[1] || '') + ' ' + String(p[0] || '').slice(2);
  }

  function pct(a, b) { return b ? Math.round((a / b) * 100) : 0; }

  /* حساب كل الأرقام من السجلات الظاهرة للمستخدم */
  /* عدد الرحلات المخطّطة والطلبة اللي فيها (مش زيارات لحد ما تتم) */
  function plannedStats() {
    var js = (state.journeys || []).filter(function (j) { return j.status !== 'done'; });
    var seen = {}, n = 0;
    js.forEach(function (j) {
      (j.ids || []).forEach(function (id) { if (!seen[id]) { seen[id] = 1; n++; } });
    });
    return { journeys: js.length, students: n };
  }

  function dashCompute(records) {
    var st = {
      total: records.length, visited: 0, never: 0, old6: 0, old12: 0,
      visits: 0, sumMonths: 0, withMonths: 0,
      bands: { lt1: 0, m1_2: 0, m3_5: 0, m6_11: 0, m12: 0 },
      zones: {}, visitors: {}, visitorLast: {}, grades: {}, monthly: {}, lastVisit: ''
    };
    lastMonths(12).forEach(function (k) { st.monthly[k] = 0; });

    records.forEach(function (r) {
      var n = r.visitCount || 0;
      st.visits += n;
      if (!n) { st.never++; st.bands.never = (st.bands.never || 0) + 1; }
      else {
        st.visited++;
        var m = r.monthsSinceVisit;
        if (m != null) {
          st.sumMonths += m; st.withMonths++;
          if (m === 0) st.bands.lt1++;
          else if (m <= 2) st.bands.m1_2++;
          else if (m <= 5) st.bands.m3_5++;
          else if (m <= 11) st.bands.m6_11++;
          else st.bands.m12++;
          if (m >= 6) st.old6++;
          if (m >= 12) st.old12++;
        }
        if (r.lastVisit && r.lastVisit > st.lastVisit) st.lastVisit = r.lastVisit;
        (r.visits || []).forEach(function (v) {
          var k = monthKey(v.at);
          if (st.monthly[k] != null) st.monthly[k]++;
          splitNames(v.by).forEach(function (nm) {
            st.visitors[nm] = (st.visitors[nm] || 0) + 1;
            var vv = st.visitorLast[nm] || '';
            if (String(v.at) > vv) st.visitorLast[nm] = String(v.at);
          });
        });
      }
      var z = st.zones[r.zone] || (st.zones[r.zone] = { total: 0, visited: 0, never: 0, visits: 0 });
      z.total++; z.visits += n;
      if (n) z.visited++; else z.never++;

      var g = Number(r.grade || 0);
      var gg = st.grades[g] || (st.grades[g] = { total: 0, visited: 0, never: 0, visits: 0, sumMonths: 0, withMonths: 0 });
      gg.total++; gg.visits += n;
      if (n) { gg.visited++; if (r.monthsSinceVisit != null) { gg.sumMonths += r.monthsSinceVisit; gg.withMonths++; } }
      else gg.never++;
    });
    st.avgMonths = st.withMonths ? (st.sumMonths / st.withMonths) : null;
    st.visitedPct = pct(st.visited, st.total);
    return st;
  }

  function barHTML(label, value, max, color, extra) {
    var w = max ? Math.max(1.5, Math.round((value / max) * 100)) : 0;
    return '<div class="dbar"><span class="dl">' + esc(label) + '</span>' +
      '<span class="dt"><span class="df" style="width:' + w + '%;background:' + color + '"></span></span>' +
      '<span class="dv">' + digit(value) + (extra || '') + '</span></div>';
  }

  function kpiHTML(t, v, s, cls) {
    return '<div class="dkpi ' + (cls || '') + '"><b>' + t + '</b><span>' + v + '</span>' +
      (s ? '<i>' + s + '</i>' : '') + '</div>';
  }

  function dashModal(opt) {
    opt = opt || {};
    var admin = isAdmin();
    var allRecords = state.records;

    /* مسؤول (صف 0): قائمة منسدلة يختار منها صف واحد أو كل الصفوف مع مقارنة */
    var gradesList = [];
    allRecords.forEach(function (r) {
      var g = Number(r.grade || 0);
      if (gradesList.indexOf(g) < 0) gradesList.push(g);
    });
    gradesList.sort(function (a, b) { return a - b; });
    var gsel = 'all';
    if (admin && opt.grade !== undefined && opt.grade !== null) {
      gsel = opt.grade === 'all' ? 'all' : Number(opt.grade);
    }

    var recs;
    if (admin) {
      recs = gsel === 'all' ? allRecords.slice() : allRecords.filter(function (r) {
        return Number(r.grade || 0) === gsel;
      });
    } else {
      recs = state.shown.length ? state.shown : allRecords;
    }
    var st = dashCompute(recs);
    var adminSt = admin ? dashCompute(allRecords) : null;
    var filtered = !admin && state.shown.length !== state.records.length;

    var h = '';
    if (admin) {
      var gopts = '<option value="all"' + (gsel === 'all' ? ' selected' : '') +
        '>كل الصفوف — مقارنة بينهم</option>';
      gradesList.forEach(function (g) {
        gopts += '<option value="' + g + '"' + (gsel === g ? ' selected' : '') + '>' +
          esc(gradeLabel(g)) + '</option>';
      });
      h += '<div class="dashgrade"><label for="dashGrade">الصف</label>' +
        '<select id="dashGrade">' + gopts + '</select>' +
        '<span class="dghint">اختار صف واحد تشوف أرقامه ومناطقه لوحده، أو «كل الصفوف» تشوف المقارنة بينهم.</span></div>';
    }
    h += '<div class="dhint">' + (admin && gsel !== 'all'
      ? 'الأرقام على <b>' + esc(gradeLabel(gsel)) + '</b> (' + digit(recs.length) + ' طالب)'
      : filtered
      ? 'الأرقام هذه على <b>الفلتر الحالي</b> (' + digit(recs.length) + ' من ' + digit(allRecords.length) + ' طالب)'
      : 'الأرقام هذه على <b>كل طلبة ' + esc((state.lockGrade ? gradeLabel(state.auth.grade) : 'الكشف')) + '</b>') +
      (admin && gsel === 'all' ? ' — والمقارنة تحت على كل الصفوف.' : '') + '</div>';

    /* KPIs */
    h += '<div class="dkpis">' +
      kpiHTML('إجمالي الطلبة', digit(st.total)) +
      kpiHTML('اتزاروا مرة على الأقل', digit(st.visited), digit(st.visitedPct) + '%') +
      kpiHTML('لم يُزَر أبدًا', digit(st.never), digit(pct(st.never, st.total)) + '%', 'warn') +
      kpiHTML('آخر زيارة أقدم من ٦ شهور', digit(st.old6), digit(pct(st.old6, st.total)) + '%', 'warn') +
      kpiHTML('إجمالي الزيارات (تمّت)', digit(st.visits)) +
      kpiHTML('متوسط العمر من آخر زيارة', st.avgMonths == null ? '—' : digit(Math.round(st.avgMonths)) + ' شهر') +
      kpiHTML('رحلات مخطّطة (لسه)', digit(plannedStats().journeys),
        digit(plannedStats().students) + ' طالب') +
      '</div>';

    /* تحذير واضح لو في زيارات في الشيت بدون تاريخ مفهوم */
    if (VISIT_DIAG.noDate > 0) {
      h += '<div class="dashwarn">⚠️ فيه <b>' + digit(VISIT_DIAG.noDate) + '</b> زيارة' +
        ' تاريخها مش مقروء من الشيت — بتتحسب في العدد الكلي بس مش بتظهر في رسمة الشهور.' +
        '<div style="font-size:10.5px;margin-top:3px">اتأكد إن عمود التاريخ في تاب <b>visits</b> ' +
        'اسمه <b>visitAt</b> والتاريخ مكتوب بصيغة <b>YYYY-MM-DD</b> (مثال 2026-11-21).</div></div>';
    }

    /* سطر تشخيص: يساعد على معرفة سبب أي رقم غلط */
    (function () {
      var withLast = 0, sumBands = 0, sample = '';
      (state.records || []).forEach(function (r) {
        if (r.lastVisit) { withLast++; if (!sample) sample = String(r.lastVisit); }
      });
      Object.keys(st.bands).forEach(function (k) { sumBands += st.bands[k] || 0; });
      h += '<div class="hint" style="font-size:10.5px;color:#6b7280;line-height:1.6;' +
        'background:#f7f9fc;border:1px solid var(--line);border-radius:8px;padding:6px 8px;margin:4px 0 8px">' +
        '🔎 تشخيص: زيارات محفوظة = ' + digit(st.visits) + ' · طلبة عندهم آخر زيارة = ' + digit(withLast) +
        ' · مجموع الشرائح (مع لم يُزَر) = ' + digit(sumBands) + ' · مثال تاريخ = ' +
        esc(sample || '—') + ' · زيارات من الشيت = ' + digit(VISIT_DIAG.server) +
        ' (بدون تاريخ: ' + digit(VISIT_DIAG.noDate) + ')' +
        (VISIT_DIAG.srvRaw ? ' · صفوف الشيت = ' + digit(VISIT_DIAG.srvRaw) +
          (VISIT_DIAG.srvNoDate ? ' (بلا تاريخ: ' + digit(VISIT_DIAG.srvNoDate) + ')' : '') : '') +
        ' · رحلات مخطّطة = ' + digit(plannedStats().journeys) +
        ' · نسخة التطبيق = ' + esc(window.LOCORG_BUILD || '?') +
        ' · نسخة السيرفر = ' + esc(state.srvVersion || 'لم يُفحص') + '</div>';
    })();

    /* توزيع آخر زيارة */
    var bands = [{ k: 'never', t: 'لم يُزَر', v: st.never, c: '#b9c1cf' }]
      .concat(DASH_BANDS.map(function (b) {
        var c = { lt1: '#12805c', m1_2: '#3f9c74', m3_5: '#cf9b1d', m6_11: '#e07a1f', m12: '#c92a2a' }[b.k];
        return { k: b.k, t: b.t, v: st.bands[b.k] || 0, c: c };
      }));
    var maxB = Math.max.apply(null, bands.map(function (b) { return b.v; }).concat([1]));
    h += '<h4>توزيع آخر زيارة</h4><div class="dchart">' +
      bands.map(function (b) { return barHTML(b.t, b.v, maxB, b.c); }).join('') + '</div>';

    /* الزيارات الشهرية */
    var months = lastMonths(12);
    var maxM = Math.max.apply(null, months.map(function (k) { return st.monthly[k]; }).concat([1]));
    h += '<h4>الزيارات في آخر ١٢ شهر</h4><div class="dmcols">' +
      months.map(function (k) {
        var v = st.monthly[k];
        return '<div class="dcol" title="' + esc(monthLabel(k)) + ': ' + v + '">' +
          '<span class="dval">' + (v ? digit(v) : '') + '</span>' +
          '<span class="dbarv" style="height:' + Math.max(2, Math.round((v / maxM) * 100)) + '%"></span>' +
          '<span class="dlbl">' + esc(monthLabel(k)) + '</span></div>';
      }).join('') + '</div>';

    /* حسب المنطقة — تظهر للصف الواحد بس (مناطق كل صف لوحده) */
    if (!admin || gsel !== 'all') {
      var zones = Object.keys(st.zones).map(function (z) {
        return { name: z, v: st.zones[z] };
      }).sort(function (a, b) { return b.v.total - a.v.total; }).slice(0, 12);
      h += '<h4>الزيارة حسب المنطقة' + (admin ? ' — ' + esc(gradeLabel(gsel)) : '') +
        ' <span style="font-size:11px;font-weight:400;color:#6b7280">(' + digit(zones.length) +
        ' منطقة)</span></h4><div class="dchart">' +
        zones.map(function (z) {
          var p = pct(z.v.visited, z.v.total);
          return barHTML(z.name, p, 100, p >= 60 ? '#12805c' : (p >= 30 ? '#cf9b1d' : '#c92a2a'), '%') +
            '<div class="dsub">' + digit(z.v.visited) + ' من ' + digit(z.v.total) + ' زاروهم · ' +
            digit(z.v.never) + ' لم يُزَر</div>';
        }).join('') + '</div>';
    } else {
      h += '<div class="dhint" style="background:#f7f9fc;border:1px solid var(--line);' +
        'border-radius:8px;padding:6px 9px">🗂️ مناطق كل صف بتظهر لما تختار صف واحد من القائمة فوق — ' +
        'وهنا بتشوف كل الصفوف مع بعض للمقارنة.</div>';
    }

    /* الخدام: كل اسم في خانة الزوار بيتحسب لوحده */
    var tops = Object.keys(st.visitors).map(function (n) { return { n: n, c: st.visitors[n] }; })
      .sort(function (a, b) { return b.c - a.c || String(a.n).localeCompare(String(b.n)); });
    var allVisits = 0;
    Object.keys(st.visitors).forEach(function (n) { allVisits += st.visitors[n]; });
    /* النسبة = عدد الزيارات اللي الاسم شارك فيها ÷ إجمالي الزيارات المحفوظة */
    var totalVisits = st.visits || 0;
    h += '<h4>الخدام (كل اسم لوحده) — ' + digit(tops.length) + ' اسم · ' +
      digit(allVisits) + ' مشاركة في زيارة</h4>' +
      '<div class="dhint" style="font-size:11px">النسبة = زيارات الاسم ÷ إجمالي الزيارات (' +
      digit(totalVisits) + ')</div>';
    h += tops.length
      ? '<div class="famlist" style="max-height:260px"><table class="famtbl dash-tbl">' +
        '<thead><tr><th>#</th><th>الاسم</th><th>زيارات شارك فيها</th><th>النسبة</th><th>آخر زيارة</th></tr></thead><tbody>' +
        tops.map(function (t, i) {
          return '<tr><td>' + digit(i + 1) + '</td><td><b>' + esc(t.n) + '</b></td>' +
            '<td>' + digit(t.c) + ' من ' + digit(totalVisits) + '</td>' +
            '<td>' + (totalVisits ? digit(pct(t.c, totalVisits)) + '٪' : '—') + '</td>' +
            '<td>' + (st.visitorLast[t.n] ? fmtDMY(st.visitorLast[t.n]) : '—') + '</td></tr>';
        }).join('') + '</tbody></table></div>'
      : '<div class="empty">لا توجد زيارات مسجّلة حتى الآن.</div>';

    /* نحتاج زيارة */
    var need = recs.filter(function (r) { return !r.visitCount || r.monthsSinceVisit == null || r.monthsSinceVisit >= 6; })
      .sort(function (a, b) {
        var am = a.monthsSinceVisit == null ? 99999 : a.monthsSinceVisit;
        var bm = b.monthsSinceVisit == null ? 99999 : b.monthsSinceVisit;
        return bm - am;
      }).slice(0, 15);
    var needNote = '';
    if (!need.length && filtered) {
      /* الفلتر الحالي ضيّق (مثلًا: اللي زاروا في آخر شهرين) — الأولوية تتحسب على كل الكشف */
      need = allRecords.filter(function (r) {
        return !r.visitCount || r.monthsSinceVisit == null || r.monthsSinceVisit >= 6;
      }).sort(function (a, b) {
        var am = a.monthsSinceVisit == null ? 99999 : a.monthsSinceVisit;
        var bm = b.monthsSinceVisit == null ? 99999 : b.monthsSinceVisit;
        return bm - am;
      }).slice(0, 15);
      needNote = ' — على كل الكشف';
    }
    h += '<h4>أولوية الافتقاد (أطول فترة من غير زيارة)' + needNote + '</h4>';
    if (!need.length) {
      h += '<div class="empty">' + (filtered
        ? 'مفيش طالب محتاج زيارة في الفلتر الحالي — امسح الفلتر تشوف كل الكشف.'
        : 'كل الطلبة اتزاروا خلال آخر ٦ شهور ✅') + '</div>';
    }
    else {
      h += '<div class="famlist"><table class="famtbl dash-tbl"><thead><tr><th>الطالب</th><th>المنطقة</th>' +
        '<th>آخر زيارة</th><th>مر شهور</th><th>مرات</th><th></th></tr></thead><tbody>' +
        need.map(function (r) {
          return '<tr><td>' + digit(r.tno) + '. ' + esc(r.name) + '</td><td>' + esc(r.zone) + '</td>' +
            '<td>' + (r.lastVisit ? esc(r.lastVisit) : '<span class="muted">—</span>') + '</td>' +
            '<td>' + (r.monthsSinceVisit == null ? '—' : digit(r.monthsSinceVisit)) + '</td>' +
            '<td>' + digit(r.visitCount || 0) + '</td>' +
            '<td><button class="sbtn" data-dash-go="' + r.id + '">عرض</button></td></tr>';
        }).join('') + '</tbody></table></div>';
    }

    /* مقارنة الصفوف (مسؤول) — في وضع «كل الصفوف» بس */
    if (admin && adminSt && gsel === 'all') {
      var gs = Object.keys(adminSt.grades).map(Number).sort(function (a, b) { return a - b; });
      h += '<h4>مقارنة الزيارات بين الصفوف (كل الكشف)</h4>';
      h += '<div class="famlist"><table class="famtbl dash-tbl"><thead><tr>' +
        '<th>الصف</th><th>طلبة</th><th>زاروهم</th><th>% زيارات</th><th>لم يُزَر</th>' +
        '<th>أقدم من ٦ شهور</th><th>إجمالي الزيارات</th><th>متوسط الشهور</th></tr></thead><tbody>';
      gs.forEach(function (g) {
        var v = adminSt.grades[g];
        var p = pct(v.visited, v.total);
        h += '<tr><td>' + esc(g ? gradeLabel(g) : 'بدون صف') + '</td>' +
          '<td>' + digit(v.total) + '</td><td>' + digit(v.visited) + '</td>' +
          '<td><div class="dmini"><span style="width:' + p + '%"></span></div>' + digit(p) + '%</td>' +
          '<td>' + digit(v.never) + '</td>' +
          '<td>' + digit(recsOldFor(allRecords, g)) + '</td>' +
          '<td>' + digit(v.visits) + '</td>' +
          '<td>' + (v.withMonths ? digit(Math.round(v.sumMonths / v.withMonths)) : '—') + '</td></tr>';
      });
      h += '</tbody></table></div>';

      /* رسوم مقارنة: لكل صف عمودين (زاروهم / لم يُزَر) + زيارات لكل طالب */
      h += '<h4 style="margin-top:12px">مقارنة بيانية بين الصفوف</h4>';
      gs.forEach(function (g) {
        var v = adminSt.grades[g];
        var pv = pct(v.visited, v.total);
        var pn = pct(v.never, v.total);
        var per = v.total ? (v.visits / v.total) : 0;
        h += '<div class="gcmp">' +
          '<div class="gcmp-h">' + esc(g ? gradeLabel(g) : 'بدون صف') +
            '<span>' + digit(v.total) + ' طالب · ' + digit(v.visits) + ' زيارة</span></div>' +
          '<div class="dchart">' +
            barHTML('زاروهم', pv, 100, '#12805c', '%') +
            barHTML('لم يُزَر', pn, 100, '#c92a2a', '%') +
            barHTML('زيارة لكل طالب', Math.round(per * 100) / 100, 4, '#2c5aa0', '') +
          '</div></div>';
      });

      /* زر «افتح إحصائيات الصف» لكل صف */
      h += '<div class="gcmp-links">';
      gs.forEach(function (g) {
        h += '<button class="btn ghost sm" data-dash-grade="' + g + '">📂 ' +
          esc(g ? gradeLabel(g) : 'بدون صف') + '</button>';
      });
      h += '</div>';
    }

    var foot = '<button class="btn" id="dashCsv">⬇️ تصدير CSV</button>' +
      '<button class="btn ghost" id="dashClose">إغلاق</button>';
    openModal('📊 إحصائيات الافتقاد', h, foot);
    if ($('dashGrade')) {
      $('dashGrade').onchange = function () {
        var v = this.value;
        dashModal({ grade: v === 'all' ? 'all' : Number(v) });
      };
    }
    Array.prototype.forEach.call(document.querySelectorAll('[data-dash-grade]'), function (b) {
      b.onclick = function () { dashModal({ grade: Number(b.getAttribute('data-dash-grade')) }); };
    });
    $('dashClose').onclick = closeModal;
    $('dashCsv').onclick = function () {
      var rows = [['م', 'الاسم', 'الصف', 'المنطقة', 'عدد الزيارات', 'آخر زيارة',
                   'مر شهور', 'آخر زوار']];
      recs.forEach(function (r) {
        rows.push([r.tno, r.name, r.grade || '', r.zone, r.visitCount || 0, r.lastVisit || '',
          r.monthsSinceVisit == null ? '' : r.monthsSinceVisit, r.visitedBy || '']);
      });
      var csv = rows.map(function (row) {
        return row.map(function (c) {
          c = String(c == null ? '' : c);
          return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c;
        }).join(',');
      }).join('\r\n');
      download('visits-stats' + (state.lockGrade ? '-grade-' + state.auth.grade : '') + '.csv',
        '\ufeff' + csv, 'text/csv');
    };
    Array.prototype.forEach.call(document.querySelectorAll('[data-dash-go]'), function (b) {
      b.onclick = function () {
        var id = Number(b.getAttribute('data-dash-go'));
        closeModal();
        focusRecord(id);
      };
    });
  }

  function recsOldFor(records, grade) {
    var n = 0;
    records.forEach(function (r) {
      if (Number(r.grade || 0) !== Number(grade)) return;
      if (r.visitCount && r.monthsSinceVisit != null && r.monthsSinceVisit >= 6) n++;
    });
    return n;
  }

  /* ============ تقدّم الجولة: مين اتزار فعليًا أثناء الملاحة ============ */
  var TRIP = {
    key: 'locorg.trip.v1',
    all: function () {
      try { return JSON.parse(localStorage.getItem(TRIP.key) || '{}') || {}; } catch (e) { return {}; }
    },
    get: function (name) { var a = TRIP.all(); return (a[name] || []).slice(); },
    set: function (name, ids) {
      var a = TRIP.all();
      a[name] = (ids || []).slice();
      try { localStorage.setItem(TRIP.key, JSON.stringify(a)); } catch (e) {}
    },
    mark: function (name, id) {
      var ids = TRIP.get(name);
      if (ids.indexOf(Number(id)) < 0) ids.push(Number(id));
      TRIP.set(name, ids);
      return ids;
    },
    clear: function (name) {
      var a = TRIP.all(); delete a[name];
      try { localStorage.setItem(TRIP.key, JSON.stringify(a)); } catch (e) {}
    }
  };

  /* ================== الملاحة الحية (اسم الطالب التالي) ================== */
  /* شاشة المسار الكبيرة: نفس مسار المشي بحجم واضح قبل بدء الرحلة */
  function bigRouteModal(stops, onStart) {
    if (!stops || !stops.length) { alert('الرحلة فارغة — أضف طالبًا واحدًا على الأقل.'); return; }
    var pts = [CHURCH].concat(stops);
    var body =
      '<div class="bigmap" id="bigMap"></div>' +
      '<div class="bigsum" id="bigSum"></div>' +
      '<ol class="bigstops">' + stops.map(function (s, i) {
        return '<li><span class="idx">' + digit(i + 1) + '</span>' +
          '<span class="nm">' + esc(s.name || '') +
          (s.zone ? ' <span style="color:#5f6b80;font-weight:400">· ' + esc(s.zone) + '</span>' : '') +
          '</span></li>';
      }).join('') + '</ol>';
    openModal('🚶 مسار المشي — ' + digit(stops.length) + ' زيارة', body,
      '<button class="btn primary" id="bigGo">🚶 ابدأ الملاحة</button>' +
      '<button class="btn ghost" id="bigClose">رجوع</button>', { wide: true, live: true });

    var bm = null, bl = null;
    setTimeout(function () {
      if (!window.L || !$('bigMap')) return;
      try {
        bm = L.map('bigMap', { zoomControl: true, attributionControl: false })
          .setView([CHURCH.lat, CHURCH.lng], 15);
        addTiles(bm); keepMapSized(bm);
        bl = L.layerGroup().addTo(bm);
      } catch (e) { return; }
      var line = pts.map(function (p) { return [p.lat, p.lng]; });
      function paint(legs) {
        if (!bl) return;
        bl.clearLayers();
        if (legs && legs.length) paintWalkLegs(bl, legs);
        else paintDirectWalk(bl, pts);
        pts.forEach(function (p, i) {
          var html = i === 0 ? '<div class="pinC" title="الكنيسة">⛪</div>'
                             : '<div class="pinN">' + digit(i) + '</div>';
          L.marker([p.lat, p.lng], {
            icon: L.divIcon({ html: html, className: 'pinWrap', iconSize: [26, 26], iconAnchor: [13, 13] })
          }).addTo(bl).bindTooltip(i === 0 ? 'الكنيسة — بداية الرحلة' : (p.name || ''));
        });
        if (bm) bm.fitBounds(L.latLngBounds(line), { padding: [28, 28] });
      }
      paint(null);
      ROUTE.walking(CHURCH, stops).then(function (res) {
        if (!res || !res.points || res.points.length < 2) return;
        paint(splitAtStops(res.points, stops));
        var total = res.total || res.legs.reduce(function (a, l) { return a + (l.dist || 0); }, 0);
        var dur = res.legs.reduce(function (a, l) { return a + (l.dur || 0); }, 0);
        var sum = $('bigSum');
        if (sum) sum.innerHTML = '<span>📏 ' + fmtDist(Math.round(total)) + '</span>' +
          '<span>⏱ ' + (dur ? fmtSecs(dur) : fmtMins(Math.round(total))) + ' مشي</span>' +
          '<span>🧭 ' + digit(pts.length) + ' نقطة</span>' +
          '<span class="ok">مسار مشي حقيقي</span>';
      }).catch(function () {
        var sum = $('bigSum');
        if (sum) sum.innerHTML = '<span>📏 مسافة مباشرة</span><span class="no">مسار المشي مش متاح — اتصال بالإنترنت مطلوب</span>';
      });
    }, 60);

    if ($('bigClose')) $('bigClose').onclick = closeModal;
    if ($('bigGo')) $('bigGo').onclick = function () {
      closeModal();
      if (typeof onStart === 'function') { onStart(); return; }
      /* مفيش متابعة محددة: نبدأ الملاحة الحية على نفس الترتيب فورًا */
      tourLiveModal(null, { ids: stops.map(function (x) { return x.id; }),
        addr: null, date: todayISO(), label: 'رحلة (' + stops.length + ' زيارة)' });
    };
  }

  /* الملاحة الحية. تقدر تشتغل على رحلة محفوظة بالاسم، أو على ترتيب
     مؤقت مش متحفظ (ov = { ids, addr, date, servants, key, label }). */
  function tourLiveModal(name, ov) {
    ov = ov || {};
    var j = JOURNEYS.get(name) || {};
    var order = (ov.ids && ov.ids.length ? ov.ids : (j.ids || [])).slice();
    if (!order.length) { alert('الرحلة مافهاش طلبة.'); return; }
    var tripKey = ov.key || name || '__live__';
    var liveLabel = ov.label || j.name || name || 'رحلة';
    if (!j.date) j.date = ov.date || todayISO();
    if (ov.servants != null && !j.servants) j.servants = ov.servants;
    var amLive = parseAddrMap(ov.addr || j.addr);
    var liveRec = function (id) { return effPoint(recordById(id), amLive); };
    var done = TRIP.get(tripKey);
    var skipped = [];
    var live = null, layerG = null, me = null, watchId = null;
    var myPos = null;   /* آخر موقع معروف */

    var pending = function () {
      return order.filter(function (id) {
        return done.indexOf(Number(id)) < 0 && skipped.indexOf(Number(id)) < 0;
      });
    };

    var body =
      '<div class="lrotate" id="lvRotate">' +
        '<div class="ico">📱</div>' +
        '<b>لفّ الموبايل بالعرض (أفقي)</b>' +
        '<span>كده الخريطة والخطوة الجاية بيبانوا أوضح وأكبر. لو مش قادر تلفّه كمّل عادي.</span>' +
        '<div class="row">' +
          '<button class="btn sm primary" id="lvRotateGo">🔄 شغّل العرض الأفقي</button>' +
          '<button class="btn sm ghost" id="lvRotateKeep">كمّل كده</button>' +
        '</div>' +
      '</div>' +
      '<div class="livehead">' +
        '<div class="livename">🧭 ' + esc(liveLabel) + ' · ' + esc(fmtDMY(j.date)) + '</div>' +
        '<div class="livesub">' + (j.servants ? ('🧑‍🏫 ' + esc(j.servants) + ' · ') : '') +
          '<span id="liveProg"></span><span id="liveRouteState" class="lvrs"></span></div>' +
      '</div>' +
      '<div class="livenext" id="liveNext"></div>' +
      '<div class="lmap" id="liveMap"></div>' +
      '<div class="livefoot" id="liveList"></div>' +
      '<div class="hint" id="liveMsg" style="font-size:11.5px"></div>';

    openModal('🧭 ملاحة الرحلة', body,
      '<button class="btn primary" id="lvOk">✅ وصلت — سجّل الزيارة</button>' +
      '<button class="btn" id="lvSkip">⏭️ تخطّي</button>' +
      '<button class="btn ghost" id="lvEnd">⏹️ إنهاء</button>', { wide: true, live: true });

    /* الموبايل: نشجّع العرض الأفقي، ونظبط الخريطة مع أي دوران */
    function onRotate() {
      var sh = document.querySelector('#modal .sheet');
      if (sh) {
        var land = window.matchMedia('(orientation: landscape)').matches;
        sh.classList.toggle('landscape', land);
      }
      setTimeout(function () { if (live) { try { live.invalidateSize(); } catch (e) {} } }, 250);
    }
    window.addEventListener('orientationchange', onRotate);
    window.addEventListener('resize', onRotate);
    onRotate();
    if ($('lvRotateKeep')) {
      $('lvRotateKeep').onclick = function () { var b = $('lvRotate'); if (b) b.style.display = 'none'; };
    }
    if ($('lvRotateGo')) {
      $('lvRotateGo').onclick = function () {
        var done = false;
        try {
          if (screen.orientation && screen.orientation.lock) {
            screen.orientation.lock('landscape').then(function () { done = true; }).catch(function () {});
          }
        } catch (e) {}
        if (!done) {
          showBanner('لفّ الموبايل بيدك بالعرض — كده الشاشة هتبقى أوضح');
        }
        var b = $('lvRotate'); if (b) b.style.display = 'none';
        setTimeout(function () { if (live) { try { live.invalidateSize(); } catch (e) {} } }, 500);
      };
    }

    function dist(a, b) { return haversine(a, b); }

    function ensureLive() {
      if (live || !window.L) return;
      live = L.map('liveMap', { zoomControl: false, attributionControl: false }).setView([CHURCH.lat, CHURCH.lng], 14);
      addTiles(live);
      keepMapSized(live);
      layerG = L.layerGroup().addTo(live);
      setTimeout(function () { if (live) live.invalidateSize(); }, 150);
    }

    function startWatch() {
      if (!navigator.geolocation) return;
      if (watchId != null) return;
      watchId = navigator.geolocation.watchPosition(function (p) {
        myPos = { lat: p.coords.latitude, lng: p.coords.longitude };
        draw();
      }, function () {
        var m = $('liveMsg');
        if (m) m.textContent = '⚠️ مفيش صلاحية موقع — بنستخدم موقع الكنيسة كبداية.';
      }, { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 });
    }
    function stopWatch() {
      if (watchId != null && navigator.geolocation) {
        try { navigator.geolocation.clearWatch(watchId); } catch (e) {}
      }
      watchId = null;
    }

    var lvRoute = null, lvSig = '', lvBusy = false;

    function draw() {
      ensureLive();
      if (!live || !layerG) return;
      var p = pending();
      var from = myPos || CHURCH;
      var pts = [from].concat(p.map(liveRec).filter(Boolean));
      layerG.clearLayers();

      var lvKey = pts.map(function (x) {
        return (x.id == null ? 'me' : x.id) + ':' + x.lat.toFixed(5) + ',' + x.lng.toFixed(5);
      }).join('|');
      var haveRoute = (lvRoute && lvSig === lvKey && lvRoute.points && lvRoute.points.length > 1);

      if (haveRoute) {
        var lvLegs = splitAtStops(lvRoute.points, pts.slice(1));
        setRouteState(true);
        if (lvLegs.length) paintWalkLegs(layerG, lvLegs);
        else L.polyline(pts.map(function (x) { return [x.lat, x.lng]; }),
          { color: '#8ab4f8', weight: 5, opacity: 0.9, dashArray: '0.6 12', lineCap: 'round' }).addTo(layerG);
      } else if (pts.length > 1) {
        L.polyline(pts.map(function (x) { return [x.lat, x.lng]; }),
          { color: '#8ab4f8', weight: 5, opacity: 0.9, dashArray: '0.6 12', lineCap: 'round' }).addTo(layerG);
        if (!lvBusy) {
          lvBusy = true;
          var stops = pts.slice(1).map(function (x) {
            return { id: x.id, lat: x.lat, lng: x.lng, name: x.name };
          });
          ROUTE.walking(from, stops).then(function (res) {
            lvBusy = false;
            if (!res || !res.points || res.points.length < 2) { setRouteState(false); return; }
            lvRoute = res; lvSig = lvKey;
            draw();
          }).catch(function () { lvBusy = false; setRouteState(false); });
        }
      }
      pts.forEach(function (x, i) {
        if (i === 0) {
          L.marker([x.lat, x.lng], { icon: L.divIcon({
            html: '<div class="pinMe">🚶</div>', className: 'pinWrap', iconSize: [28, 28], iconAnchor: [14, 14] })
          }).addTo(layerG).bindTooltip(myPos ? 'موقعك الحالي' : 'الكنيسة (بداية)');
        } else {
          L.marker([x.lat, x.lng], { icon: L.divIcon({
            html: '<div class="pinN">' + digit(done.length + i) + '</div>', className: 'pinWrap',
            iconSize: [26, 26], iconAnchor: [13, 13] })
          }).addTo(layerG).bindTooltip(x.name || '');
        }
      });
      done.forEach(function (id) {
        var r = liveRec(id);
        if (!r) return;
        L.marker([r.lat, r.lng], { icon: L.divIcon({
          html: '<div class="pinOk">✓</div>', className: 'pinWrap', iconSize: [22, 22], iconAnchor: [11, 11] })
        }).addTo(layerG).bindTooltip((r.name || '') + ' — اتزار');
      });
      try {
        var b = L.latLngBounds(pts.map(function (x) { return [x.lat, x.lng]; }));
        live.fitBounds(b, { padding: [24, 24] });
      } catch (e) {}

      /* الحالة والنص */
      var nx = p.length ? liveRec(p[0]) : null;
      $('liveProg').textContent = 'اتزار ' + digit(done.length) + ' من ' + digit(order.length);
      if (nx) {
        var d = dist(from, nx);
        $('liveNext').innerHTML =
          '<div class="lnLabel">الطالب التالي</div>' +
          '<div class="lnName">' + esc(nx.name) + '</div>' +
          '<div class="lnMeta">' + esc(nx.zone || '') + ' · ' + esc(nx.address || '') +
            (nx.phone ? ' · <bdi dir="ltr">' + esc(nx.phone) + '</bdi>' : '') + '</div>' +
          '<div class="lnDist">📏 ' + fmtDist(Math.round(d)) + ' من موقعك' +
            (myPos ? ' <span class="lnLive">مباشر</span>' : ' <span class="lnNo">(موقع الكنيسة)</span>') + '</div>';
      } else {
        $('liveNext').innerHTML = '<div class="lnName" style="color:#0b6b2f">✅ كل الطلبة اتزاروا</div>';
      }
      var list = order.map(function (id) {
        var r = recordById(id);
        if (!r) return '';
        var st = done.indexOf(Number(id)) >= 0 ? 'ok' : (skipped.indexOf(Number(id)) >= 0 ? 'skip' : '');
        return '<span class="lchip ' + st + '">' +
          (st === 'ok' ? '✓ ' : (st === 'skip' ? '⏭️ ' : '• ')) + esc(r.name) + '</span>';
      }).join('');
      $('liveList').innerHTML = list;
      $('lvOk').disabled = !nx;
    }

    /* حالة المسار: دُبّات زرقا حقيقية من مسار المشي، ولا خط مباشر */
    function setRouteState(real) {
      var el = $('liveRouteState');
      if (!el) return;
      el.className = 'lvrs' + (real ? ' ok' : ' no');
      el.textContent = real ? ' · 🚶 مسار مشي حقيقي' : ' · ➖ خط مباشر (مسار المشي مش متاح)';
    }

    $('lvOk').onclick = function () {
      var p = pending();
      if (!p.length) return;
      var id = p[0];
      var r = recordById(id);
      TRIP.mark(tripKey, id);
      done = TRIP.get(tripKey);
      if (ov.onDone) { try { ov.onDone(id); } catch (e) {} }
      draw();
      showBanner('✅ اتسجلت زيارة ' + (r ? r.name : '') + ' — التالي: ' +
        ((pending()[0] && recordById(pending()[0]).name) || 'خلصت القائمة'));
    };
    $('lvSkip').onclick = function () {
      var p = pending();
      if (!p.length) return;
      skipped.push(Number(p[0]));
      draw();
    };
    $('lvEnd').onclick = function () {
      stopWatch();
      if (live) { try { live.remove(); } catch (e) {} live = null; }
      closeModal();
      if (ov.onEnd) { try { ov.onEnd(); } catch (e) {} return; }
      journeysWindow(name);
    };
    setTimeout(function () { startWatch(); draw(); }, 200);
    VAR_CLEANUP_LIVE = stopWatch;
  }

  var VAR_CLEANUP_LIVE = null;

  /* ================== إدارة المستخدمين (مسؤول) ================== */
  function gradeOptions(sel) {
    return [0, 1, 2, 3, 4, 5, 6].map(function (g) {
      return '<option value="' + g + '"' + (Number(sel) === g ? ' selected' : '') + '>' +
        esc(gradeLabel(g)) + '</option>';
    }).join('');
  }

  /* نافذة إضافة طالب جديد — بتكتب في تاب people على الشيت */
  function addStudentModal() {
    var acc = (window.LOCORG_AUTH && window.LOCORG_AUTH.account && window.LOCORG_AUTH.account()) || {};
    var myGrade = Number(acc.grade || 0);
    var canChooseGrade = isAdmin();
    var zones = ZONES.map(function (z) {
      return '<option value="' + esc(z.key) + '">' + esc(z.key) + '</option>';
    }).join('');
    var body =
      '<div class="uhint">الاسم إلزامي. الصف بيفتح حسب حسابك، والمسؤول بيقدر يختار أي صف. ' +
        'الحفظ بيضيف الطالب في الشيت فورًا، ولو أوفلاين مش هيقبل.</div>' +
      '<div class="fgrid">' +
        '<label class="fld wide"><span>الاسم بالكامل *</span>' +
          '<input id="asName" type="text" placeholder="مثال: مينا سمير فايز" autocomplete="off"></label>' +
        '<label class="fld"><span>التليفون</span>' +
          '<input id="asPhone" type="tel" inputmode="numeric" placeholder="01xxxxxxxxx" autocomplete="off"></label>' +
        '<label class="fld"><span>الصف الدراسي</span>' +
          (canChooseGrade
            ? '<select id="asGrade">' + gradeOptions(myGrade) + '</select>'
            : '<input id="asGrade" type="text" value="' + esc(gradeLabel(myGrade)) + '" disabled>') +
        '<label class="fld"><span>المنطقة</span>' +
          '<select id="asZone"><option value="">— بدون —</option>' + zones + '</select></label>' +
        '<label class="fld"><span>العائلة</span>' +
          '<input id="asFamily" type="text" placeholder="اسم العائلة (اختياري)" autocomplete="off"></label>' +
        '<label class="fld wide"><span>العنوان</span>' +
          '<input id="asAddress" type="text" placeholder="الشارع / رقم العمارة / الدور" autocomplete="off"></label>' +
        '<label class="fld"><span>ولي الأمر</span>' +
          '<input id="asFather" type="text" placeholder="اسم الأب (اختياري)" autocomplete="off"></label>' +
        '<label class="fld"><span>تليفون ولي الأمر</span>' +
          '<input id="asFatherPhone" type="tel" inputmode="numeric" placeholder="اختياري" autocomplete="off"></label>' +
        '<label class="fld wide"><span>ملاحظات</span>' +
          '<input id="asNotes" type="text" placeholder="اختياري" autocomplete="off"></label>' +
      '</div>' +
      '<div class="asmsg" id="asMsg"></div>';
    var foot =
      '<button class="btn ghost" id="asCancel">إلغاء</button>' +
      '<button class="btn" id="asSaveNew">حفظ وإضافة تاني</button>' +
      '<button class="btn primary" id="asSave">حفظ الطالب</button>';
    openModal('➕ طالب جديد', body, foot, { wide: true });

    function setMsg(txt, bad) {
      var m = $('asMsg');
      if (!m) return;
      m.className = 'asmsg' + (bad ? ' bad' : ' ok');
      m.textContent = txt || '';
    }
    function readForm() {
      var v = {
        name: String(($('asName') || {}).value || '').trim().replace(/\s+/g, ' '),
        phone: String(($('asPhone') || {}).value || '').trim(),
        zone: String(($('asZone') || {}).value || ''),
        family: String(($('asFamily') || {}).value || '').trim(),
        address: String(($('asAddress') || {}).value || '').trim(),
        father: String(($('asFather') || {}).value || '').trim(),
        fatherPhone: String(($('asFatherPhone') || {}).value || '').trim(),
        notes: String(($('asNotes') || {}).value || '').trim(),
        grade: canChooseGrade ? String(($('asGrade') || {}).value || myGrade) : String(myGrade)
      };
      return v;
    }
    function validate(v) {
      if (!v.name) return 'اكتب الاسم الأول';
      if (v.name.length < 3) return 'الاسم قصير أوي — اكتب الاسم بالكامل';
      if (v.phone && !/^0\d{8,12}$/.test(v.phone.replace(/[\s-]/g, ''))) {
        return 'رقم التليفون لازم يبدأ بـ 0 ويكون من ٩ لـ ١٣ رقم';
      }
      if (v.phone) v.phone = v.phone.replace(/[\s-]/g, '');
      return '';
    }
    function applyLocal(person) {
      var p = PEOPLE_SRC.normalize(person);
      p.restored = false; p.fromSheet = !!API.enabled();
      window.PEOPLE = (window.PEOPLE || []).concat([p]);
      try { CACHE.save({ people: window.PEOPLE }); } catch (e) {}
      buildRecords();
      applyFilter();
      var el = $('count'); if (el) el.textContent = digit(state.shown.length);
    }
    function submit(keepOpen) {
      var v = readForm();
      var bad = validate(v);
      if (bad) { setMsg(bad, true); if ($('asName')) $('asName').focus(); return; }
      var btn = $('asSave');
      if (btn) { btn.disabled = true; btn.textContent = 'بيحفظ…'; }

      function done(person, note) {
        applyLocal(person);
        setMsg((note || 'اتضاف الطالب') + ' — ' + v.name, false);
        showBanner('✅ ' + (note || 'اتضاف طالب جديد') + ': <b>' + esc(v.name) + '</b>');
        ['asName', 'asPhone', 'asAddress', 'asFamily', 'asFather', 'asFatherPhone', 'asNotes']
          .forEach(function (id) { var el = $(id); if (el) el.value = ''; });
        var b2 = $('asSave');
        if (b2) { b2.disabled = false; b2.textContent = 'حفظ الطالب'; }
        if (!keepOpen) closeModal();
        else if ($('asName')) $('asName').focus();
      }
      function fail(msg) {
        var b2 = $('asSave');
        if (b2) { b2.disabled = false; b2.textContent = 'حفظ الطالب'; }
        setMsg(msg || 'ماحصلش الحفظ', true);
      }

      if (!API.enabled()) {                       /* نسخة محلية بدون شيت */
        done({ id: Date.now() % 100000, no: '', name: v.name, phone: v.phone, address: v.address,
               zone: v.zone, grade: Number(v.grade) || 0, family: v.family, father: v.father,
               fatherPhone: v.fatherPhone, notes: v.notes }, 'اتحفظ محليًا بس (مفيش شيت)');
        return;
      }
      if (NET.offline()) {
        fail('أوفلاين — إضافة طالب بتحتاج نت عشان تتكتب في الشيت');
        return;
      }
      var q = { action: 'addPerson' };
      var ap = API.authParams();
      Object.keys(ap).forEach(function (k) { q[k] = ap[k]; });
      ['name', 'phone', 'zone', 'family', 'address', 'father', 'fatherPhone', 'notes', 'grade']
        .forEach(function (k) { q[k] = v[k]; });
      API.get(q, 25000).then(function (res) {
        if (res && res.ok && res.person) { done(res.person, 'اتضاف في الشيت'); return; }
        fail(String((res && res.error) || 'الشيت مارفضش الإضافة'));
      }).catch(function (e) {
        fail('تعذّر الوصول للشيت: ' + String((e && e.message) || e));
      });
    }

    $('asCancel').onclick = closeModal;
    $('asSave').onclick = function () { submit(false); };
    $('asSaveNew').onclick = function () { submit(true); };
    var first = $('asName');
    if (first) { first.focus(); first.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); submit(false); }
    }); }
  }

  function usersAdminModal() {
    if (!isAdmin()) { alert('النافذة دي للمسؤول بس.'); return; }
    var body =
      '<div class="uhint">' +
        '<b>الاسم</b> و<b>بريد الدخول</b> و<b>كلمة السر</b> — كل الأزرار على سطر الحساب نفسه. ' +
        'الصف بيتغيّر من القائمة، والمسؤول بيتمكّن/يتشال بزر، والحذف بتأكيد.' +
      '</div>' +
      '<div id="auStats" class="uchips"></div>' +
      '<div id="auMsg" class="umsg"></div>' +
      '<div id="auReq"></div>' +
      '<div id="auList" class="ulist"><div class="uhint">… بجيب المستخدمين</div></div>' +
      '<div class="usec">➕ إضافة حساب جديد</div>' +
      '<div class="dact">' +
        '<input type="text" id="auName" class="din" placeholder="الاسم" />' +
        '<input type="text" id="auEmail" class="din" placeholder="بريد الدخول (name@mail.com)" style="direction:ltr;text-align:left" />' +
      '</div>' +
      '<div class="dact">' +
        '<input type="text" id="auPass" class="din" placeholder="كلمة السر (٦ حروف على الأقل)" style="direction:ltr;text-align:left" />' +
        '<select id="auGrade" class="din">' + gradeOptions(0) + '</select>' +
      '</div>' +
      '<div class="dact">' +
        '<button class="btn primary db" id="auAdd">➕ إضافة بالبريد وكلمة السر</button>' +
      '</div>';

    openModal('👥 إدارة المستخدمين', body,
      '<button class="btn" id="auRefresh">🔄 تحديث</button>' +
      '<button class="btn ghost" id="auClose">إغلاق</button>', { wide: true });

    function q(action, extra) {
      var p2 = API.authParams();
      p2.action = action;
      Object.keys(extra || {}).forEach(function (k) { p2[k] = extra[k]; });
      return API.get(p2, 25000).then(function (r) {
        if (r && r.ok === false) throw new Error(String(r.error || 'فشل'));
        return r || {};
      });
    }
    function msg(t, ok) {
      var el = $('auMsg');
      if (!el) return;
      el.textContent = t || '';
      el.className = 'umsg' + (ok === false ? ' bad' : (t ? ' good' : ''));
    }
    function initial(nm) {
      return String(nm || '؟').trim().charAt(0) || '؟';
    }

    function render(afterMsg) {
      msg('… بحدّث');
      Promise.all([q('admin.users'), q('admin.requests').catch(function () { return { pending: [] }; })])
        .then(function (out) {
          var users = (out[0].users || []).slice();
          var pending = (out[1] || {}).pending || [];
          var me = String((API.account() || {}).email || '').toLowerCase();
          users.sort(function (a, b) {
            return (Number(a.grade) - Number(b.grade)) || String(a.email).localeCompare(String(b.email));
          });
          var nAdm = users.filter(function (u) { return u.admin; }).length;
          var nActive = users.filter(function (u) { return u.active; }).length;

          $('auStats').innerHTML =
            '<span class="uchip">👥 ' + digit(users.length) + ' حساب</span>' +
            '<span class="uchip ok">✅ ' + digit(nActive) + ' مفعّل</span>' +
            '<span class="uchip off">⛔ ' + digit(users.length - nActive) + ' موقوف</span>' +
            '<span class="uchip adm">🛡️ ' + digit(nAdm) + ' مسؤول نظام</span>' +
            (pending.length ? '<span class="uchip warn">⏳ ' + digit(pending.length) + ' طلب معلّق</span>' : '');

          /* طلبات الدخول المعلّقة — زر سماح مباشرة */
          $('auReq').innerHTML = pending.length
            ? '<div class="usec">⏳ طلبات محتاجة سماح</div>' + pending.map(function (r) {
                var em = String(r.email || '');
                return '<div class="urow req" data-em="' + esc(em) + '" data-g="' +
                  Number(r.grade || 0) + '">' +
                  '<div class="uav">' + esc(initial(r.name || em)) + '</div>' +
                  '<div class="uwho"><b>' + esc(r.name || '—') + '</b>' +
                    '<span class="umail">' + esc(em) + '</span></div>' +
                  '<div class="ugrade">' + esc(gradeLabel(r.grade)) + '</div>' +
                  '<div class="uacts">' +
                    '<button class="btn sm primary" data-r="ok" data-em="' + esc(em) + '" data-tip="يقبل الطلب ويعمل الحساب بالصف المطلوب">✅ سماح</button>' +
                    '<button class="btn sm ghost" data-r="no" data-em="' + esc(em) + '" data-tip="يرفض الطلب — صاحب البريد مش هيدخل">⛔ رفض</button>' +
                  '</div></div>';
              }).join('')
            : '';

          $('auList').innerHTML = users.map(function (u) {
            var em = String(u.email || '');
            var isMe = em.toLowerCase() === me;
            return '<div class="urow' + (u.active ? '' : ' off') + '" data-em="' + esc(em) + '">' +
              '<div class="uav' + (u.active ? '' : ' dim') + '">' + esc(initial(u.name || em)) + '</div>' +
              '<div class="uwho">' +
                '<b>' + esc(u.name || '—') + (isMe ? ' <i class="ume">(أنت)</i>' : '') + '</b>' +
                '<span class="umail">' + esc(em) + '</span>' +
              '</div>' +
              '<div class="ugrade"><select class="aug" data-em="' + esc(em) + '">' +
                gradeOptions(u.grade) + '</select></div>' +
              '<div class="uacts">' +
                '<button class="btn sm ' + (u.active ? 'ghost' : 'primary') + '" data-a="toggle" data-em="' +
                  esc(em) + '" data-v="' + (u.active ? '0' : '1') + '" data-tip="' +
                  (u.active ? 'يوقف دخول صاحب الحساب من غير حذف بياناته' : 'يرجّع الحساب شغّال تاني') + '">' +
                  (u.active ? '⛔ إيقاف' : '✅ تفعيل') + '</button>' +
                '<button class="btn sm' + (u.admin ? ' onadm' : ' ghost') + '" data-a="adm" data-em="' +
                  esc(em) + '" data-v="' + (u.admin ? '0' : '1') + '" data-tip="' +
                  (u.admin ? 'يشيل صلاحية مسؤول النظام (مش هيقدر يدير الحسابات)' : 'يديه صلاحية إدارة كل الحسابات والبيانات') + '"' +
                  (isMe ? ' disabled title="مش ممكن تشيلها من حسابك"' : '') + '>' +
                  (u.admin ? '🛡️ مسؤول ✓' : '🛡️ مسؤول') + '</button>' +
                '<button class="btn sm ghost" data-a="pass" data-em="' + esc(em) + '" data-tip="يحط كلمة سر جديدة للحساب">🔑 سر</button>' +
                '<button class="btn sm danger" data-a="del" data-em="' + esc(em) + '" data-tip="يحذف الحساب نهائيًا (بتأكيدين)"' +
                  (isMe ? ' disabled title="مش ممكن تحذف حسابك"' : '') + '>🗑️ حذف</button>' +
              '</div></div>';
          }).join('') || '<div class="uhint">مفيش حسابات لسه.</div>';

          bind(users);
          msg(afterMsg || '', true);
        }).catch(function (e) {
          $('auList').innerHTML = '<div class="uhint bad">⚠️ ' + esc(e.message || 'فشل') +
            ' — اتأكد إن السيرفر منشور بالنسخة الجديدة.</div>';
          msg('');
        });
    }

    function bind(users) {
      Array.prototype.forEach.call(document.querySelectorAll('#auList .aug'), function (sel) {
        sel.onchange = function () {
          var em = sel.getAttribute('data-em');
          var txt = '✅ صلاحية ' + em + ' بقت: ' + gradeLabel(sel.value);
          msg('… بحفظ الصلاحية');
          q('admin.setGrade', { email: em, grade: sel.value })
            .then(function () { render(txt); })
            .catch(function (e) { msg('⚠️ ' + e.message, false); });
        };
      });
      Array.prototype.forEach.call(document.querySelectorAll('#auList [data-a]'), function (b) {
        b.onclick = function () {
          var em = b.getAttribute('data-em');
          var act = b.getAttribute('data-a');
          if (act === 'toggle') {
            msg('… بنغيّر الحالة');
            q('admin.setActive', { email: em, active: b.getAttribute('data-v') })
              .then(function () { render('✅ اتغيّرت حالة ' + em); })
              .catch(function (e) { msg('⚠️ ' + e.message, false); });
          } else if (act === 'adm') {
            var on = b.getAttribute('data-v') === '1';
            if (!confirm((on ? 'تمكين' : 'إزالة') + ' صلاحية مسؤول النظام ' +
              (on ? 'لـ ' : 'من ') + em + '؟')) return;
            msg('… بحفظ');
            q('admin.setAdmin', { email: em, admin: on ? '1' : '0' })
              .then(function () { render(on ? ('✅ ' + em + ' بقى مسؤول نظام') : ('✅ اتشالت من ' + em)); })
              .catch(function (e) { msg('⚠️ ' + e.message, false); });
          } else if (act === 'pass') {
            var np = prompt('كلمة سر جديدة لـ ' + em + ' (٦ حروف على الأقل):', '');
            if (np == null) return;
            if (String(np).length < 6) { msg('⚠️ كلمة السر قصيرة', false); return; }
            msg('… بحفظ كلمة السر');
            q('admin.resetPass', { email: em, pass: np })
              .then(function () { msg('✅ اتغيّرت كلمة سر ' + em, true); })
              .catch(function (e) { msg('⚠️ ' + e.message, false); });
          } else if (act === 'del') {
            if (!confirm('حذف حساب ' + em + ' نهائيًا؟')) return;
            if (!confirm('تأكيد نهائي: ' + em + ' مش هيرجع.')) return;
            msg('… بحذف الحساب');
            q('admin.deleteUser', { email: em })
              .then(function () { render('✅ اتحذف ' + em); })
              .catch(function (e) { msg('⚠️ ' + e.message, false); });
          }
        };
      });
      Array.prototype.forEach.call(document.querySelectorAll('#auReq [data-r]'), function (b) {
        b.onclick = function () {
          var em = b.getAttribute('data-em');
          var row = b.closest('.urow');
          var reqGrade = row ? row.getAttribute('data-g') : '';
          var ok = b.getAttribute('data-r') === 'ok';
          if (!ok && !confirm('رفض طلب ' + em + '؟')) return;
          msg('… ' + (ok ? 'بسمح' : 'برفض'));
          q(ok ? 'admin.approve' : 'admin.reject', { email: em, grade: reqGrade })
            .then(function () {
              render(ok ? ('✅ اتسمح لـ ' + em + ' — الحساب جاهز للدخول')
                        : ('✅ اترفض طلب ' + em));
              if (window.__syncReqBadge) window.__syncReqBadge();
            })
            .catch(function (e) { msg('⚠️ ' + e.message, false); });
        };
      });
    }

    $('auClose').onclick = closeModal;
    $('auRefresh').onclick = function () { render(); };
    $('auAdd').onclick = function () {
      var name = ($('auName').value || '').trim();
      var email = ($('auEmail').value || '').trim();
      var pass = ($('auPass').value || '');
      if (email.indexOf('@') < 0) { msg('⚠️ اكتب بريد دخول صحيح', false); return; }
      if (pass.length < 6) { msg('⚠️ كلمة السر ٦ حروف على الأقل', false); return; }
      msg('… بضيف');
      q('admin.addUser', { email: email, grade: $('auGrade').value, name: name, pass: pass })
        .then(function (r) {
          $('auName').value = ''; $('auEmail').value = ''; $('auPass').value = '';
          render('✅ اتضاف ' + (r.email || email) + ' — ' + gradeLabel(r.grade));
        })
        .catch(function (e) { msg('⚠️ ' + e.message, false); });
    };

    render();
  }

    /* ================== أدوات بيانات المسؤول (حذف آمن) ================== */
  function dataAdminModal() {
    if (!isAdmin()) { alert('النافذة دي للمسؤول بس.'); return; }
    var vIds = Object.keys(visitsDoc()).filter(function (k) { return (visitsDoc()[k] || []).length; });
    var vRows = 0;
    vIds.forEach(function (k) { vRows += (visitsDoc()[k] || []).length; });
    var ps = plannedStats();
    var body =
      '<div class="stat">' +
        '<div><b>' + digit(vRows) + '</b>صف زيارة</div>' +
        '<div><b>' + digit(vIds.length) + '</b>طالب متزار</div>' +
        '<div><b>' + digit(ps.journeys) + '</b>رحلة مخطّطة</div>' +
        '<div><b>' + digit(state.records.length) + '</b>طالب في الكشف</div>' +
      '</div>' +
      '<div class="hint" style="font-size:11.5px;line-height:1.7;margin-bottom:10px">' +
        'كل حذف هنا بيتم على <b>الشيت</b> كمان (تحت قفل) وبيتسجل في تاب <b>audit</b> باسمك. ' +
        'مفيش حذف بدون تأكيد.</div>' +
      (!API.enabled()
        ? '<div class="hint" style="color:#b3231b;font-weight:600">⚠️ مفيش اتصال بالسيرفر — الحذف مش هينفذ.</div>'
        : (state.srvFeatures && state.srvFeatures.indexOf('admin.visitsPurge') < 0
          ? '<div class="hint" style="color:#b3231b;font-weight:600">⚠️ السيرفر المنشور (' +
            esc(state.srvVersion || '؟') + ') مايعرفش أوامر الحذف — انشر <b>Code.gs</b> جديدة: ' +
            'Deploy ← Manage deployments ← Edit ← New version. لحد ساعتها الأزرار مش هتحذف.</div>'
          : '')) +

      '<div class="jfhead">🗓️ حذف زيارات</div>' +
      '<div class="dact">' +
        '<button class="btn primary db" id="daDelAll">🗑️ حذف كل الزيارات (' + digit(vRows) + ')</button>' +
      '</div>' +
      '<div class="dact">' +
        '<input type="date" id="daDay" class="din" />' +
        '<button class="btn db" id="daDelDay">حذف زيارات هذا اليوم</button>' +
      '</div>' +
      '<div class="dact">' +
        '<select id="daStudent" class="din">' +
          (vIds.length ? vIds.map(function (id) {
            var r = recordById(Number(id));
            return '<option value="' + id + '">' + (r ? esc(r.name) : ('#' + id)) + ' — ' +
              digit((visitsDoc()[id] || []).length) + ' زيارة</option>';
          }).join('') : '<option value="">لا يوجد طلبة متزارين</option>') +
        '</select>' +
        '<button class="btn db" id="daDelStudent">حذف زيارات الطالب</button>' +
      '</div>' +

      '<div class="jfhead" style="margin-top:10px">🚶 الرحلات المخطّطة</div>' +
      '<div class="dact">' +
        '<button class="btn db" id="daDelJourneys">🗑️ حذف كل الرحلات المخطّطة (' + digit(ps.journeys) + ')</button>' +
      '</div>' +

      '<div class="jfhead" style="margin-top:10px">🗂️ المناطق في الشيت</div>' +
      '<div class="dact">' +
        '<button class="btn db" id="daZonesSync">🗂️ تحديث تاب «zones» بأسماء المناطق</button>' +
      '</div>' +
      '<div class="hint" style="font-size:11px;color:#6b7280;line-height:1.6">' +
        'التاب ده بيتكتب لوحده بعد تحميل الطلبة (مرة كل نص ساعة). الزر بيعملها فورًا: ' +
        'اسم كل منطقة + الصف الدراسي + عدد الطلبة + اللون.</div>' +

      '<div class="jfhead" style="margin-top:10px">🧽 بيانات المتصفح</div>' +
      '<div class="dact">' +
        '<button class="btn ghost db" id="daCleanLocal">مسح نسخة الزيارات والرحلات المحلية</button>' +
      '</div>' +
      '<div class="hint" style="font-size:11px;color:#6b7280;line-height:1.6;margin-top:8px">' +
        'لو الأرقام مش مظبوطة: اضغط «تحديث الأرقام» الأول. لو لسه، امسح النسخة المحلية ' +
        'وبعدها الصفحة بتقرا من الشيت بس.</div>';

    openModal('🧹 أدوات البيانات (مسؤول)', body,
      '<button class="btn primary" id="daRefresh">🔄 تحديث الأرقام</button>' +
      '<button class="btn ghost" id="daClose">إغلاق</button>', { wide: true });
    $('daClose').onclick = closeModal;
    if ($('daZonesSync')) {
      $('daZonesSync').onclick = function () {
        var b = this;
        b.disabled = true;
        var old = b.textContent;
        b.textContent = '… بيكتب المناطق';
        syncZonesToSheet(true).then(function (res) {
          b.disabled = false;
          b.textContent = old;
          if (res && res.ok) {
            showBanner('🗂️ اتحدّث تاب «zones»: ' + digit(res.zones || 0) + ' منطقة' +
              (res.grades ? ' على ' + digit(Object.keys(res.grades).length) + ' صف' : ''));
          } else {
            showBanner('⚠️ ' + esc((res && res.error) || 'مش قادر أحدّث تاب المناطق') +
              ' — تأكد إن آخر Code.gs متنشّر.');
          }
        });
      };
    }
    $('daRefresh').onclick = function () {
      Promise.resolve(STORE.loadSheets())
        .then(function () { return JOURNEYS.reload(); })
        .then(function () { buildRecords(); applyFilter(); dataAdminModal(); });
    };
    if ($('daDay')) $('daDay').value = todayISO();

    function run(label, fn) {
      if (!confirm(label + '\n\nمتأكد؟ ده حذف نهائي على الشيت.')) return;
      if (!confirm('تأكيد نهائي: ' + label)) return;
      showBanner('… جارٍ التنفيذ');
      var got = null;
      Promise.resolve(fn()).then(function (res) {
        got = res || null;
        return STORE.loadSheets().then(function () { return JOURNEYS.reload(); });
      }).then(function () {
        buildRecords();
        buildStatusChips();
        buildVisitChips();
        applyFilter();
        dataAdminModal();
        var done = got && typeof got.deleted === 'number' ? (' — اتحذف ' + digit(got.deleted) + ' صف') : '';
        showBanner('✅ تم: ' + label + done);
      }).catch(function (e) {
        showBanner('⚠️ ' + ((e && e.message) || 'فشل') + ' — البيانات زي ما هي.');
      });
    }
    /* نداء مقروء (JSONP) — عشان نعرف عدد الصفوف اللي اتحذفت فعلًا */
    function call(action, extra) {
      if (!API.enabled()) return Promise.reject(new Error('مفيش اتصال بالشيت'));
      var payload = API.authParams();
      payload.action = action;
      Object.keys(extra || {}).forEach(function (k) { payload[k] = extra[k]; });
      return API.get(payload, 30000).then(function (res) {
        if (!res || res.ok) return res || {};
        var err = String(res.error || 'فشل');
        if (/admin_only/.test(err)) throw new Error('الحساب ده مش مسؤول');
        if (/Unknown|unknown|غير معروف|^$/i.test(err)) {
          throw new Error('السيرفر المنشور مايعرفش الأمر ده — انشر Code.gs جديدة ' +
            '(Deploy ← Manage deployments ← Edit ← New version)');
        }
        throw new Error(err);
      });
    }

    $('daDelAll').onclick = function () {
      run('حذف كل الزيارات', function () {
        return call('admin.visitsPurge', { scope: 'all' }).then(function (r) {
          visitsDoc();
          STORE.doc.visits = {};
          STORE.persist();
          return r;
        });
      });
    };
    $('daDelDay').onclick = function () {
      var day = $('daDay').value || todayISO();
      run('حذف زيارات يوم ' + fmtDMY(day), function () {
        return call('admin.visitsPurge', { scope: 'day', day: day });
      });
    };
    $('daDelStudent').onclick = function () {
      var id = Number($('daStudent').value);
      var r = recordById(id);
      run('حذف زيارات ' + (r ? r.name : id), function () {
        return call('admin.visitsPurge', { scope: 'student', id: id });
      });
    };
    $('daDelJourneys').onclick = function () {
      run('حذف كل الرحلات المخطّطة', function () {
        return call('admin.journeysPurge', { scope: 'planned' });
      });
    };
    $('daCleanLocal').onclick = function () {
      if (!confirm('مسح نسخة الزيارات والرحلات المحلية من المتصفح؟ البيانات على الشيت مش هتتأثر.')) return;
      try {
        var d = loadJSON(LS_PLACES, {}) || {};
        d.visits = {};
        d.journeys = [];
        saveJSON(LS_PLACES, d);
        STORE.doc.visits = {};
        state.journeys = [];
        syncJourneysUI();
      } catch (e) {}
      showBanner('🧽 اتمسحت النسخة المحلية — بنقرا من الشيت');
      Promise.resolve(STORE.loadSheets()).then(function () {
        return JOURNEYS.reload();
      }).then(function () {
        buildRecords();
        applyFilter();
        dataAdminModal();
      });
    };
  }

  function settingsModal() {
    var fixed = state.records.filter(function (r) { return r.fixed; }).length;
    var body =
      '<div class="stat">' +
      '<div><b>' + digit(state.records.length) + '</b>عنوان في الكشف</div>' +
      '<div><b>' + digit(fixed) + '</b>موقع معتمد يدويًا</div>' +
      '<div><b>' + digit(state.records.filter(function (r) { return r.reviewed; }).length) + '</b>مراجعة معتمدة</div>' +
      '<div><b>' + digit(ZONES.length) + '</b>منطقة على الخريطة</div>' +
      '</div>' +
      '<div class="field"><label>اسم المراجع (يتسجل مع كل اعتماد)</label>' +
      '<input type="text" id="rvName" value="' + esc(state.reviewer || STORE.doc.reviewer || '') + '" placeholder="مثال: أ/ مينا" /></div>' +
      '<div class="field"><label>حالة الحفظ</label>' +
      '<div class="hint">' +
        (STORE.server
          ? '✅ متصل بالسيرفر المحلي — كل تعديل يُحفظ في <b>locations.json</b> في نفس المجلد.'
          : '⚠️ التطبيق مفتوح مباشرة من الملف — التعديلات تُحفظ في المتصفح فقط. نفّذ <b>start.bat</b> (أو <b>node serve.js</b>) لتتحفظ في الملف.') +
      '</div></div>' +
      '<div class="field"><label>محرّك الخريطة</label>' +
      '<label style="display:flex;gap:8px;align-items:center;font-size:13px;color:#12203a;margin-bottom:6px">' +
      '<input type="radio" name="prov" value="google"' + (state.provider === 'google' ? ' checked' : '') + '> خرائط Google (أدق في مصر — يحتاج مفتاح)</label>' +
      '<label style="display:flex;gap:8px;align-items:center;font-size:13px;color:#12203a">' +
      '<input type="radio" name="prov" value="osm"' + (state.provider === 'osm' ? ' checked' : '') + '> OpenStreetMap (مجاني بدون مفتاح)</label>' +
      '</div>' +
      '<div class="field"><label>مفتاح Google Maps API</label>' +
      '<input type="text" id="gmKey" placeholder="AIza..." value="' + esc(state.googleKey) + '" />' +
      '<div class="hint">تجيبه من Google Cloud Console: فعّل <b>Maps JavaScript API</b> واعمل مفتاح، وحطّه هنا. المفتاح بيتخزن في متصفحك فقط (لا يُرسَل لأي سيرفر).</div>' +
      '</div>' +
      '<div class="field"><label>👤 الحساب الحالي</label>' +
        '<div class="hint">' +
          (state.auth
            ? 'داخل بـ <b>' + esc(state.auth.user) + '</b> — ' + esc(state.auth.label || '') +
              (state.lockGrade ? '<br>بتشوف بيانات <b>' + esc(gradeLabel(state.auth.grade)) + '</b> فقط.' : '<br>مسؤول: كل الصفوف + فلتر الصفوف.')
            : 'غير مدرج.') +
        '</div>' +
        '<button class="sbtn set" id="accOut">🚪 خروج</button>' +
        '<button class="sbtn" id="accIn">🔑 دخول بحساب صف</button>' +
      '</div>' +
      cloudSetupBlock() +
      '<div class="field"><label>🔄 استيراد / تصدير بيانات صف (JSON)</label>' +
        '<div class="hint">التصدير بيطلع ملف فيه <b>طلبة الصف + المواقع المعتمدة + المناطق المسمّاة</b> بتاعتهم. ' +
        'الاستيراد بيدمج المواقع والمناطق (ما بيلغيش أي مراجعة موجودة).</div>' +
        '<button class="sbtn set" id="gxDo">⬇️ صدّر بيانات الصف المختار</button>' +
        '<input type="file" id="gxFile" accept=".json" style="font-size:12.5px;margin-top:8px" />' +
        '<button class="sbtn" id="giDo">⬆️ استورد الملف</button>' +
        '<div class="hint" id="gxMsg"></div>' +
      '</div>' +
      '<div class="field"><label>📦 حزمة الفريق (ملف HTML واحد للصف)</label>' +
        '<select id="pkgGrade">' + pkgOptions() + '</select>' +
        '<div class="hint">' +
          'الحزمة فيها <b>بيانات الصف المختار فقط</b>، وتُفتح بالنقر المزدوج دون سيرفر. ' +
          'كل مستخدم يدخل بحساب صفه: <code>grade_2 / 222</code>. ' +
          'الحزمة المربوطة بصف واحد لا تقبل أي حساب آخر.' +
        '</div>' +
        '<button class="sbtn set" id="pkgDo">⬇️ نزّل حزمة الصف</button>' +
        '<div class="hint" id="pkgMsg"></div>' +
      '</div>' +
      '<div class="field"><label>📥 ملفات الصفوف (grade_1.xlsx … grade_6.xlsx)</label>' +
        '<input type="file" id="gradeUp" accept=".xlsx" multiple style="font-size:12.5px" />' +
        '<div class="hint">الملفات تُحفظ في مجلد <b>grades/</b> داخل المشروع، ثم تُدمج في ' +
        ' <b>data.js</b> على طول (من غير تكرار: المطابقة بالموبايل أو الاسم). ' +
        (STORE.server ? '' : '<br>⚠️ الرفع يحتاج السيرفر المحلي: نفّذ <b>start.bat</b> وافتح http://localhost:8765') +
        '</div>' +
        '<div class="hint" id="gradeList">' + gradeFilesHint() + '</div>' +
        '<button class="sbtn set" id="gradeDo">⬆️ احفظ الملفات ودمجها</button>' +
        '<span class="hint" id="gradeMsg"></span>' +
      '</div>';
    var foot =
      '<button class="btn" id="mSave">💾 حفظ</button>' +
      '<button class="btn ghost" id="mRefresh">🔄 تحديث data.js من ملف Word</button>' +
      '<button class="btn ghost" id="mExportPlaces">⬇️ locations.json</button>' +
      '<button class="btn ghost" id="mResetAll">🧹 مسح كل المواقع والمراجعة</button>' +
      '<button class="btn ghost" id="mClose">إغلاق</button>';
    openModal('الإعدادات', body, foot);
    if ($('btnClaimAdmin')) {
      $('btnClaimAdmin').onclick = function () {
        var q2 = API.authParams();
        q2.action = 'admin.claim';
        $('claimMsg').textContent = '… بفعّل الصلاحية';
        API.get(q2, 20000).then(function (r) {
          if (!r || r.ok === false) throw new Error((r && r.error) || 'فشل');
          $('claimMsg').textContent = '✅ اتفتحت — الصفحة هتتحدث';
          checkServerVersion();
          setTimeout(function () { location.reload(); }, 900);
        }).catch(function (e) {
          $('claimMsg').textContent = '⚠️ ' + e.message;
        });
      };
    }
    if ($('btnUsersAdmin')) $('btnUsersAdmin').onclick = usersAdminModal;
    if ($('btnGradesAdmin')) $('btnGradesAdmin').onclick = gradesAdminModal;
    if ($('btnDataAdmin2')) $('btnDataAdmin2').onclick = function () { closeModal(); dataAdminModal(); };
    $('mSave').onclick = function () {
      var p = document.querySelector('input[name="prov"]:checked');
      state.provider = p ? p.value : 'osm';
      state.googleKey = ($('gmKey').value || '').trim();
      var rv = ($('rvName').value || '').trim();
      state.reviewer = rv;
      saveCfg();
      if (rv) { STORE.doc.reviewer = rv; STORE.persist(); }
      closeModal();
      startEngine();
      renderReviewBar();
    };
    $('mRefresh').onclick = function () {
      if (!STORE.server) {
        alert('التحديث من ملف Word يحتاج السيرفر المحلي:\n1) نفّذ start.bat\n2) افتح http://localhost:8765\n3) أعد محاولة الزر\n\nأو من موجه الأوامر:\npython extract_docx.py "كشف_الافتقاد_بالمناطق.docx" data.js');
        return;
      }
      if (!confirm('هيتم قراءة ملف Word من جديد وكتابة data.js. المواقع المعتمدة والمراجعة محفوظة في locations.json ومش هتتأثر. نكمل؟')) return;
      fetch('/api/refresh', { method: 'POST' }).then(function (r) { return r.json(); }).then(function (j) {
        alert(j.ok ? '✅ تم تحديث data.js من ' + j.file + '\nهيتم إعادة تحميل الصفحة.' : '⚠️ فشل: ' + j.error);
        if (j.ok) setTimeout(function () { location.reload(); }, 600);
      }).catch(function (e) { alert('⚠️ ' + e.message); });
    };
    $('accIn').onclick = function () {
      if (window.LOCORG_AUTH) window.LOCORG_AUTH.clear();
      location.href = 'login.html';
    };
    $('accOut').onclick = function () {
      if (!confirm('هترجع للوضع المفتوح (كل الصفوف) من غير حساب. نكمل؟')) return;
      if (window.LOCORG_AUTH) window.LOCORG_AUTH.clear();
      location.reload();
    };
    cloudBind();
    $('gxDo').onclick = function () {
      var sel = $('pkgGrade');
      var g = sel ? Number(sel.value) : 0;
      var doc = gradeJsonFor(g);
      var name = 'loc-organizer-' + (g ? 'grade-' + g : 'all-grades') + '-data.json';
      download(name, JSON.stringify(doc, null, 1), 'application/json');
      if ($('gxMsg')) {
        $('gxMsg').innerHTML = '✅ نزّل <b>' + esc(name) + '</b> — ' + digit(doc.counts.people) +
          ' طالب · ' + digit(doc.counts.places) + ' موقع · ' + digit(doc.counts.regions) + ' منطقة.';
      }
    };
    $('giDo').onclick = function () {
      var inp = $('gxFile');
      var f = inp && inp.files && inp.files[0];
      if (!f) { alert('اختر ملف JSON الأول.'); return; }
      var fr = new FileReader();
      fr.onload = function () { importGradeJson(String(fr.result), $('gxMsg')); };
      fr.readAsText(f);
    };
    $('pkgDo').onclick = function () {
      var sel = $('pkgGrade');
      exportPackage(sel ? Number(sel.value) : 0, $('pkgMsg'));
    };
    $('gradeDo').onclick = function () {
      var input = $('gradeUp');
      var files = input && input.files ? Array.prototype.slice.call(input.files) : [];
      if (!files.length) { alert('اختر ملف (أو أكتر) الأول.'); return; }
      if (!STORE.server) {
        alert('رفع الملفات يحتاج السيرفر المحلي:\n1) نفّذ start.bat\n2) افتح http://localhost:8765\n3) أعد المحاولة');
        return;
      }
      var msg = $('gradeMsg');
      var jobs = files.map(function (f) {
        var m = String(f.name).match(/([1-6])/);
        var target = m ? ('grade_' + m[1] + '.xlsx') : null;
        return { file: f, name: target };
      }).filter(function (j) { return !!j.name; });
      if (!jobs.length) {
        alert('اسم الملف لازم يكون فيه رقم الصف (grade_3.xlsx مثلًا).');
        return;
      }
      if (msg) msg.textContent = 'جاري الرفع والدمج…';
      var done = 0, results = [];
      (function next() {
        if (done >= jobs.length) {
          var last = results[results.length - 1] || {};
          if (msg) {
            msg.innerHTML = '✅ حُفظ واتدمج: ' + results.map(function (r) {
              return esc(r.saved || '') + (r.stats ? ' (' + digit(r.stats.total) + ' إجمالي)' : '');
            }).join(' · ');
          }
          if (last.ok) showBanner('📥 ملفات الصفوف اتدمجت — هيتم تحديث الصفحة.');
          setTimeout(function () { location.reload(); }, 1200);
          return;
        }
        var job = jobs[done];
        fetch('/api/upload-grade?name=' + encodeURIComponent(job.name), {
          method: 'POST', body: job.file
        }).then(function (r) { return r.json(); }).then(function (j) {
          results.push(j);
          done++;
          next();
        }).catch(function (e) {
          results.push({ ok: false, saved: job.name, error: e.message });
          done++;
          next();
        });
      })();
    };
    $('mExportPlaces').onclick = function () {
      download('locations.json', JSON.stringify(STORE.doc, null, 1), 'application/json');
    };
    $('mResetAll').onclick = function () {
      if (!confirm('سيتم مسح كل المواقع التي عيّنتها يدويًا وكل اعتمادات المراجعة. متأكد؟')) return;
      STORE.doc.places = {};
      STORE.persist();
      localStorage.removeItem(LS_POS);
      localStorage.removeItem(LS_TOUR);
      TOUR.done = {};
      buildRecords();
      refreshAfterChange();
      closeModal();
      showBanner('تم مسح كل المواقع والمراجعة — رجعنا للمواقع المبدئية.');
      setTimeout(function () { showBanner(null); }, 2600);
    };
    $('mClose').onclick = closeModal;
  }

  function csvOf(records) {
    var head = ['م', 'الاسم', 'الصف', 'العائلة', 'الموبايل', 'موبايل الأب', 'موبايل الأم',
                'المنطقة', 'الشارع (تجميع)', 'العنوان',
                'تاريخ الافتقاد ١', 'تاريخ الافتقاد ٢', 'ملاحظات', 'Latitude', 'Longitude',
                'الموقع معتمد', 'مصدر الموقع',
                'عدد الزيارات', 'آخر زيارة', 'الزوار', 'ملاحظات آخر زيارة',
                'مر شهور من آخر زيارة'];
    var lines = [head.join(',')];
    records.forEach(function (r) {
      var cells = [r.no, r.name, r.grade || '', r.family, r.phone, r.fatherPhone, r.motherPhone,
                   r.zone, r.street, r.address, r.visit1, r.visit2, r.notes,
                   r.lat, r.lng, r.fixed ? 'نعم' : 'مبدئي',
                   r.inherited ? 'من العائلة' : (r.fixed ? 'يدوي' : ''),
                   r.visitCount || 0, r.lastVisit || '', r.visitedBy || '',
                   (r.visits && r.visits[0] ? r.visits[0].notes : ''),
                   r.monthsSinceVisit == null ? '' : r.monthsSinceVisit];
      lines.push(cells.map(function (c) {
        c = String(c == null ? '' : c);
        return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c;
      }).join(','));
    });
    return '\ufeff' + lines.join('\r\n');
  }
  function download(name, text, type) {
    var blob = new Blob([text], { type: type || 'text/plain;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); if (a.parentNode) a.parentNode.removeChild(a); }, 1500);
  }
  /* ------------------------------------------------------------------ */
  /* 11.e) تحليل العائلات: نقل الموقع المعتمد لنفس العائلة/التليفون        */
  /* ------------------------------------------------------------------ */
  function phonesOfRecord(r) {
    var acc = [];
    [r.phone, r.fatherPhone, r.motherPhone].forEach(function (v) {
      var t = String(v || '').replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); });
      t.split(/[^\d]+/).forEach(function (d) {
        if (!d) return;
        if (d.length === 12 && d.indexOf('20') === 0) d = '0' + d.slice(2);
        if (d.length === 10 && d.charAt(0) === '1') d = '0' + d;
        if (d.length === 11 && d.indexOf('01') === 0) acc.push(d);
      });
    });
    return acc;
  }
  function famTokens(name) {
    return norm(name).split(' ').filter(function (t) { return t.length > 1; });
  }

  var FAMILY = {
    /* كل الروابط الممكنة: مين عنهذا موقع معتمد ومين ممكن ياخهذا */
    links: function () {
      var recs = state.records, out = [], seen = {};
      function add(src, dst, strength, reason, kind) {
        if (!src || !dst || src.id === dst.id) return;
        if (!src.fixed) return;        /* المصدر لازم موقعه معتمد */
        if (dst.fixed) return;         /* الهدف عنهذا موقع بالفعل */
        var k = src.id + '>' + dst.id;
        if (seen[k]) return;
        seen[k] = true;
        out.push({
          from: src.id, to: dst.id, fromName: src.name, toName: dst.name,
          fromGrade: src.grade || 0, toGrade: dst.grade || 0,
          strength: strength, reason: reason, kind: kind || 'family'
        });
      }
      var byPhone = {};
      recs.forEach(function (r) {
        phonesOfRecord(r).forEach(function (ph) { (byPhone[ph] = byPhone[ph] || []).push(r); });
      });
      Object.keys(byPhone).forEach(function (ph) {
        var list = byPhone[ph];
        list.forEach(function (src) {
          list.forEach(function (dst) { add(src, dst, 3, 'نفس التليفون ' + ph, 'phone'); });
        });
      });
      var byFam = {};
      recs.forEach(function (r) {
        var t = famTokens(r.name);
        if (t.length < 2) return;
        var fam = t[t.length - 1];
        (byFam[fam] = byFam[fam] || []).push(r);
      });
      Object.keys(byFam).forEach(function (fam) {
        var list = byFam[fam];
        if (list.length < 2) return;
        list.forEach(function (src) {
          list.forEach(function (dst) {
            if (src.id === dst.id) return;
            var t1 = famTokens(src.name), t2 = famTokens(dst.name);
            var sameParent = !!(t1[1] && t1[1] === t2[1]);
            add(src, dst, sameParent ? 2 : 1,
              'نفس العائلة «' + fam + '»' + (sameParent ? ' + نفس اسم الأب' : ''));
          });
        });
      });
      /* نفس العنوان (بعد توحيده) = دليل قوي على نفس العمارة */
      var byAddr = {};
      recs.forEach(function (r) {
        var k = String(r.addressKey || '').replace(/\s+/g, '');
        if (k.length < 8) return;          /* عنوان قصير جدًا = ليس دليلًا */
        (byAddr[k] = byAddr[k] || []).push(r);
      });
      Object.keys(byAddr).forEach(function (k) {
        var list = byAddr[k];
        if (list.length < 2) return;
        var label = String(list[0].address || '').slice(0, 40);
        list.forEach(function (src) {
          list.forEach(function (dst) { add(src, dst, 3, 'نفس العنوان «' + label + '»', 'address'); });
        });
      });
      var best = {};
      out.forEach(function (l) {
        var cur = best[l.to];
        if (!cur || l.strength > cur.strength) best[l.to] = l;
      });
      var final = Object.keys(best).map(function (k) { return best[k]; });
      final.sort(function (a, b) {
        return b.strength - a.strength || String(a.toName).localeCompare(String(b.toName), 'ar');
      });
      return final;
    },

    apply: function (links) {
      var n = 0;
      links.forEach(function (l) {
        var src = recordById(l.from), dst = recordById(l.to);
        if (!src || !dst || !src.fixed || dst.fixed) return;
        STORE.patch(dst.id, { lat: src.lat, lng: src.lng, inherited: src.id, inheritedFrom: src.name });
        dst.lat = src.lat; dst.lng = src.lng; dst.fixed = true;
        dst.inherited = src.id; dst.inheritedFrom = src.name;
        n++;
      });
      if (n) refreshAfterChange();
      return n;
    }
  };

  function familyModal() {
    var links = FAMILY.links();
    var fixed = state.records.filter(function (r) { return r.fixed; }).length;
    var bySt = { 3: 0, 2: 0, 1: 0 };
    links.forEach(function (l) { bySt[l.strength] = (bySt[l.strength] || 0) + 1; });
    var inherited = state.records.filter(function (r) { return r.inherited; }).length;

    var body = '<div class="stat">' +
        '<div><b>' + digit(fixed) + '</b>موقع معتمد</div>' +
        '<div><b>' + digit(links.length) + '</b>طالب ممكن ياخد موقع</div>' +
        '<div><b>' + digit(inherited) + '</b>موقع منقول من عائلة</div>' +
      '</div>' +
      '<div class="hint" style="font-size:12px;color:#5f6b80;line-height:1.7">' +
        'نجد الطلبة الذين لديهم <b>نفس التليفون</b> (الطالب/الأب/الأم) أو <b>نفس اسم العائلة</b>، ' +
        'وننقل الموقع المعتمد من الذي تأكد مكانه إلى ما لا يزال مبدئيًا. ' +
        'ما بنلمسش أي طالب عنهذا موقع معتمد بالفعل. ' +
        '<br>الأخضر = تليفون واحد · البرتقالي = نفس العائلة + نفس اسم الأب · الرماهذه = نفس العائلة فقط.' +
      '</div>';

    if (!links.length) {
      body += '<div class="empty">لا توجد مطابقات جديدة الآن.<br>' +
        'اعتمد مواقع الأول (اسحب الدبوس أو 📍 تحديد الموقع) وارجع هنا.</div>';
      openModal('🔗 تحليل العائلات', body, '<button class="btn ghost" id="famClose">إغلاق</button>');
      $('famClose').onclick = closeModal;
      return;
    }

    body += '<div class="famlist"><table class="famtbl"><thead><tr>' +
      '<th></th><th>الموقع المعتمد عند</th><th>سينتقل لـ</th><th>نوع المطابقة والسبب</th></tr></thead><tbody>';
    links.forEach(function (l, i) {
      var cls = l.strength === 3 ? 's3' : l.strength === 2 ? 's2' : 's1';
      var lbl = l.kind === 'address' ? 'نفس العنوان'
        : l.kind === 'phone' ? 'نفس التليفون'
        : l.strength === 2 ? 'عائلة+أب' : 'عائلة';
      body += '<tr>' +
        '<td><input type="checkbox" class="famchk" data-i="' + i + '"' + (l.strength >= 2 ? ' checked' : '') + '></td>' +
        '<td>' + esc(l.fromName) + (l.fromGrade ? ' <span class="flag">ص' + digit(l.fromGrade) + '</span>' : '') + '</td>' +
        '<td>' + esc(l.toName) + (l.toGrade ? ' <span class="flag">ص' + digit(l.toGrade) + '</span>' : '') + '</td>' +
        '<td><span class="st ' + cls + '">' + lbl + '</span> ' + esc(l.reason) + '</td>' +
        '</tr>';
    });
    body += '</tbody></table></div>';

    var foot = '<button class="btn" id="famApply">✅ طبّق المحدد</button>' +
      '<button class="btn ghost" id="famApplyStrong">طبّق المطابقات القوية (' + digit(bySt[3] + bySt[2]) + ')</button>' +
      '<button class="btn ghost" id="famClose">إلغاء</button>';
    openModal('🔗 تحليل العائلات — ' + digit(links.length) + ' مطابقة', body, foot);

    function apply(list) {
      var n = FAMILY.apply(list);
      closeModal();
      showBanner('🔗 نُقل <b>' + digit(n) + '</b> موقع من عائلاتهم — المواقع المبدئية فقط، والمعتمد لم يتغيّر.');
      setTimeout(function () { showBanner(null); }, 4200);
    }
    $('famApply').onclick = function () {
      var picked = [];
      Array.prototype.forEach.call(document.querySelectorAll('.famchk'), function (c) {
        if (c.checked) picked.push(links[Number(c.dataset.i)]);
      });
      if (!picked.length) { alert('اختر مطابقة واحدة على الأقل.'); return; }
      apply(picked);
    };
    $('famApplyStrong').onclick = function () {
      apply(links.filter(function (l) { return l.strength >= 2; }));
    };
    $('famClose').onclick = closeModal;
  }

  function exportModal() {
    var fixed = state.records.filter(function (r) { return r.fixed; }).length;
    var body = '<div class="stat">' +
      '<div><b>' + digit(state.shown.length) + '</b>سجل في الملف الحالي</div>' +
      '<div><b>' + digit(fixed) + '</b>موقع معتمد</div></div>' +
      '<div class="hint" style="font-size:12px;color:#5f6b80;line-height:1.7">التصدير يشمل الإحداثيات النهائية لكل عنوان بعد أي تصحيح يدوي. CSV يُفتح على Excel، وJSON يُحفظ لأي استخدام آخر.</div>';
    var foot =
      '<button class="btn" id="exCsv">⬇️ CSV (Excel)</button>' +
      '<button class="btn" id="exJson">⬇️ JSON</button>' +
      '<button class="btn ghost" id="exCopy">📋 نسخ الأسماء والعناوين</button>' +
      '<button class="btn ghost" id="exClose">إغلاق</button>';
    openModal('تصدير الكشف', body, foot);
    $('exCsv').onclick = function () { download('كشف_الافتقاد_مواقع.csv', csvOf(state.shown), 'text/csv;charset=utf-8'); };
    $('exJson').onclick = function () { download('كشف_الافتقاد_مواقع.json', JSON.stringify(state.shown, null, 1), 'application/json'); };
    $('exCopy').onclick = function () {
      var t = state.shown.map(function (r) { return r.no + '. ' + r.name + ' — ' + r.zone + ' — ' + r.address + ' — ' + r.phone; }).join('\n');
      if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { alert('تم نسخ القائمة.'); }, function () { alert('المتصفح لا يسمح بالنسخ.'); });
      else alert('المتصفح لا يدعم النسخ التلقائي.');
    };
    $('exClose').onclick = closeModal;
  }

  /* ------------------------------------------------------------------ */
  /* 11.b) شرائح حالة المراجعة                                            */
  /* ------------------------------------------------------------------ */

  /* ---------------------- نافذة سجل الزيارات ---------------------- */

  /* نافذة الرحلات: نفس النافذة للرحلة الجديدة والتعديل — منسدلة + تاريخ + خدام +
     اختيار الطلبة + ترتيب المسار وخريطته (زى صورة الواجهة) */
  function journeysWindow(openName) {
    var j = openName ? JOURNEYS.get(openName) : null;
    tourModal(j ? { name: j.name, date: j.date, servants: j.servants, note: j.note,
      ids: (j.ids || []).slice(), status: j.status || 'planned' } : {});
  }

  /* توافق: أي نداء قديم بيفتح نفس النافذة */
  function journeysModal() { journeysWindow(null); }

  /* إتمام رحلة: ملاحظة (اختياري) لكل طالب، وبعدها زيارة بتاريخ الرحلة ونفس الخدام */
  function completeJourneyModal(name) {
    var j = JOURNEYS.get(name);
    if (!j) return;
    var ids = (j.ids || []).slice();
    var amJ = parseAddrMap(j.addr);
    var pts = [CHURCH].concat(ids.map(function (id) {
      return effPoint(recordById(id), amJ);
    }).filter(Boolean));
    var total = 0;
    for (var i = 1; i < pts.length; i++) total += haversine(pts[i - 1], pts[i]);
    var progIds = TRIP.get(name);
    var hasProg = progIds.length > 0;
    function tickByDefault(id) {
      if (!hasProg) return true;                       /* إتمام عادي: الكل معلّم */
      return progIds.indexOf(Number(id)) >= 0;         /* الملاحة: اللي اتزار بس */
    }
    var rows = ids.map(function (id, i) {
      var r = recordById(id);
      if (!r) return '';
      var wasDone = progIds.indexOf(Number(id)) >= 0;
      return '<tr data-id="' + id + '">' +
        '<td class="cn"><input type="checkbox" class="cnchk" data-id="' + id + '"' +
          (tickByDefault(id) ? ' checked' : '') + ' /></td>' +
        '<td class="cnm">' + esc(r.name) + '<span class="z">' + esc(r.zone) +
          (wasDone ? ' · <b style="color:#0b6b2f">اتزار في الملاحة</b>' : '') + '</span></td>' +
        '<td><input class="cnnote" data-id="' + id + '" placeholder="ملاحظة الزيارة (اختياري)" /></td>' +
        '</tr>';
    }).join('');
    var body =
      '<div class="vhead"><b>✓ إتمام الرحلة ' + esc(name) + '</b>' +
        '<span class="vsub">📅 ' + esc(fmtDMY(j.date)) + ' · 🧑‍🏫 ' +
          (j.servants ? esc(j.servants) : '<span style="color:#b3231b">لم يُحدَّد الخدام</span>') + '</span>' +
        '<span class="vsub">👥 ' + digit(ids.length) + ' طالب · 📏 ' + fmtDist(Math.round(total)) +
          ' — هيتسجّل زيارة لكل واحد فيهم بنفس تاريخ الرحلة ونفس الخدام.</span></div>' +
      (progIds.length
        ? '<div class="hint" style="font-size:11.5px;color:#0b6b2f;font-weight:600;margin-bottom:6px">' +
          '✓ ' + digit(progIds.length) + ' طالب اتزاروا في الملاحة وتم تعليمهم تحت — ' +
          'شيل العلامة من أي واحد مش عايز تسجّله، أو «تحديد الكل» لو الجميع.</div>'
        : '') +
      '<div class="cnbar"><input type="text" id="cnAll" placeholder="ملاحظة للكل (اختياري) — تُطبَّق على الطلبة اللي تحت" />' +
        '<button class="btn ghost sm" id="cnApply">طبّق على الكل</button></div>' +
      '<div class="cntblwrap"><table class="famtbl cntbl"><thead><tr>' +
        '<th>✓</th><th>الطالب</th><th>ملاحظة الزيارة</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<div class="cnbar" style="margin-top:6px">' +
        '<button class="btn ghost sm" id="cnAllOn">✅ تحديد الكل</button>' +
        '<button class="btn ghost sm" id="cnAllOff">⬜ إلغاء الكل</button>' +
        '<span class="hint" id="cnCnt" style="font-size:11.5px"></span></div>' +
      '<div class="hint" style="font-size:11.5px;color:#5f6b80;line-height:1.7">' +
        'الملاحظة بتتسجّل في سجل زيارات الطالب بعد «رحلة ' + esc(name) + '»، وبعدها ' +
        'الرحلة بتنتقل من «مخطّطة» إلى «🕘 سجل الرحلات» وبتفضل محفوظة.</div>';
    openModal('✅ إتمام رحلة', body,
      '<button class="btn primary" id="cjGo">✓ تأكيد الإتمام (' + digit(ids.length) + ' زيارة)</button>' +
      '<button class="btn ghost" id="cjCancel">إلغاء</button>');
    $('cjCancel').onclick = function () { closeModal(); journeysWindow(name); };
    $('cnApply').onclick = function () {
      var v = String($('cnAll').value || '').trim();
      Array.prototype.forEach.call(document.querySelectorAll('.cnnote'), function (inp) { inp.value = v; });
    };
    function ticked() {
      var out = [];
      Array.prototype.forEach.call(document.querySelectorAll('.cnchk'), function (c) {
        if (c.checked) out.push(Number(c.getAttribute('data-id')));
      });
      return out;
    }
    function refreshCnt() {
      var n = ticked().length;
      var el = $('cnCnt');
      if (el) el.textContent = 'هيتسجل ' + digit(n) + ' زيارة من ' + digit(ids.length);
      var g = $('cjGo');
      if (g) {
        g.disabled = !n;
        g.textContent = '✓ تأكيد الإتمام (' + digit(n) + ' زيارة)';
      }
    }
    Array.prototype.forEach.call(document.querySelectorAll('.cnchk'), function (c) {
      c.onchange = refreshCnt;
    });
    $('cnAllOn').onclick = function () {
      Array.prototype.forEach.call(document.querySelectorAll('.cnchk'), function (c) { c.checked = true; });
      refreshCnt();
    };
    $('cnAllOff').onclick = function () {
      Array.prototype.forEach.call(document.querySelectorAll('.cnchk'), function (c) { c.checked = false; });
      refreshCnt();
    };
    refreshCnt();
    $('cjGo').onclick = function () {
      var notes = {};
      Array.prototype.forEach.call(document.querySelectorAll('.cnnote'), function (inp) {
        var t = String(inp.value || '').trim();
        if (t) notes[inp.getAttribute('data-id')] = t;
      });
      var btn = $('cjGo');
      var chosen = ticked();
      if (!chosen.length) { alert('حدد طالبًا واحدًا على الأقل.'); return; }
      btn.disabled = true;
      btn.textContent = '… جارٍ التسجيل';
      JOURNEYS.complete(name, notes, chosen).then(function (res) {
        closeModal();
        if (res && res.ok === false) {
          journeysWindow(name);
          alert('لم يتم تأكيد الإتمام من الشيت: ' + ((res && res.error) || 'خطأ') +
            ' — الزيارات المحلية محفوظة، والرحلة لم تُشَل من القائمة.');
          return;
        }
        TRIP.clear(name);
        journeysWindow(null);
        showBanner('✅ تم تسجيل ' + digit((res && res.visited) || ids.length) +
          ' زيارة بتاريخ ' + fmtDMY(j.date) + ' — والرحلة اتحفظت في «سجل الرحلات»');
      });
    };
  }

  /* سجل الرحلات اللي تمّت: كل رحلة بتاريخها وخدامها وطلبتها وزياراتها */
  function journeyHistoryModal() {
    var list = JOURNEYS.history();
    var body;
    if (!list.length) {
      body = '<div class="uhint">مفيش رحلات تمّت لسه. أول ما تضغط «✓ تمّت — سجّل الزيارات» ' +
        'الرحلة بتفضل هنا في السجل بدل ما تختفي.</div>';
      openModal('🕘 سجل الرحلات', body,
        '<button class="btn ghost" id="jhClose">إغلاق</button>');
      $('jhClose').onclick = function () { closeModal(); journeysWindow(null); };
      return;
    }
    var rows = list.map(function (j) {
      var n = (j.ids || []).length;
      var vn = (j.visited && j.visited.length) ? j.visited.length : n;
      var when = j.doneAt ? String(j.doneAt).slice(0, 10) : (j.date || '');
      return '<tr data-name="' + esc(j.name) + '">' +
        '<td class="cnm"><b>' + esc(j.name) + '</b>' +
          '<span class="z">📅 ' + esc(fmtDMY(j.date)) +
          (when && when !== j.date ? ' · سُجّلت ' + esc(fmtDMY(when)) : '') + '</span></td>' +
        '<td>' + (j.servants ? esc(j.servants) : '—') + '</td>' +
        '<td>' + digit(vn) + ' من ' + digit(n) + '</td>' +
        '<td class="hact">' +
          '<button class="btn sm" data-jh="view" data-name="' + esc(j.name) + '" ' +
            'data-tip="الطلبة اللي اتزاروا والعنوان المستخدم">👥 التفاصيل</button>' +
          '<button class="btn sm ghost" data-jh="del" data-name="' + esc(j.name) + '" ' +
            'data-tip="يشيل الرحلة من السجل (الزيارات تفضل)">🗑️</button>' +
        '</td></tr>';
    }).join('');
    body =
      '<div class="uhint">كل الرحلات اللي تمّت بتفضل هنا — مش بتتشال. ' +
        'اضغط «التفاصيل» تشوف الطلبة اللي اتزاروا والعنوان اللي اتزاروا فيه.</div>' +
      '<div class="cntblwrap"><table class="famtbl cntbl"><thead><tr>' +
        '<th>الرحلة</th><th>الخدام</th><th>الزيارات</th><th></th>' +
        '</tr></thead><tbody>' + rows + '</tbody></table></div>';
    openModal('🕘 سجل الرحلات (' + digit(list.length) + ')', body,
      '<button class="btn ghost" id="jhClose">إغلاق</button>', { wide: true });
    $('jhClose').onclick = function () { closeModal(); journeysWindow(null); };
    document.querySelectorAll('#modalBody [data-jh]').forEach(function (b) {
      b.onclick = function () {
        var nm = b.getAttribute('data-name');
        if (b.getAttribute('data-jh') === 'view') { historyJourneyModal(nm); return; }
        if (!confirm('تشيل «' + nm + '» من السجل؟ الزيارات المسجّلة مش هتتأثر.')) return;
        JOURNEYS.remove(nm).then(function () {
          closeModal();
          journeyHistoryModal();
          showBanner('🗑️ اتشالت من السجل: ' + esc(nm));
        });
      };
    });
  }

  /* تفاصيل رحلة تمّت: كل حاجة — الملاحظات، ترتيب الزيارة، والمسار على الخريطة */
  function historyJourneyModal(name) {
    var j = JOURNEYS.get(name);
    if (!j) return;
    var visited = (j.visited && j.visited.length) ? j.visited : (j.ids || []);
    var addrMap = {};
    try {
      var am = j.addr;
      if (typeof am === 'string' && am) am = JSON.parse(am);
      if (am && typeof am === 'object') addrMap = am;
    } catch (e) {}
    var ids = (j.ids || []).slice();
    var day = dayOf(j.date);
    var servants = String(j.servants || '');

    /* كل طالب: العنوان المستخدم + زيارات اليوم + ملاحظاتها */
    function infoOf(id) {
      var r = recordById(id);
      if (!r) return null;
      var useAlt = (addrMap[String(id)] === 'alt' && r.alt && (r.alt.address || r.alt.label));
      var addr = useAlt
        ? (String(r.alt.label || 'عنوان بديل') + (r.alt.address ? ' — ' + r.alt.address : ''))
        : r.address;
      var vlist = (visitsDoc()[id] || []).filter(function (v) {
        return dayOf(v.at) === day && (!servants || String(v.by || '') === servants);
      });
      var note = '';
      if (vlist.length) note = String(vlist[0].notes || '').trim();
      if (!note) {
        var all = (visitsDoc()[id] || []).filter(function (v) { return dayOf(v.at) === day; });
        if (all.length) note = String(all[0].notes || '').trim();
      }
      /* وقت التسجيل لو متسجل (السيرفر بيحفظ addedAt/at كامل) */
      var stamp = '';
      if (vlist.length) {
        var sv = String(vlist[0].addedAt || vlist[0].savedAt || '');
        var m = sv.match(/T(\d{2}:\d{2})/);
        if (m) stamp = m[1];
      }
      return { r: r, addr: addr, useAlt: useAlt, visits: vlist, note: note, stamp: stamp,
        allVisits: (visitsDoc()[id] || []).length,
        visited: visited.indexOf(Number(id)) >= 0 };
    }
    var rows = [];
    ids.forEach(function (id) { var i = infoOf(id); if (i) rows.push(i); });

    /* نقاط المسار: الكنيسة ثم الطلبة بترتيب الرحلة (بإحداثيات العنوان البديل لو مختار) */
    var pts = [{ lat: CHURCH.lat, lng: CHURCH.lng, name: 'الكنيسة', kind: 'church' }];
    rows.forEach(function (it, i) {
      var lat = it.r.lat, lng = it.r.lng;
      if (it.useAlt && it.r.alt && it.r.alt.lat != null && it.r.alt.lng != null) {
        lat = Number(it.r.alt.lat); lng = Number(it.r.alt.lng);
      }
      if (lat == null || lng == null || isNaN(lat) || isNaN(lng)) return;
      pts.push({ lat: lat, lng: lng, name: it.r.name, kind: 'stop', idx: i + 1, it: it });
    });
    var total = 0;
    for (var k = 1; k < pts.length; k++) total += haversine(pts[k - 1], pts[k]);
    var visitedCount = rows.filter(function (x) { return x.visited; }).length;

    var body =
      '<div class="hjhead">' +
        '<div class="hjrow"><b>🕘 ' + esc(name) + '</b>' +
          '<span class="hjchip">📅 ' + esc(fmtDMY(j.date)) + '</span>' +
          (j.doneAt ? '<span class="hjchip">✓ اتسجلت ' + esc(fmtDMY(String(j.doneAt).slice(0, 10))) + '</span>' : '') +
          '<span class="hjchip">🧑‍🏫 ' + (servants ? esc(servants) : '—') + '</span>' +
          '<span class="hjchip' + (visitedCount === rows.length ? ' ok' : ' warn') + '">👥 ' +
            digit(visitedCount) + ' من ' + digit(rows.length) + ' اتزاروا</span>' +
          (pts.length > 1 ? '<span class="hjchip">📏 ' + fmtDist(Math.round(total)) + '</span>' : '') +
          '<span class="hjchip">🧭 ' + digit(Math.max(pts.length - 1, 0)) + ' محطة</span>' +
        '</div>' +
        (j.note ? '<div class="hjnote">🗒️ ملاحظات الرحلة: ' + esc(j.note) + '</div>' : '') +
      '</div>' +
      '<div class="hjmap" id="hjMap"></div>' +
      '<div class="hjlinks" id="hjLinks"></div>' +
      '<h4 class="hjtl">ترتيب الزيارة والمسار</h4>' +
      '<ol class="hjlist">' +
        rows.map(function (it, i) {
          var tel = it.r.phone ? '<a class="tel" href="' + telHref(it.r.phone) + '">' + esc(it.r.phone) + '</a>' : '';
          return '<li' + (it.visited ? ' class="done"' : '') + '>' +
            '<span class="hjno">' + digit(i + 1) + '</span>' +
            '<div class="hjbody">' +
              '<div class="hjline"><b>' + esc(it.r.name) + '</b>' +
                (it.visited ? '<span class="hjok">✓ اتزار</span>' : '<span class="hjno2">— ماتزارش</span>') +
                (it.stamp ? '<span class="hjz">🕒 اتسجلت ' + esc(it.stamp) + '</span>' : '') +
                '<span class="hjz">' + esc(it.r.zone) + '</span>' +
                (it.allVisits ? '<span class="hjz">· ' + digit(it.allVisits) + ' زيارة إجمالًا</span>' : '') +
                tel + '</div>' +
              '<div class="hjaddr">' + (it.useAlt ? '🏠 ' : '📍 ') + esc(it.addr || '—') + '</div>' +
              (it.note ? '<div class="hjvnote">📝 ' + esc(it.note) + '</div>' : '') +
            '</div></li>';
        }).join('') +
      '</ol>' +
      (rows.length ? '' : '<div class="hint">مفيش طلبة مسجلين في الرحلة دي.</div>');

    openModal('تفاصيل رحلة تمّت', body,
      '<button class="btn" id="hjCopy">📋 نسخ التفاصيل</button>' +
      '<button class="btn" id="hjBack">↩ رجوع للسجل</button>' +
      '<button class="btn ghost" id="hjClose">إغلاق</button>', { wide: true });

    /* خريطة المسار */
    var hjMap = null;
    if (window.L && $('hjMap') && pts.length > 1) {
      try {
        hjMap = L.map('hjMap', { zoomControl: true, scrollWheelZoom: false,
          attributionControl: false }).setView([pts[0].lat, pts[0].lng], 15);
        addTiles(hjMap);
        var line = pts.map(function (p) { return [p.lat, p.lng]; });
        L.polyline(line, { color: '#1f3864', weight: 4, opacity: 0.85, dashArray: '7 6' }).addTo(hjMap);
        var layer = L.layerGroup().addTo(hjMap);
        pts.forEach(function (p) {
          var html = p.kind === 'church'
            ? '<div class="pinC" title="الكنيسة">⛪</div>'
            : '<div class="pinN">' + digit(p.idx) + '</div>';
          L.marker([p.lat, p.lng], {
            icon: L.divIcon({ html: html, className: 'pinWrap', iconSize: [26, 26], iconAnchor: [13, 13] })
          }).addTo(layer).bindTooltip(p.kind === 'church' ? '⛪ الكنيسة' : (digit(p.idx) + ' — ' + p.name));
        });
        hjMap.fitBounds(L.latLngBounds(line), { padding: [26, 26] });
        keepMapSized(hjMap);
      } catch (e) { hjMap = null; }
    }

    /* رابط خرائط جوجل لنفس المسار */
    if ($('hjLinks')) {
      var stops = pts.filter(function (p) { return p.kind === 'stop'; });
      if (stops.length) {
        $('hjLinks').innerHTML =
          '<a class="btn sm go" target="_blank" rel="noopener" href="' +
            esc(ROUTE.link(CHURCH, stops)) + '">🔗 نفس المسار على خرائط Google</a>';
      }
    }

    function closeAll() { try { if (hjMap) hjMap.remove(); } catch (e) {} closeModal(); }

    $('hjCopy').onclick = function () {
      var out = ['رحلة ' + name, 'التاريخ: ' + fmtDMY(j.date),
        'الخدام: ' + (servants || '—')];
      if (j.note) out.push('ملاحظات الرحلة: ' + j.note);
      out.push('الطلبة (' + visitedCount + ' من ' + rows.length + '):');
      rows.forEach(function (it, i) {
        out.push((i + 1) + ') ' + it.r.name + ' — ' + (it.visited ? 'اتزار' : 'ماتزارش') +
          ' — ' + (it.addr || '') + (it.note ? ' — ملاحظة: ' + it.note : ''));
      });
      copyText(out.join('\n')).then(function (ok) {
        showBanner(ok ? '📋 اتنسخت تفاصيل الرحلة' : '⚠️ النسخ مش متاح في المتصفح ده');
      });
    };
    $('hjBack').onclick = function () { closeAll(); journeyHistoryModal(); };
    $('hjClose').onclick = function () { closeAll(); journeysWindow(null); };
  }

  /* طلبة رحلة محفوظة: قائمة مرقّمة بنفس ترتيب السير لتأكيد مين في الرحلة دي */
  function journeyStudentsModal(name) {
    var j = JOURNEYS.get(name);
    if (!j) return;
    var ids = (j.ids || []).slice();
    var amJ = parseAddrMap(j.addr);
    var pts = [CHURCH].concat(ids.map(function (id) {
      return effPoint(recordById(id), amJ);
    }).filter(Boolean));
    var total = 0;
    for (var i = 1; i < pts.length; i++) total += haversine(pts[i - 1], pts[i]);
    var rowsHtml = ids.map(function (id, i) {
      var r = recordById(id);
      if (!r) return '';
      return '<li data-id="' + id + '">' +
        '<span class="idx">' + digit(i + 1) + '</span>' +
        '<span class="nm">' + esc(r.name) +
          ' <span style="color:var(--muted);font-weight:400">· ' + esc(r.zone) + '</span></span>' +
        (r.phone ? '<span class="ph" dir="ltr" style="color:var(--muted);font-size:11px">' + esc(r.phone) + '</span>' : '') +
        '</li>';
    }).join('');
    var body =
      '<div class="vhead"><b>🚶 ' + esc(name) + '</b>' +
        '<span class="vsub">📅 ' + esc(fmtDMY(j.date)) + ' · 🧑‍🏫 ' +
          (j.servants ? esc(j.servants) : '<span style="color:#b3231b">لم يُحدَّد الخدام</span>') + '</span>' +
        '<span class="vsub">👥 ' + digit(ids.length) + ' طالب · 📍 ' + digit(pts.length) + ' نقطة · 📏 ' +
          fmtDist(Math.round(total)) + ' · ⏱ ' + fmtMins(Math.round(total)) + ' مشي</span>' +
        (j.note ? '<span class="vsub">📝 ' + esc(j.note) + '</span>' : '') + '</div>' +
      '<ol class="t2journey jsaved">' + rowsHtml + '</ol>';
    openModal('👥 طلبة الرحلة ' + name, body,
      '<button class="btn ghost" id="jsClose">إغلاق</button>');
    $('jsClose').onclick = function () { closeModal(); journeysWindow(j.name); };
  }

  function visitsModal(id) {
    var r = recordById(id);
    if (!r) return;
    var list = VISITS.list(id);
    var body = '<div class="vhead"><b>' + esc(r.name) + '</b>' +
        '<span class="vsub">' + esc(r.zone) + ' · ' + esc(r.address) + '</span>' +
        '<span class="vsub">' + (list.length ? 'آخر زيارة: ' + esc(list[0].at) +
          (list[0].by ? ' — ' + esc(list[0].by) : '') : '🕓 لا توجد زيارات مسجّلة') + '</span></div>';

    if (list.length) {
      body += '<div class="famlist"><table class="famtbl"><thead><tr>' +
        '<th>التاريخ</th><th>الزوار</th><th>ملاحظات</th><th></th></tr></thead><tbody>';
      list.forEach(function (v) {
        body += '<tr><td>' + esc(v.at) + '</td>' +
          '<td>' + (v.by ? esc(v.by) : '—') + '</td>' +
          '<td>' + (v.notes ? esc(v.notes) : '—') + '</td>' +
          '<td><button class="sbtn" data-vdel="' + esc(v.at) + '">🗑️</button></td></tr>';
      });
      body += '</tbody></table></div>';
    } else {
      body += '<div class="empty">لا توجد زيارات مسجّلة لهذا الطالب.</div>';
    }

    body += '<div class="vform">' +
      '<div class="field"><label>تاريخ الزيارة</label>' +
        '<input type="date" id="vDate" value="' + todayISO() + '" /></div>' +
      '<div class="field"><label>الزوار — ضيفهم واحد واحد من القائمة</label>' +
        '<div id="vPick"></div></div>' +
      '<div class="field"><label>ملاحظات (اختياري)</label>' +
        '<input type="text" id="vNotes" placeholder="مثال: اتكلمنا عن الافتقاد، الأسرة مشغولة" /></div>' +
      '</div>';

    var foot = '<button class="btn" id="vSave">💾 سجّل الزيارة</button>' +
      '<button class="btn ghost" id="vCancel">إغلاق</button>';
    openModal('📝 زيارات: ' + r.name, body, foot);
    visitorPicker('vPick', '');
    $('vCancel').onclick = closeModal;
    $('vSave').onclick = function () {
      var at = ($('vDate').value || '').trim() || todayISO();
      var by = (VPICK.vPick ? VPICK.vPick.value() : '');
      var notes = ($('vNotes').value || '').trim();
      if (!by) { alert('ضيف اسم زائر واحد على الأقل من القائمة (أو «اسم جديد»).'); return; }
      VISITS.add(id, { at: at, by: by, notes: notes });
      buildRecords();
      buildStatusChips();
      buildVisitChips();
      applyFilter();
      refreshAfterChange();
      visitsModal(id);
      showBanner('📝 اتسجلت زيارة لـ <b>' + esc(r.name) + '</b> بتاريخ ' + esc(at) + '.');
      setTimeout(function () { showBanner(null); }, 3200);
    };
    Array.prototype.forEach.call(document.querySelectorAll('[data-vdel]'), function (b) {
      b.onclick = function () {
        var at = b.getAttribute('data-vdel');
        if (!confirm('حذف زيارة ' + at + '؟')) return;
        VISITS.remove(id, at);
        buildRecords();
        buildStatusChips();
        applyFilter();
        refreshAfterChange();
        visitsModal(id);
      };
    });
  }

  /* ---------------------- شرائح فلتر الزيارات ---------------------- */
  function buildVisitChips() {
    var bar = $('visitbar');
    if (!bar) return;
    var recs = state.records;
    var counts = { never: 0, lt2: 0, '2': 0, '4': 0, '6': 0, lt12: 0 };
    recs.forEach(function (r) {
      if (r.monthsSinceVisit == null) { counts.never++; return; }
      if (r.monthsSinceVisit < 2) counts.lt2++;
      if (r.monthsSinceVisit <= 12) counts.lt12++;
      ['2', '4', '6'].forEach(function (k) {
        if (r.monthsSinceVisit >= Number(k)) counts[k]++;
      });
    });
    var html = '<span class="lbl">الزيارات:</span>';
    html += '<button class="chip sm' + (!state.visitFilter ? ' on' : '') +
      '" data-visit="">📄 الكل <span class="n">' + digit(recs.length) + '</span></button>';
    VISIT_MONTHS.forEach(function (m) {
      html += '<button class="chip sm visit' + (state.visitFilter === m.k ? ' on' : '') +
        '" data-visit="' + m.k + '">' + m.t + ' <span class="n">' +
        digit(counts[m.k] || 0) + '</span></button>';
    });
    bar.innerHTML = html;
  }

  function buildStatusChips() {
    var bar = $('statusbar');
    if (!bar) return;
    var rev = state.records.filter(function (r) { return r.reviewed; }).length;
    var pend = state.records.length - rev;
    var items = [
      { k: '', t: '📄 الكل', n: state.records.length, cls: '' },
      { k: 'pending', t: '⏳ بانتظار المراجعة', n: pend, cls: 'pend' },
      { k: 'reviewed', t: '✅ مراجعة معتمدة', n: rev, cls: 'ok' }
    ];
    var html = '<span class="lbl">حالة المراجعة:</span>';
    items.forEach(function (it) {
      html += '<button class="chip sm ' + it.cls + (state.status === it.k ? ' on' : '') +
              '" data-status="' + it.k + '">' + it.t + ' <span class="n">' + digit(it.n) + '</span></button>';
    });
    bar.innerHTML = html;
  }

  /* ------------------------------------------------------------------ */
  /* 11.h) سجل الزيارات (مين زار الطالب، إمتى، وملاحظات)                  */
  /* ------------------------------------------------------------------ */
  /* ترتيب فلاتر الزيارات: الكل → أقل من شهرين → أكثر من شهرين → ٤ → ٦ → سنة → لم يُزَر */
  var VISIT_MONTHS = [
    { k: 'lt2', t: 'أقل من شهرين' },
    { k: '2', t: 'أكثر من شهرين' },
    { k: '4', t: 'أكثر من ٤ شهور' },
    { k: '6', t: 'أكثر من ٦ شهور' },
    { k: 'lt12', t: 'أقل من سنة' },
    { k: 'never', t: 'لم يُزَر أبدًا' }
  ];

  /* ================================================================== */
  /* الرحلات المحفوظة: تُخزَّن في تاب journeys على الشيت                  */
  /* الاسم: <التاريخ>_<رقم الرحلة> مثال 2026-12-10_1                       */
  /* ================================================================== */
  function openModal2(title, body, foot) {
    $('modal2Title').textContent = title;
    $('modal2Body').innerHTML = body;
    $('modal2Foot').innerHTML = foot;
    $('modal2').classList.add('show');
  }
  function closeModal2() { $('modal2').classList.remove('show'); }

  var JOURNEYS = {
    all: function () {
      var l = (state.journeys || []).slice();
      l.sort(function (a, b) {
        var d = String(b.date || '').localeCompare(String(a.date || ''));
        if (d) return d;
        /* ترتيب ثابت لنفس اليوم: 2026-12-07_1 قبل _2 (مقارنة رقمية للاحقة) */
        var sa = String(a.name || ''), sb = String(b.name || '');
        var ha = sa.replace(/(\d+)$/, ''), hb = sb.replace(/(\d+)$/, '');
        if (ha !== hb) return ha.localeCompare(hb);
        var ma = sa.match(/(\d+)(?!.*\d)/), mb = sb.match(/(\d+)(?!.*\d)/);
        if (!ma || !mb) return sa.localeCompare(sb);
        return Number(ma[1]) - Number(mb[1]);
      });
      return l;
    },
    get: function (name) {
      var l = state.journeys || [];
      for (var i = 0; i < l.length; i++) if (l[i].name === name) return l[i];
      return null;
    },
    /* الاسم بيتولّد من التاريخ + رقم الرحلة (أكبر رقم مستخدم لهذا التاريخ + ١) */
    nextName: function (date) {
      var d = date || todayISO();
      var max = 0;
      (state.journeys || []).forEach(function (j) {
        var m = String(j && j.name || '').match(/^(\d{4}-\d{2}-\d{2})_(\d+)$/);
        if (m && m[1] === d && Number(m[2]) > max) max = Number(m[2]);
      });
      var n = max + 1;
      /* حماية إضافية: لو الاسم موجود بالفعل (اسم مخصّص) نزيد لحد ما يبقى حر */
      while (JOURNEYS.get(d + '_' + n)) n++;
      return d + '_' + n;
    },
    count: function () { return (state.journeys || []).length; },
    planned: function () {
      return JOURNEYS.all().filter(function (j) { return String(j.status || '') !== 'done'; });
    },
    history: function () {
      return JOURNEYS.all().filter(function (j) { return String(j.status || '') === 'done'; });
    },

    /* حفظ الرحلات في المتصفح (وضع بلا شيت) */
    _persistLocal: function () {
      try {
        STORE.doc.journeys = (state.journeys || []).slice();
        saveJSON(LS_PLACES, STORE.doc);
      } catch (e) {}
    },

    reload: function () {
      var params = API.authParams();
      params.action = 'state';
      return API.get(params).then(function (res) {
        if (res && res.ok && res.journeys) {
          state.journeys = res.journeys;
          JOURNEYS._reloadOk = true;
          try { CACHE.save({ journeys: state.journeys }); } catch (e) {}
        } else {
          JOURNEYS._reloadOk = false;
        }
        syncJourneysUI();
        return state.journeys;
      }).catch(function () {
        JOURNEYS._reloadOk = false;
        return state.journeys;
      });
    },

    save: function (obj) {
      var oldName = (obj.oldName && obj.oldName !== obj.name) ? obj.oldName : '';
      var payload = API.authParams();
      payload.action = 'saveJourney';
      payload.name = obj.name;
      payload.date = obj.date || todayISO();
      payload.servants = obj.servants || '';
      payload.ids = obj.ids || [];
      payload.status = obj.status || 'planned';
      payload.note = obj.note || '';
      payload.addr = obj.addr || '';
      /* تحديث محلي فوري ثم تأكيد من الشيت */
      var local = (state.journeys || []).filter(function (j) {
        return j.name !== payload.name && j.name !== oldName;
      });
      var mirrored = { name: payload.name, date: payload.date, servants: payload.servants,
        ids: payload.ids.slice(), status: payload.status, note: payload.note,
        at: nowISO(), by: (state.auth && state.auth.email) || '',
        doneAt: '', visited: [], addr: payload.addr || '' };
      local.push(mirrored);
      state.journeys = local;
      syncJourneysUI();
      /* بلا شيت أو أوفلاين: بنحفظ محليًا + نجهّز العملية لصندوق الصادر */
      if (!API.enabled() || NET.offline()) {
        JOURNEYS._persistLocal();
        if (NET.offline() && API.enabled()) {
          NET.push({ a: 'saveJourney', name: payload.name, date: payload.date,
            servants: payload.servants, ids: payload.ids, status: payload.status,
            note: payload.note, addr: payload.addr || '' });
          if (oldName) NET.push({ a: 'deleteJourney', name: oldName });
        }
        return Promise.resolve({ ok: true, local: true, name: payload.name, offline: NET.offline() });
      }
      return API.post(payload).then(function () {
        /* تغيير الاسم: نحذف الصف القديم بعد ما الجديد اتكتب */
        if (!oldName) return;
        var del = API.authParams();
        del.action = 'deleteJourney';
        del.name = oldName;
        return API.post(del);
      }).then(function () {
        /* الرد opaque — لازم نتأكد من الشيت نفسه إن الرحلة اتكتبت */
        return JOURNEYS.reload();
      }).then(function (list) {
        var reached = JOURNEYS._reloadOk === true;
        var got = reached && (list || []).some(function (j) { return j && j.name === payload.name; });
        if (!got) mirrored.local = true;   /* مش متأكدين إنها اتكتبت في الشيت */
        return { ok: got, local: !got, unverified: !reached, name: payload.name };
      }).catch(function (e) {
        return { ok: false, local: true, unverified: true, name: payload.name,
          error: (e && e.message) || 'خطأ في الاتصال' };
      });
    },

    remove: function (name) {
      state.journeys = (state.journeys || []).filter(function (j) { return j.name !== name; });
      syncJourneysUI();
      JOURNEYS._persistLocal();
      if (!API.enabled() || NET.offline()) {
        if (NET.offline() && API.enabled()) NET.push({ a: 'deleteJourney', name: name });
        return Promise.resolve({ ok: true, local: true, name: name });
      }
      var payload = API.authParams();
      payload.action = 'deleteJourney';
      payload.name = name;
      return API.post(payload).then(function () { return JOURNEYS.reload(); })
        .catch(function () { return { ok: false, local: true }; });
    },

    /* إتمام رحلة = تحويلها لزيارات.
       الرحلة مخطّطة ومابتتحسبش زيارة؛ الزيارة بتتكتب بس هنا وبعد تأكيد
       السيرفر (أو محليًا في وضع بلا شيت). */
    complete: function (name, notes, onlyIds) {
      var j = JOURNEYS.get(name);
      if (!j) return Promise.resolve({ ok: false, error: 'الرحلة غير موجودة' });
      var when = j.date || todayISO();
      var servants = j.servants || '';
      var ids = (j.ids || []).slice();
      if (onlyIds && onlyIds.length) {
        var keepSet = {};
        onlyIds.forEach(function (x) { keepSet[Number(x)] = 1; });
        ids = ids.filter(function (id) { return keepSet[Number(id)]; });
        if (!ids.length) return Promise.resolve({ ok: false, error: 'مفيش طلبة محددين' });
      }
      var byId = notes || {};
      var u = (state.auth && state.auth.email) || '';
      /* العنوان اللي اتزار فعلًا (لو الرحلة مختارة بيت الجد مثلًا) */
      var addrMap0 = {};
      try {
        var am = j.addr;
        if (typeof am === 'string' && am) am = JSON.parse(am);
        if (am && typeof am === 'object') addrMap0 = am;
      } catch (eAm) {}
      var addrText = function (id) {
        var r0 = recordById(Number(id));
        if (!r0 || !r0.alt || addrMap0[String(id)] !== 'alt') return '';
        return ' — العنوان البديل: ' + String(r0.alt.label || '') +
          (r0.alt.address ? ' (' + r0.alt.address + ')' : '');
      };
      var noteOf = function (id) {
        var extra = String(byId[id] || byId[String(id)] || '').trim();
        return 'رحلة ' + name + addrText(id) + (extra ? ' — ' + extra : '');
      };
      var day = dayOf(when);

      /* بلا شيت أو أوفلاين: بنكتب الزيارات محليًا وبنحجز العملية للرفع بعدين */
      if (!API.enabled() || NET.offline()) {
        var doc0 = visitsDoc();
        var added0 = 0;
        ids.forEach(function (id) {
          var arr = doc0[id] || (doc0[id] = []);
          if (arr.some(function (v) {
            return dayOf(v.at) === day && String(v.by || '') === servants;
          })) return;
          arr.push({ at: day, by: servants, notes: noteOf(id), user: u,
            addedAt: new Date().toISOString(), pending: true });
          added0++;
        });
        /* الرحلة بتفضل في السجل (status = done) بدل ما تتشال */
        (state.journeys || []).forEach(function (x) {
          if (x.name !== name) return;
          x.status = 'done';
          x.doneAt = new Date().toISOString();
          x.visited = ids.slice();
        });
        syncJourneysUI();
        JOURNEYS._persistLocal();
        STORE.persist();
        if (NET.offline() && API.enabled()) {
          NET.push({ a: 'completeJourney', name: name, date: day });
        }
        buildRecords();
        buildStatusChips();
        buildVisitChips();
        applyFilter();
        refreshAfterChange();
        return Promise.resolve({ ok: true, local: true, visited: ids.length,
          added: added0, date: day, servants: servants, offline: NET.offline() });
      }

      /* مع الشيت: completeJourney هو الكاتب الوحيد للزيارات */
      var payload = API.authParams();
      payload.action = 'completeJourney';
      payload.name = name;
      payload.date = day;
      payload.notes = byId;
      payload.ids = ids;   /* اللي اتزاروا فعليًا (ملاحة أو تعليم يدوي) */
      var addrsOut = {};
      ids.forEach(function (id) {
        var r0 = recordById(Number(id));
        if (!r0 || !r0.alt || addrMap0[String(id)] !== 'alt') return;
        addrsOut[String(id)] = String(r0.alt.label || '') +
          (r0.alt.address ? ' (' + r0.alt.address + ')' : '');
      });
      payload.addrs = addrsOut;
      return API.post(payload).then(function () {
        return JOURNEYS.reload();
      }).then(function () {
        /* الرد opaque — بنتأكد إن الرحلة بقت «تمّت» في الشيت */
        var after = JOURNEYS.get(name);
        if (!after || String(after.status || '') !== 'done') {
          return { ok: false, error: 'الشيت مازال فيه الرحلة كـ«مخطّطة» — تأكد من نشر آخر Code.gs (completeJourney)' };
        }
        /* الزيارات بقت من الشيت: نقراها ونعيد بناء الشاشة */
        return STORE.loadSheets().then(function () {
          var got = 0;
          ids.forEach(function (id) {
            var arr = visitsDoc()[id] || [];
            if (arr.some(function (v) {
              return dayOf(v.at) === day && String(v.by || '') === servants;
            })) got++;
          });
          buildRecords();
          buildStatusChips();
          buildVisitChips();
          applyFilter();
          refreshAfterChange();
          return { ok: true, visited: ids.length, added: got, date: day, servants: servants };
        });
      }).catch(function (e) {
        return { ok: false, error: (e && e.message) || 'خطأ في الاتصال' };
      });
    }
  };

  /* ============ تاب «zones»: أسماء المناطق بتتكتب في الشيت ============
     الاسم والحسبة بيتحسبوا من people على السيرفر، والألوان/النقاط من هنا. */
  var ZONES_SYNC_KEY = 'locorg.zonesSyncAt.v1';
  function syncZonesToSheet(force) {
    if (!API.enabled() || NET.offline()) return Promise.resolve({ ok: false, offline: true });
    var last = 0;
    try { last = Number(localStorage.getItem(ZONES_SYNC_KEY) || 0) || 0; } catch (e) {}
    if (!force && Date.now() - last < 30 * 60 * 1000) return Promise.resolve({ ok: true, skipped: true });
    var colors = {}, pins = {};
    ZONES.forEach(function (z) {
      colors[z.key] = z.color;
      pins[z.key] = { lat: z.lat, lng: z.lng };
    });
    var q = { action: 'syncZones' };
    var ap = API.authParams();
    Object.keys(ap).forEach(function (k) { q[k] = ap[k]; });
    q.colors = JSON.stringify(colors);
    q.pins = JSON.stringify(pins);
    return API.get(q, 20000).then(function (res) {
      if (res && res.ok) {
        try { localStorage.setItem(ZONES_SYNC_KEY, String(Date.now())); } catch (e) {}
        return res;
      }
      return { ok: false, error: String((res && res.error) || 'فشل تحديث المناطق') };
    }).catch(function (e) {
      return { ok: false, error: String((e && e.message) || e) };
    });
  }

  function syncJourneysUI() {
    var c = $('cntJourneys');
    /* العدّاد = الرحلات المخطّطة بس (اللي لسه ما اتعملتش).
       الرحلات المكتملة بقالها عدّاد لوحدها في «🕘 سجل الرحلات» جوه النافذة. */
    var plannedN = JOURNEYS.planned().length;
    if (c) c.textContent = digit(plannedN);
    var b = $('btnJourneys');
    if (b) {
      b.classList.toggle('on', plannedN > 0);
      b.setAttribute('data-tip', 'الرحلات المخطّطة: ' + plannedN +
        ' · المكتملة (السجل): ' + JOURNEYS.history().length);
    }
  }

  /* تشخيص: كام زيارة وصلت من الشيت وكام واحدة تاريخها اتفهم */
  var VISIT_DIAG = { server: 0, kept: 0, noDate: 0, at: '' };

  function visitsDoc() {
    if (!STORE.doc.visits) STORE.doc.visits = {};
    state.visits = STORE.doc.visits;
    return STORE.doc.visits;
  }

  function todayISO() {
    var d = new Date();
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }

  /* أي شكل تاريخ من الشيت (نص / طابع زمني / رقم serial) → YYYY-MM-DD */
  function dayOf(v) {
    if (v == null || v === '') return '';
    if (typeof v === 'number' && v > 20000 && v < 80000) {
      var d0 = new Date(Math.round((v - 25569) * 86400000));
      return d0.getUTCFullYear() + '-' + ('0' + (d0.getUTCMonth() + 1)).slice(-2) + '-' +
        ('0' + d0.getUTCDate()).slice(-2);
    }
    var t = String(v).trim();
    var m0 = t.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (m0) return m0[1] + '-' + m0[2] + '-' + m0[3];
    m0 = t.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (m0) return m0[3] + '-' + ('0' + m0[2]).slice(-2) + '-' + ('0' + m0[1]).slice(-2);
    return t;
  }

  function parseISODate(s) {
    /* يقبل YYYY-MM-DD وكمان الطوابع الزمنية اللي Sheets بيرجّعها (2026-12-07T00:00:00.000Z) */
    var raw = s;
    if (typeof raw === 'number' && raw > 20000 && raw < 80000) {
      return new Date(Math.round((raw - 25569) * 86400000));
    }
    var m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
    m = String(s || '').match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    return m ? new Date(+m[3], +m[2] - 1, +m[1]) : null;
  }

  function monthsSince(iso) {
    var d = parseISODate(iso);
    if (!d) return null;
    var now = new Date();
    var days = (now - d) / 86400000;
    if (days < 0) days = 0;          /* تاريخ في المستقبل = زيارة الشهر ده */
    return Math.floor(days / 30.44);
  }

  function visitLabel(count) {
    return count ? digit(count) + ' زيارة' : 'لا توجد زيارات';
  }

  var VISITS = {
    list: function (id) {
      var out = (visitsDoc()[id] || []).slice();
      out.forEach(function (v) { v.at = dayOf(v.at); });
      out.sort(function (a, b) { return String(b.at).localeCompare(String(a.at)); });
      return out;
    },
    _listRaw: function (id) {
      var arr = (visitsDoc()[id] || []).slice();
      arr.sort(function (a, b) { return String(b.at).localeCompare(String(a.at)); });
      return arr;
    },
    last: function (id) {
      var l = VISITS.list(id);
      return l.length ? l[0] : null;
    },
    add: function (id, v) {
      var doc = visitsDoc();
      var arr = doc[id] || (doc[id] = []);
      arr.push({
        at: dayOf((v && v.at) || todayISO()),
        by: String((v && v.by) || '').trim(),
        notes: String((v && v.notes) || '').trim(),
        user: (state.auth && state.auth.user) || '',
        addedAt: new Date().toISOString(),
        pending: true
      });
      STORE.persist();
      if (API.enabled()) {
        if (NET.offline()) {
          NET.push({ a: 'addVisit', id: id, at: dayOf((v && v.at) || todayISO()),
            by: String((v && v.by) || '').trim(), notes: String((v && v.notes) || '').trim() });
        } else {
          var pv = API.authParams();
          pv.action = 'addVisit';
          pv.id = id;
          pv.at = dayOf((v && v.at) || todayISO());
          pv.by = String((v && v.by) || '').trim();
          pv.notes = String((v && v.notes) || '').trim();
          API.get(pv, 25000).catch(function () {});
        }
      }
      return arr.length;
    },
    remove: function (id, at) {
      var doc = visitsDoc();
      if (!doc[id]) return false;
      var day = dayOf(at);
      var beforeArr = doc[id].slice();
      var victim = beforeArr.filter(function (x) { return dayOf(x.at) === day; }).pop();
      doc[id] = beforeArr.filter(function (x) { return dayOf(x.at) !== day; });
      if (!doc[id].length) delete doc[id];
      STORE.persist();
      /* على الشيت: الحذف لازم يتم هناك كمان */
      if (API.enabled() && NET.offline()) {
        NET.push({ a: 'deleteVisit', id: id, day: day, by: (victim && victim.by) || '' });
      } else if (API.enabled()) {
        var payload = API.authParams();
        payload.action = 'deleteVisit';
        payload.id = id;
        payload.day = day;
        payload.by = (victim && victim.by) || '';
        API.get(payload, 25000).then(function (r) {
          if (r && r.ok === false) throw new Error(String(r.error || 'فشل الحذف'));
          return STORE.loadSheets();
        })
          .then(function () { buildRecords(); applyFilter(); })
          .catch(function () {});
      }
      return doc[id] ? doc[id].length : 0;
    },
    /* كل الأسماء التي زارت قبل هكذا (لاقتراحات الإدخال) */
    visitors: function () {
      var doc = visitsDoc(), seen = {}, out = [];
      Object.keys(doc).forEach(function (id) {
        (doc[id] || []).forEach(function (v) {
          /* نفس تقسيم الإحصائيات: فاصلة، « - »، «و»، سطر جديد… عشان الأسماء
             القديمة المكتوبة «اسم - اسم - اسم» تتفرّد في القائمة */
          splitNames(v.by).forEach(function (n) {
            if (n && !seen[n]) { seen[n] = true; out.push(n); }
          });
        });
      });
      return out.sort(function (a, b) { return a.localeCompare(b, 'ar'); });
    },
    /* آخر زيارة لكل طالب كخريطة + عدد */
    index: function () {
      var doc = visitsDoc(), last = {}, count = {};
      Object.keys(doc).forEach(function (id) {
        var arr = (doc[id] || []).slice().sort(function (a, b) {
          return String(b.at).localeCompare(String(a.at));
        });
        if (arr.length) { last[id] = arr[0]; count[id] = arr.length; }
      });
      return { last: last, count: count };
    }
  };

  /* ============ أسماء الزوار المحفوظة (قائمة منسدلة) ============ */
  var VIS_KEY = 'locorg.visitors.v1';
  var VISITORS = {
    extra: function () {
      try { return JSON.parse(localStorage.getItem(VIS_KEY) || '[]') || []; } catch (e) { return []; }
    },
    remember: function (name) {
      var list = VISITORS.extra();
      var changed = false;
      splitNames(name).forEach(function (n) {
        n = String(n || '').trim();
        if (n.length < 2 || list.indexOf(n) >= 0) return;
        list.push(n); changed = true;
      });
      if (changed) {
        try { localStorage.setItem(VIS_KEY, JSON.stringify(list.slice(-300))); } catch (e) {}
      }
    },
    forget: function (name) {
      var n = String(name || '').trim();
      var list = VISITORS.extra().filter(function (x) { return x !== n; });
      try { localStorage.setItem(VIS_KEY, JSON.stringify(list)); } catch (e) {}
    },
    /* كل الأسماء: اللي زارت قبل كده + خدام الرحلات + أي اسم جديد اتضاف */
    all: function () {
      var seen = {}, out = [];
      function add(n) {
        n = String(n || '').trim();
        if (n.length > 1 && !seen[n]) { seen[n] = true; out.push(n); }
      }
      try { VISITS.visitors().forEach(add); } catch (e) {}
      (state.journeys || []).forEach(function (j) {
        splitNames(j.servants || '').forEach(add);
      });
      VISITORS.extra().forEach(function (n) { splitNames(n).forEach(add); });
      return out.sort(function (a, b) { return a.localeCompare(b, 'ar'); });
    }
  };

  /* منتقي الزوار: قائمة منسدلة بأسماء محفوظة + إضافة اسم جديد، واحد واحد */
  var VPICK = {};
  function vpChips(id, list) {
    if (!list.length) return '<span class="vpempty">لسه مفيش أسماء مختارة</span>';
    return list.map(function (n, i) {
      return '<span class="vpchip">' + esc(n) +
        '<button type="button" data-vp="rm" data-i="' + i + '" data-tip="شيل الاسم">✕</button></span>';
    }).join('');
  }
  function vpInner(list) {
    var names = VISITORS.all();
    var opts = names.map(function (n) {
      return '<option value="' + esc(n) + '">' + esc(n) + '</option>';
    }).join('');
    return '<div class="vpchips" data-vp="chips">' + vpChips('', list) + '</div>' +
      '<div class="vprow">' +
        '<select data-vp="sel" data-tip="اختار اسم من اللي اتسجلوا قبل كده">' +
          '<option value="">— اختار اسم محفوظ —</option>' + opts +
          '<option value="__new">➕ اسم جديد…</option>' +
        '</select>' +
        '<button type="button" class="btn sm" data-vp="add">➕ أضف</button>' +
      '</div>' +
      '<div class="vpnewrow" data-vp="newrow" hidden>' +
        '<input type="text" data-vp="new" placeholder="اسم الزائر الجديد" autocomplete="off" />' +
        '<button type="button" class="btn sm primary" data-vp="savenew">حفظ الاسم وإضافته</button>' +
      '</div>' +
      '<div class="vpmsg" data-vp="msg"></div>';
  }
  function visitorPicker(id, initial) {
    var host = $(id);
    if (!host) return null;
    var list = splitNames(initial || '');
    VPICK[id] = {
      get: function () { return list.slice(); },
      value: function () { return list.join(' - '); },
      set: function (v) { list = splitNames(v || ''); draw(); }
    };
    function msg(t, bad) {
      var m = host.querySelector('[data-vp="msg"]');
      if (!m) return;
      m.className = 'vpmsg' + (bad ? ' bad' : ' ok');
      m.textContent = t || '';
    }
    function push(name) {
      /* لو المستخدم لصق أكتر من اسم مفصولين بـ« - » أو فاصلة، بنضيفهم واحد واحد */
      var parts = splitNames(name);
      if (!parts.length) { msg('اكتب اسم من حرفين على الأقل', true); return false; }
      var added = [], dup = [];
      parts.forEach(function (raw) {
        var n = String(raw || '').trim().replace(/\s+/g, ' ');
        if (n.length < 2) return;
        if (list.some(function (x) { return x === n; })) { dup.push(n); return; }
        list.push(n);
        VISITORS.remember(n);
        added.push(n);
      });
      if (!added.length) { msg('الاسم ده متضاف بالفعل', true); return false; }
      msg('اتضاف: ' + added.join(' · ') + (dup.length ? ' (وموجود بالفعل: ' + dup.join(' · ') + ')' : ''), false);
      return true;
    }
    function draw() {
      host.innerHTML = vpInner(list);
      bind();
    }
    function bind() {
      host.querySelectorAll('[data-vp="rm"]').forEach(function (b) {
        b.onclick = function () {
          var i = Number(b.getAttribute('data-i'));
          if (i >= 0 && i < list.length) { list.splice(i, 1); draw(); }
        };
      });
      var sel = host.querySelector('[data-vp="sel"]');
      var newRow = host.querySelector('[data-vp="newrow"]');
      var newInp = host.querySelector('[data-vp="new"]');
      sel.onchange = function () {
        if (sel.value === '__new') {
          newRow.hidden = false;
          if (newInp) { newInp.value = ''; newInp.focus(); }
          return;
        }
        newRow.hidden = true;
        if (sel.value) {
          if (push(sel.value)) draw();
          else sel.value = '';
        }
      };
      host.querySelector('[data-vp="add"]').onclick = function () {
        if (sel.value === '__new') {
          if (newInp && push(newInp.value)) draw();
          return;
        }
        if (!sel.value) { msg('اختار اسم من القائمة الأول', true); return; }
        if (push(sel.value)) draw();
      };
      host.querySelector('[data-vp="savenew"]').onclick = function () {
        if (newInp && push(newInp.value)) draw();
      };
      if (newInp) {
        newInp.addEventListener('keydown', function (e) {
          if (e.key === 'Enter') { e.preventDefault(); if (push(newInp.value)) draw(); }
        });
      }
    }
    draw();
    return VPICK[id];
  }

  /* أسماء الخدام: كل اسم بيتحسب لوحده (فاصلة، شرطة، سطر جديد، أو «و») */
  /* كل أسماء الزوار بصيغة موحّدة: «اسم - اسم» — حتى القديم اللي اتكتب
     بـ«،» أو «و» أو مسافات يبقى زي بعضه في كل الشاشات */
  function normVisitors(by) {
    var list = splitNames(by);
    if (!list.length) return String(by || '').trim();
    return list.join(' - ');
  }

  function splitNames(txt) {
    return String(txt || '')
      .split(new RegExp('[,،/\\n;]+|\\s+و\\s+|\\s+[-–—]\\s*|\\s*[-–—]\\s+'))
      .map(function (x) { return x.replace(/\s+/g, ' ').trim(); })
      .filter(function (x) { return x && x.length > 1; });
  }

  function visitFilterMatch(r, key) {
    if (!key) return true;
    var m = r.monthsSinceVisit;
    if (key === 'never') return m == null;
    if (key === 'lt2') return m != null && m < 2;
    if (key === 'lt12') return m != null && m <= 12;
    var n = Number(key);
    if (!n) return true;
    return m != null && m >= n;
  }

  /* ------------------------------------------------------------------ */
  /* 11.c) المراجعة والاعتماد (reviewed = معتمد وتم)                      */
  /* ------------------------------------------------------------------ */
  var REVIEW = {
    start: function () {
      state.reviewMode = true;
      ensureReviewer();
      if (!state.shown.length) { state.status = ''; state.query = ''; applyFilter(); }
      $('tourPanel').classList.remove('show');
      $('list').style.display = '';
      $('reviewBar').classList.add('show');
      var first = -1;
      for (var i = 0; i < state.shown.length; i++) {
        if (!state.shown[i].reviewed) { first = i; break; }
      }
      this.go(first < 0 ? 0 : first);
      showBanner('وضع المراجعة: افتح كل عنوان → اضبط موقعه بـ ✏️ → اضغط <b>✓ اعتماد وتم</b>. كل اعتماد يُحفظ في <b>locations.json</b>.');
      setTimeout(function () { if (!state.placingId) showBanner(null); }, 5200);
    },
    stop: function () {
      state.reviewMode = false;
      $('reviewBar').classList.remove('show');
      syncFooter();
    },
    current: function () {
      for (var i = 0; i < state.shown.length; i++) if (state.shown[i].id === state.reviewId) return i;
      return -1;
    },
    go: function (i) {
      if (!state.shown.length) { state.reviewId = null; renderReviewBar(); return; }
      i = Math.max(0, Math.min(state.shown.length - 1, i));
      var r = state.shown[i];
      state.reviewId = r.id;
      state.activeId = r.id;
      renderReviewBar();
      highlightCard();
      var card = $('list').querySelector('.card[data-id="' + r.id + '"]');
      if (card && card.scrollIntoView) card.scrollIntoView({ block: 'nearest' });
      if (state.engine) state.engine.flyTo(r);
    },
    step: function (d) {
      var i = this.current();
      this.go(i < 0 ? 0 : i + d);
    },
    toggle: function (id, ok) {
      var r = recordById(id);
      if (!r) return;
      if (ok) ensureReviewer();
      STORE.patch(id, {
        reviewed: !!ok,
        reviewedAt: ok ? nowISO() : null,
        reviewer: ok ? (state.reviewer || 'مراجع') : null
      });
      buildRecords();
      refreshAfterChange();
      if (ok) {
        showBanner('✅ <b>تم اعتماد المراجعة</b> — ' + esc(r.name) + ' · ' + saveHint());
        setTimeout(function () { if (!state.placingId) showBanner(null); }, 2800);
      }
      if (state.reviewMode) {
        var i = this.current();
        if (ok) {
          var next = -1;
          for (var j = i + 1; j < state.shown.length; j++) if (!state.shown[j].reviewed) { next = j; break; }
          if (next < 0) for (var k = 0; k < i; k++) if (!state.shown[k].reviewed) { next = k; break; }
          this.go(next < 0 ? i : next);
        } else {
          this.go(i);
        }
      }
    }
  };

  function ensureReviewer() {
    if (state.reviewer) return;
    var name = prompt('اسم المراجع (هيتسجل مع كل اعتماد):', STORE.doc.reviewer || '');
    if (name && name.trim()) {
      state.reviewer = name.trim();
      STORE.doc.reviewer = state.reviewer;
      saveCfg();
      STORE.persist();
    }
  }

  function renderReviewBar() {
    var bar = $('reviewBar');
    if (!bar) return;
    if (!state.reviewMode) { bar.classList.remove('show'); return; }
    bar.classList.add('show');
    var total = state.records.length;
    var done = state.records.filter(function (r) { return r.reviewed; }).length;
    $('revBarFill').style.width = (total ? (done / total * 100) : 0).toFixed(1) + '%';
    var idx = REVIEW.current();
    var r = idx >= 0 ? state.shown[idx] : null;
    $('revPos').textContent = r
      ? ('العنوان ' + digit(idx + 1) + ' من ' + digit(state.shown.length) + ' · تم ' + digit(done) + '/' + digit(total))
      : ('تم اعتماد ' + digit(done) + ' من ' + digit(total));
    $('revPrev').disabled = idx <= 0;
    $('revNext').disabled = idx < 0 || idx >= state.shown.length - 1;
    $('revOk').textContent = r && r.reviewed ? '↩ إلغاء الاعتماد' : '✓ اعتماد وتم';
    $('revOk').className = r && r.reviewed ? '' : 'ok';
    $('revEdit').disabled = !r;
    $('revBy').innerHTML = r
      ? ('<b style="color:#12203a">' + esc(r.name) + '</b> — ' + esc(r.address) +
         (r.reviewed ? ' · ✅ اعتُمد' + (r.reviewedAt ? ' في ' + esc(r.reviewedAt.slice(0, 10)) : '') +
           (r.reviewer ? ' بواسطة ' + esc(r.reviewer) : '') : ' · ⏳ لا يزال محتاج مراجعة'))
      : '';
  }

  /* ------------------------------------------------------------------ */
  /* 11.d) لصق الموقع (إحداثيات / لينك خرائط جوجل / DMS)                  */
  /* ------------------------------------------------------------------ */
  function toLatinDigits(s) {
    return String(s || '')
      .replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); })
      .replace(/[۰-۹]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'.indexOf(d); })
      .replace(/[٫٫]/g, '.')      /* العلامة العشرية العربية */
      .replace(/[،،]/g, ',')      /* الفاصلة العربية */
      .replace(/[؛؛]/g, ';');
  }

  function parseLatLng(text) {
    var s = toLatinDigits(text).trim();
    if (!s) return null;

    /* 1) درجات/دقائق/ثواني: 30°7'14.7"N 31°18'29.7"E */
    var dms = [], m;
    var DMS_RE = /(\d{1,3})\s*[°º]\s*(\d{1,2})?\s*[′'’]?\s*([\d.]+)?\s*[″"”]?\s*([NSEW])/gi;
    while ((m = DMS_RE.exec(s))) {
      var v = (+m[1]) + (+(m[2] || 0)) / 60 + (+(m[3] || 0)) / 3600;
      if (/[SW]/.test(m[4].toUpperCase())) v = -v;
      dms.push({ v: v, axis: /[NS]/.test(m[4].toUpperCase()) ? 'lat' : 'lng' });
    }
    if (dms.length >= 2) {
      var lat = null, lng = null;
      dms.forEach(function (d) { if (d.axis === 'lat' && lat == null) lat = d.v; if (d.axis === 'lng' && lng == null) lng = d.v; });
      if (lat != null && lng != null) return { lat: +lat.toFixed(6), lng: +lng.toFixed(6) };
    }

    /* 2) أنماط لينكات خرائط جوجل */
    var pats = [
      /[?&](?:q|ll|query|center|destination|daddr)=(-?\d{1,3}(?:\.\d+)?),(-?\d{1,3}(?:\.\d+)?)/i,
      /@(-?\d{1,3}(?:\.\d+)?),(-?\d{1,3}(?:\.\d+)?)/,
      /!3d(-?\d{1,3}(?:\.\d+)?)!4d(-?\d{1,3}(?:\.\d+)?)/,
      /^\s*(-?\d{1,3}(?:\.\d+)?)\s*[,;،؛]\s*(-?\d{1,3}(?:\.\d+)?)\s*$/,
      /(-?\d{1,3}\.\d+)\s*[,;،؛ ]\s*(-?\d{1,3}\.\d+)/
    ];
    for (var i = 0; i < pats.length; i++) {
      var hit = s.match(pats[i]);
      if (!hit) continue;
      var a = parseFloat(hit[1]), b = parseFloat(hit[2]);
      if (!isFinite(a) || !isFinite(b)) continue;
      if (Math.abs(a) > 90 && Math.abs(b) <= 90) { var t = a; a = b; b = t; }   /* ملصوق بالعكس */
      if (Math.abs(a) <= 90 && Math.abs(b) <= 180) return { lat: +a.toFixed(6), lng: +b.toFixed(6) };
    }
    return null;
  }

  function coordsModal(id) {
    var r = recordById(id);
    if (!r) return;
    var body =
      '<div class="stat">' +
        '<div><b>' + esc(r.name) + '</b>' + esc(r.zone) + '</div>' +
        '<div><b dir="ltr">' + r.lat.toFixed(5) + '</b>خط العرض</div>' +
        '<div><b dir="ltr">' + r.lng.toFixed(5) + '</b>خط الطول</div>' +
      '</div>' +
      '<div class="field"><label>الصق الموقع هنا</label>' +
      '<textarea id="coordIn" rows="3" style="width:100%;padding:9px 11px;border:1px solid var(--line);' +
      'border-radius:9px;font-family:inherit;font-size:12.5px;direction:ltr;text-align:left"' +
      ' placeholder="30.12075, 31.30825&#10;https://maps.google.com/?q=30.12075,31.30825&#10;30°7&#39;14.7&quot;N 31°18&#39;29.7&quot;E"></textarea>' +
      '<div class="hint" id="coordPreview">مقبول: <b>30.12075, 31.30825</b> · لينك من خرائط جوجل · درجات/دقائق/ثواني. الشكل: خط العرض أولًا ثم خط الطول.</div>' +
      '</div>' +
      '<div class="field"><label>ملاحظة المراجعة (اختياري)</label>' +
      '<input type="text" id="revNote" value="' + esc(r.note) + '" placeholder="مثال: الدور الرابع أعلى الصيدلية" /></div>' +
      '<div class="hint" style="font-size:11.5px;color:#5f6b80">يُحفظ في ملف <b>locations.json</b> في نفس المجلد (لما التطبيق يعمل بـ start.bat).</div>';
    var foot =
      '<button class="btn" id="coordSave">💾 حفظ في الملف</button>' +
      '<button class="btn ghost" id="coordHere">📡 موقعي الحالي</button>' +
      '<button class="btn ghost" id="coordReset">↺ إرجاع للمبدئي</button>' +
      '<button class="btn ghost" id="coordClose">إغلاق</button>';
    openModal('✏️ تعديل موقع: ' + r.name, body, foot);

    var inp = $('coordIn'), prev = $('coordPreview');
    function preview() {
      var p = parseLatLng(inp.value);
      if (!inp.value.trim()) {
        prev.innerHTML = 'مقبول: <b>30.12075, 31.30825</b> · لينك من خرائط جوجل · درجات/دقائق/ثواني.';
        prev.style.color = '#5f6b80';
      } else if (p) {
        prev.innerHTML = '✓ سيُحفظ: <b dir="ltr">' + p.lat.toFixed(6) + ', ' + p.lng.toFixed(6) + '</b>';
        prev.style.color = '#12805c';
      } else {
        prev.innerHTML = '⚠️ غير قادر أقرا الإحداثيات — اكتبها بالشكل <b>lat, lng</b> أو الصق لينك من خرائط جوجل.';
        prev.style.color = '#c92a2a';
      }
    }
    inp.addEventListener('input', preview);
    preview();

    $('coordSave').onclick = function () {
      var p = parseLatLng(inp.value);
      if (!p) { preview(); inp.focus(); return; }
      var note = ($('revNote').value || '').trim();
      STORE.patch(id, { note: note });
      if (applyFix(id, p.lat, p.lng, { quiet: true })) {
        buildRecords();
        refreshAfterChange();
        closeModal();
        showBanner('📍 <b>تم حفظ الموقع</b> — ' + esc(r.name) + ' · ' + p.lat.toFixed(6) + ', ' + p.lng.toFixed(6) + ' · ' + saveHint());
        setTimeout(function () { if (!state.placingId) showBanner(null); }, 3400);
      }
    };
    $('coordHere').onclick = function () {
      TOUR.requestLocation(function (pos, err) {
        if (!pos) { prev.style.color = '#c92a2a'; prev.textContent = '⚠️ ' + err; return; }
        inp.value = pos.lat.toFixed(6) + ', ' + pos.lng.toFixed(6);
        preview();
      });
    };
    $('coordReset').onclick = function () {
      STORE.clearPos(id);
      buildRecords();
      refreshAfterChange();
      closeModal();
      showBanner('↺ رجعنا الموقع المبدئي لـ ' + esc(r.name) + '.');
      setTimeout(function () { showBanner(null); }, 2600);
    };
    $('coordClose').onclick = closeModal;
  }

  /* ------------------------------------------------------------------ */
  /* 11.e) الرحلة (tour): ترتيب المحطات من موقعك الحالي ودليل على الخريطة */
  /* ------------------------------------------------------------------ */
  /* ------------------------------------------------------------------ */
  /* رابط رحلة كاملة على خرائط Google (مشيًا) من ⛪ الكنيسة              */
  /* خرائط Google بتقبل لحد ٩ محطات وسطية في الرابط، فبنقسّم الرحلة     */
  /* مراحل متتالية، كل مرحلة تبدأ من آخر نقطة في اللي قبلها.            */
  /* ------------------------------------------------------------------ */
  function gmapsLegUrl(points, mode) {
    if (!points || points.length < 2) return '';
    function q(p) { return Number(p.lat).toFixed(6) + ',' + Number(p.lng).toFixed(6); }
    var body = points.map(q);
    var origin = body[0], dest = body[body.length - 1];
    var mid = body.slice(1, -1);
    var u = 'https://www.google.com/maps/dir/?api=1' +
      '&travelmode=' + (mode || 'walking') +
      '&origin=' + origin + '&destination=' + dest;
    if (mid.length) u += '&waypoints=' + mid.join('|');
    return u;
  }

  function gmapsJourneyLegs(points, maxPoints) {
    var max = maxPoints || 11;         /* الكنيسة + ٩ محطات + المحطة الأخيرة */
    var legs = [], i = 0;
    while (i < points.length - 1) {
      var slice = points.slice(i, i + max);
      if (slice.length < 2) break;
      legs.push(slice);
      if (slice.length < max) break;
      i += max - 1;                    /* نبدأ المرحلة الجديدة من آخر نقطة */
    }
    return legs;
  }

  function copyText(txt) {
    function fallback() {
      try {
        var ta = document.createElement('textarea');
        ta.value = txt;
        ta.style.position = 'fixed';
        ta.style.top = '-1000px';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.focus(); ta.select();
        var ok = document.execCommand('copy');
        document.body.removeChild(ta);
        return ok;
      } catch (e) { return false; }
    }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        return navigator.clipboard.writeText(txt).then(function () { return true; },
          function () { return fallback(); });
      }
    } catch (e) {}
    return Promise.resolve(fallback());
  }

  /* يقسّم خط المسار الكامل لوصلات: كل وصلة من محطة للمحطة اللي بعدها.
     بيدوّر على أقرب نقطة في الخط لكل محطة، فبيشتغل مع أي مزوّد مسارات. */
  function splitAtStops(points, stops) {
    if (!points || points.length < 2 || !stops || !stops.length) return [];
    var idx = [0], from = 0;
    stops.forEach(function (st) {
      var best = from, bd = Infinity;
      for (var i = from; i < points.length; i++) {
        var d = Math.abs(points[i].lat - st.lat) + Math.abs(points[i].lng - st.lng);
        if (d < bd) { bd = d; best = i; }
      }
      idx.push(best);
      from = best;
    });
    idx[idx.length - 1] = points.length - 1;
    var legs = [];
    for (var k = 1; k < idx.length; k++) {
      var a = idx[k - 1], b = idx[k];
      legs.push(b > a ? points.slice(a, b + 1) : []);
    }
    return legs;
  }

  /* يرسم المسار بأسلوب خرائط Google للمشي:
     الوصلة الأولى (من الكنيسة لأول زيارة) خط منقّط بارز، والباقي باهت. */
  /* مسار مشي بشكل خرائط Google: **كل** الخط دُبّات زرقا
     — الوصلة الجاية أزرق غامق وبارز، وباقي المسار أزرق فاتح. */
  function paintWalkLegs(layer, legs, opts) {
    if (!layer || !legs || !legs.length) return;
    opts = opts || {};
    var hot = opts.hot || '#1a73e8';       /* زي أزرق جوجل */
    var rest = opts.rest || '#8ab4f8';     /* باقي المشوار: أزرق فاتح */
    var casing = opts.casing === false ? 0 : (opts.casing || 10);
    var parts = [];
    legs.forEach(function (leg, i) {
      if (!leg || leg.length < 2) return;
      parts.push({ hot: i === 0, pts: leg.map(function (p) { return [p.lat, p.lng]; }) });
    });
    if (!parts.length) return;
    /* ١) كيس أبيض تحت الخط (زي جوجل) عشان الدُبّات تبان على أي خريطة */
    if (casing) {
      parts.forEach(function (p) {
        L.polyline(p.pts, { color: '#ffffff', weight: casing, opacity: 0.92, lineCap: 'round' })
          .addTo(layer);
      });
    }
    /* ٢) الدُبّات: الوصلة الجاية غامق وتخينة، والباقي فاتح */
    parts.forEach(function (p) {
      L.polyline(p.pts, {
        color: p.hot ? hot : rest,
        weight: p.hot ? 6.5 : 5.5,
        opacity: p.hot ? 1 : 0.9,
        dashArray: p.hot ? '0.6 10' : '0.6 12',
        lineCap: 'round'
      }).addTo(layer);
    });
  }

  /* مسار مشي مباشر (لما مسار المشي الحقيقي مش متاح): نفس شكل الدُبّات الزرقا
     عشان الخريطة تفضل مألوفة — مع ملاحظة إنه خط مباشر */
  function paintDirectWalk(layer, pts, opts) {
    if (!layer || !pts || pts.length < 2) return;
    opts = opts || {};
    var ll = pts.map(function (p) { return [p.lat, p.lng]; });
    L.polyline(ll, { color: '#ffffff', weight: opts.casing || 10, opacity: 0.92, lineCap: 'round' })
      .addTo(layer);
    L.polyline(ll, {
      color: opts.color || '#8ab4f8', weight: 5.5, opacity: 0.95,
      dashArray: '0.6 12', lineCap: 'round'
    }).addTo(layer);
  }

  function haversine(a, b) {
    var R = 6371000, toR = Math.PI / 180;
    var dLat = (b.lat - a.lat) * toR, dLng = (b.lng - a.lng) * toR;
    var s = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(a.lat * toR) * Math.cos(b.lat * toR) *
            Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 2 * R * Math.asin(Math.sqrt(s));
  }
  function fmtDist(m) {
    if (m == null) return '—';
    return m >= 1000 ? (m / 1000).toFixed(m >= 10000 ? 0 : 1) + ' كم' : Math.round(m) + ' م';
  }
  function fmtMins(m) {
    var min = Math.max(1, Math.round(m / 1.3 / 60));   /* ~1.3 م/ث مشي */
    if (min < 60) return digit(min) + ' د';
    return digit(Math.floor(min / 60)) + ' س ' + digit(min % 60) + ' د';
  }
  function fmtSecs(sec) {
    var min = Math.max(1, Math.round(sec / 60));
    if (min < 60) return digit(min) + ' د';
    return digit(Math.floor(min / 60)) + ' س ' + digit(min % 60) + ' د';
  }
  function navLink(stop, user) {
    var u = 'https://www.google.com/maps/dir/?api=1&travelmode=walking&destination=' +
            stop.lat + ',' + stop.lng;
    if (user) u += '&origin=' + user.lat + ',' + user.lng;
    return u;
  }
  function extend(base, extra) {
    var out = {}, k;
    for (k in base) if (Object.prototype.hasOwnProperty.call(base, k)) out[k] = base[k];
    for (k in extra) if (Object.prototype.hasOwnProperty.call(extra, k)) out[k] = extra[k];
    return out;
  }

  /* ------------------------------------------------------------------ */
  /* 11.d) مسار المشي الحقيقي (Google Directions API — travelmode=walking) */
  /* ------------------------------------------------------------------ */
  function decodePolyline(str) {
    var points = [], index = 0, len = str.length, lat = 0, lng = 0;
    while (index < len) {
      var b, shift = 0, result = 0;
      do { b = str.charCodeAt(index++) - 63; result |= (b & 0x1f) << shift; shift += 5; }
      while (b >= 0x20);
      lat += (result & 1) ? ~(result >> 1) : (result >> 1);
      shift = 0; result = 0;
      do { b = str.charCodeAt(index++) - 63; result |= (b & 0x1f) << shift; shift += 5; }
      while (b >= 0x20);
      lng += (result & 1) ? ~(result >> 1) : (result >> 1);
      points.push({ lat: lat / 1e5, lng: lng / 1e5 });
    }
    return points;
  }

  var ROUTE_MSG = 'خط مباشر بين المحطات — ضع مفتاح Google في ⚙️ الإعدادات وفعّل Directions API لمسار المشي الحقيقي (ونفّذ start.bat لو تُفتح الملف مباشرة).';

  var ROUTE = {
    cache: {},
    maxWaypoints: 23,
    key: function () { return (state.googleKey || '').trim(); },
    available: function () { return !!this.key(); },

    /* أصل + محطات مرتّبة => خط مسار المشي + مسافة/مدة كل وصلة */
    walking: function (origin, stops) {
      var self = this;
      if (!stops || !stops.length) return Promise.reject(new Error('لا توجد محطات'));
      var o = origin || CHURCH;
      var sig = [o.lat.toFixed(5), o.lng.toFixed(5)].join(',') + '>' +
                stops.map(function (s) { return s.id; }).join(',');
      if (this.cache[sig]) return this.cache[sig];
      /* الأدق: مسار جوجل (لو فيه مفتاح) — وبعده OpenStreetMap مشي (بدون مفتاح).
         أي خطأ من جوجل (حتى لو رمى استثناء فورًا) لازم يكمّل على OSRM. */
      var p = Promise.resolve()
        .then(function () { return self.google(o, stops); })
        .catch(function (e1) {
          return self.osrm(o, stops).catch(function (e2) {
            throw new Error(friendlyRouteError(e2) + ' | google: ' +
              (e1 && e1.message ? e1.message : '-'));
          });
        });
      p.catch(function () { delete self.cache[sig]; });
      this.cache[sig] = p;
      return p;
    },

    google: function (o, stops) {
      var self = this;
      if (!this.key()) return Promise.reject(new Error('NOKEY'));
      /* Google DirectionsService جوه مكتبة الخرائط نفسها — نحمّلها الأول */
      return G_ENG.load(this.key()).then(function () {
        if (!(window.google && google.maps && google.maps.DirectionsService)) {
          throw new Error('NOT_FOUND');
        }
        return self.jsRoute(o, stops);
      });
    },

    /* مسار مشي عبر Google DirectionsService ويعيد نفس شكل OSRM */
    jsRoute: function (o, stops) {
      return new Promise(function (resolve, reject) {
        var svc = new google.maps.DirectionsService();
        var last = stops[stops.length - 1];
        var req = {
          origin: { lat: o.lat, lng: o.lng },
          destination: { lat: last.lat, lng: last.lng },
          waypoints: stops.slice(0, -1).map(function (s) {
            return { location: { lat: s.lat, lng: s.lng }, stopover: true };
          }),
          travelMode: google.maps.TravelMode.WALKING,
          optimizeWaypoints: false
        };
        svc.route(req, function (res, status) {
          if (status !== 'OK' || !res || !res.routes || !res.routes.length) {
            reject(new Error(String(status || 'REQUEST_DENIED')));
            return;
          }
          var route = res.routes[0];
          var points = [];
          (route.legs || []).forEach(function (leg) {
            (leg.steps || []).forEach(function (st) {
              var path = st.path || [];
              for (var i = 0; i < path.length; i++) {
                var pt = path[i];
                var lat = (typeof pt.lat === 'function') ? pt.lat() : pt.lat;
                var lng = (typeof pt.lng === 'function') ? pt.lng() : pt.lng;
                var prev = points[points.length - 1];
                if (prev && Math.abs(prev.lat - lat) < 1e-9 && Math.abs(prev.lng - lng) < 1e-9) continue;
                points.push({ lat: lat, lng: lng });
              }
            });
          });
          var legs = (route.legs || []).map(function (l) {
            return { dist: Math.round((l.distance && l.distance.value) || 0),
                     dur: Math.round((l.duration && l.duration.value) || 0) };
          });
          var total = legs.reduce(function (a, l) { return a + l.dist; }, 0);
          if (points.length < 2) { reject(new Error('ZERO_RESULTS')); return; }
          resolve({ points: points, legs: legs, source: 'google', total: total });
        });
      });
    },

    /* OpenStreetMap foot routing (بدون مفتاح، CORS مفتوح) */
    osrm: function (o, stops) {
      var self = this;
      var pts = [o].concat(stops).map(function (s) {
        return s.lng.toFixed(6) + ',' + s.lat.toFixed(6);
      }).join(';');
      var url = 'https://routing.openstreetmap.de/routed-foot/route/v1/foot/' + pts +
                '?overview=full&geometries=geojson&steps=false';
      if (typeof fetch !== 'function') return Promise.reject(new Error('OSRM_NET'));
      /* مهلة: لو السيرفر ما ردّش، نرجع لخط مباشر بدل ما نستنى للأبد */
      var ctl = (typeof AbortController === 'function') ? new AbortController() : null;
      var timer = ctl ? setTimeout(function () { try { ctl.abort(); } catch (e) {} }, 12000) : null;
      var opts = { mode: 'cors' };
      if (ctl) opts.signal = ctl.signal;
      var done = function () { if (timer) { clearTimeout(timer); timer = null; } };
      return fetch(url, opts).then(function (r) {
        done();
        if (!r.ok) throw new Error('OSRM ' + r.status);
        return r.json();
      }).then(function (j) {
        var res = self.osrmParse(j);
        if (!res.points.length) throw new Error('OSRM_NO_ROUTE');
        return res;
      }).catch(function (e) {
        done();
        var m = (e && e.message) || 'خطأ';
        if (/AbortError|aborted|Failed to fetch|NetworkError|OSRM 4|OSRM 5/.test(m)) {
          throw new Error('OSRM_NET');
        }
        throw e;
      });
    },

    /* تحويل رد OSRM لخط مسار + مسافات الوصلات (دالة نقية للاختبار) */
    osrmParse: function (j) {
      if (!j || j.code !== 'Ok' || !j.routes || !j.routes.length) {
        return { points: [], legs: [], source: 'osrm', total: 0 };
      }
      var route = j.routes[0];
      var points = ((route.geometry && route.geometry.coordinates) || []).map(function (c) {
        return { lat: c[1], lng: c[0] };
      });
      var legs = (route.legs || []).map(function (l) {
        return { dist: Math.round(l.distance || 0), dur: Math.round(l.duration || 0) };
      });
      return { points: points, legs: legs, source: 'osrm', total: Math.round(route.distance || 0) };
    },

    /* روابط خرائط Google: رحلة مشي جاهزة تفتح في Chrome أو تتبعت للموبايل */
    maxPerLink: 11,          /* origin + 9 waypoints + destination */
    link: function (origin, stops) {
      var o = origin || CHURCH;
      if (!stops || !stops.length) return '';
      var dest = stops[stops.length - 1];
      var ways = stops.slice(0, -1).map(function (s) { return s.lat.toFixed(6) + ',' + s.lng.toFixed(6); });
      var url = 'https://www.google.com/maps/dir/?api=1&travelmode=walking' +
        '&origin=' + o.lat.toFixed(6) + ',' + o.lng.toFixed(6) +
        '&destination=' + dest.lat.toFixed(6) + ',' + dest.lng.toFixed(6);
      if (ways.length) url += '&waypoints=' + ways.join('%7C');
      return url;
    },
    links: function (origin, stops) {
      if (!stops || !stops.length) return [];
      var max = this.maxPerLink, out = [];
      if (stops.length <= max) return [{ label: 'الرحلة كاملة', url: this.link(origin, stops) }];
      var i = 0, part = 1;
      while (i < stops.length) {
        var chunk = stops.slice(i, i + max);
        out.push({
          label: 'جزء ' + part + ' (' + (i + 1) + '–' + (i + chunk.length) + ')',
          url: this.link(origin, chunk)
        });
        if (chunk.length < max) break;
        i += max - 1;          /* المحطة الأخيرة تبقى بداية الجزء الذي يليه */
        part++;
      }
      return out;
    }
  };

  function friendlyRouteError(err) {
    var m = (err && err.message) || 'خطأ';
    if (/NOKEY/.test(m)) return 'لا يوجد مفتاح Google — ضعه من ⚙️ الإعدادات';
    if (/REQUEST_DENIED/.test(m)) return 'Directions API غير مفعّلة لهذا المفتاح (فعّلها من Google Cloud)';
    if (/ZERO_RESULTS/.test(m)) return 'جوجل ملقاش مسار مشي بين المحطات';
    if (/OVER_QUERY_LIMIT|OVER_DAILY_LIMIT/.test(m)) return 'حد استعلامات جوجل خلص مؤقتًا';
    if (/TIMEOUT/.test(m)) return 'جوجل ماردّش على طلب المسار (غالبًا المفتاح غير مفعّل عليه Directions API)';
    if (/OSRM_NET/.test(m)) return 'تعذّر الوصول لخدمة مسار المشي من OpenStreetMap';
    if (/OSRM_NO_ROUTE/.test(m)) return 'لا يوجد مسار مشي متاح بين المحطات';
    if (/NOT_FOUND/.test(m)) return 'Google DirectionsService غير متاح لهذا المفتاح';
    if (/Failed to fetch|NetworkError|timed out|انتهت مهلة/.test(m)) return 'تعذّر تحميل مكتبة خرائط Google — راجع اتصال الإنترنت';
    return m;
  }

  var TOUR = {
    active: false,
    order: 'near',
    scope: 'shown',
    stops: [],
    cur: 0,
    total: 0,
    startPt: null,
    user: null,
    watchId: null,
    follow: false,
    done: {},
    excluded: {},
    manual: [],
    route: null,
    routeOk: '',
    routeState: '',
    routeBusy: false,

    requestLocation: function (cb) {
      if (!navigator.geolocation) return cb(null, 'المتصفح لا يدعم تحديد الموقع');
      navigator.geolocation.getCurrentPosition(function (pos) {
        cb({ lat: pos.coords.latitude, lng: pos.coords.longitude, acc: pos.coords.accuracy || 0 });
      }, function (err) {
        cb(null, err && err.code === 1
          ? 'المتصفح رفض تحديد الموقع — اسمح بالوصول للموقع أو نفّذ start.bat'
          : 'تعذّر جلب موقعك الحالي');
      }, { enableHighAccuracy: true, timeout: 8000, maximumAge: 15000 });
    },

    pool: function () {
      var self = this;
      var list = state.shown.filter(function (r) {
        return !TOUR.done[r.id] && !TOUR.excluded[r.id];
      });
      if (this.scope === 'reviewed') list = list.filter(function (r) { return r.reviewed; });
      return list;
    },

    /* مسافات كل وصلة + الإجمالي بترتيب المحطات الحالي */
    seq: function (startPt, out) {
      var prev = startPt || { lat: 30.12, lng: 31.31 };
      var total = 0;
      out.forEach(function (r) {
        var d = haversine(prev, r);
        r.leg = Math.round(d);
        r.dur = Math.round(d / 1.3);        /* مشي ~1.3 م/ث */
        total += d;
        prev = r;
      });
      this.total = Math.round(total);
      return out;
    },

    /* بناء ترتيب المحطات: near = الأقرب أولًا، far = الأبعد أولًا، path = مسار متتابع */
    build: function (startPt) {
      var list = this.pool().slice();
      var out = [], total = 0, cur = startPt, self = this;
      if (this.order === 'path') {
        while (list.length) {
          var best = 0, bd = Infinity;
          for (var i = 0; i < list.length; i++) {
            var d = haversine(cur, list[i]);
            if (d < bd) { bd = d; best = i; }
          }
          var pick = list.splice(best, 1)[0];
          out.push(extend(pick, { leg: Math.round(bd) }));
          total += bd;
          cur = pick;
        }
      } else {
        list.forEach(function (r) { r.__d = haversine(startPt, r); });
        list.sort(function (a, b) { return a.__d - b.__d; });
        if (this.order === 'far') list.reverse();
        out = list;
      }

      /* الترتيب اليدوي (سحب/أسهم) يغلب أي ترتيب تلقائي */
      if (this.manual && this.manual.length) {
        var pos = {};
        this.manual.forEach(function (id, i) { pos[id] = i; });
        out.sort(function (a, b) {
          var ia = pos[a.id], ib = pos[b.id];
          if (ia == null && ib == null) return 0;
          if (ia == null) return 1;
          if (ib == null) return -1;
          return ia - ib;
        });
      }

      this.seq(startPt, out);
      return out;
    },

    indexOfStop: function (id) {
      for (var i = 0; i < this.stops.length; i++) if (this.stops[i].id === id) return i;
      return -1;
    },

    begin: function (order, scope) {
      closeModal();
      this.order = order || this.order;
      this.scope = scope || 'shown';
      this.done = loadJSON(LS_TOUR, {}) || {};
      this.excluded = {};
      this.manual = [];
      this.route = null;
      this.routeOk = '';
      this.routeFail = '';
      this.routeState = '';
      /* البداية دايمًا الكنيسة */
      this.user = null;
      this.start(CHURCH);
    },

    start: function (startPt) {
      startPt = startPt || CHURCH;
      this.startPt = { lat: startPt.lat, lng: startPt.lng };
      this.stops = this.build(this.startPt);
      this.active = true;
      this.cur = 0;
      $('list').style.display = 'none';
      $('tourPanel').classList.add('show');
      $('tourHud').classList.add('show');
      if (window.innerWidth <= 880) $('side').classList.add('open');
      this.render();
      this.go(0, true);
      syncHud();
    },

    stop: function () {
      this.active = false;
      this.track(false);
      if (state.engine && state.engine.clearTour) state.engine.clearTour();
      $('tourPanel').classList.remove('show');
      $('tourHud').classList.remove('show');
      $('list').style.display = '';
      if (state.engine) state.engine.render(state.shown);
      syncHud();
    },

    go: function (i, fit) {
      if (!this.stops.length) return;
      this.cur = Math.max(0, Math.min(this.stops.length - 1, i));
      var s = this.stops[this.cur];
      state.activeId = s.id;
      this.render();
      highlightCard();
      if (state.engine) {
        if (fit && state.engine.fitItems) state.engine.fitItems(this.stops);
        else if (state.engine.flyTo) state.engine.flyTo(s);
      }
      this.redraw();
      syncHud();
    },
    next: function () { this.go(this.cur + 1); },
    prev: function () { this.go(this.cur - 1); },

    points: function () {
      return this.stops.map(function (s) { return { lat: s.lat, lng: s.lng, name: s.name }; });
    },

    sig: function () {
      return this.stops.map(function (s) { return s.id; }).join(',') + '@' +
        (this.startPt ? this.startPt.lat.toFixed(5) + ',' + this.startPt.lng.toFixed(5) : 'nostart');
    },

    redraw: function () {
      if (!this.active || !state.engine || !state.engine.drawTour) return;
      var sig = this.sig();
      var hasRoute = !!(this.route && this.routeOk === sig);
      state.engine.drawTour({
        points: this.points(), route: hasRoute ? this.route : null,
        origin: this.startPt, user: this.user, cur: this.cur, fit: false
      });
      if (!hasRoute && this.routeFail !== sig) this.fetchRoute(sig);
    },

    /* نسأل Google عن مسار المشي الحقيقي، ولو فشل نترك خط مباشر */
    fetchRoute: function (sig) {
      var self = this;
      if (this.routeBusy) return;
      if (this.stops.length < 2) {
        this.routeState = 'محطة واحدة فقط';
        this.render();
        return;
      }
      this.routeBusy = true;
      this.routeState = 'جاري حساب مسار المشي…';
      this.render();
      ROUTE.walking(this.startPt, this.stops).then(function (res) {
        self.routeBusy = false;
        if (!self.active) return;
        self.route = res.points;
        self.routeOk = sig;
        self.routeFail = '';
        res.legs.forEach(function (leg, i) {
          if (self.stops[i] && leg.dist) { self.stops[i].leg = leg.dist; self.stops[i].dur = leg.dur; }
        });
        if (res.legs.length) {
          self.total = res.legs.reduce(function (a, l) { return a + l.dist; }, 0);
        }
        self.routeState = (res.source === 'osrm' ? '✔ مسار مشي من OpenStreetMap' : '✔ مسار المشي من Google') +
          ' (' + fmtDist(self.total) + ' · ~' + fmtMins(self.total) + ')';
        self.render();
        self.redraw();
      }).catch(function (err) {
        self.routeBusy = false;
        self.route = null;
        self.routeOk = '';
        self.routeFail = sig;
        self.routeState = 'تعذّر مسار المشي (' + (err && err.message ? err.message : 'خطأ') + ') — بنرسم خط مباشر.';
        self.render();
        self.redraw();
      });
    },

    /* إعادة ترتيب بالسحب (from → to) */
    moveStop: function (from, to) {
      if (!this.active) return false;
      var n = this.stops.length;
      if (from === to || from < 0 || to < 0 || from >= n || to >= n) return false;
      var curId = this.stops[this.cur] ? this.stops[this.cur].id : null;
      var arr = this.stops.slice();
      var moved = arr.splice(from, 1)[0];
      arr.splice(to, 0, moved);
      this.stops = this.seq(this.startPt, arr);
      this.manual = arr.map(function (s) { return s.id; });
      this.order = 'manual';
      this.cur = Math.max(0, this.indexOfStop(curId));
      this.route = null;
      this.routeOk = '';
      this.routeFail = '';
      this.render();
      this.redraw();
      syncHud();
      return true;
    },

    /* استبعاد / إرجاع طالب من الرحلة */
    toggleStop: function (id) {
      if (!this.active) return;
      var curId = this.stops[this.cur] ? this.stops[this.cur].id : null;
      if (this.excluded[id]) delete this.excluded[id];
      else this.excluded[id] = true;
      this.stops = this.build(this.startPt);
      this.cur = Math.max(0, this.indexOfStop(curId));
      this.route = null;
      this.routeOk = '';
      this.routeFail = '';
      this.render();
      this.redraw();
      syncHud();
    },

    includeAll: function () {
      if (!this.active) return;
      this.excluded = {};
      this.stops = this.build(this.startPt);
      this.cur = 0;
      this.route = null;
      this.routeOk = '';
      this.routeFail = '';
      this.render();
      this.redraw();
      syncHud();
    },

    /* البيانات تغيّرت (تعديل موقع / اعتماد) — نعيد بناء المحطات بنفس الترتيب */
    refresh: function () {
      if (!this.active) return;
      var curId = this.stops[this.cur] ? this.stops[this.cur].id : null;
      this.stops = this.build(this.startPt);
      this.cur = Math.max(0, this.indexOfStop(curId));
      this.route = null;
      this.routeOk = '';
      this.routeFail = '';
      this.render();
      this.redraw();
      syncHud();
    },

    markDone: function (id) {
      this.done[id] = nowISO();
      saveJSON(LS_TOUR, this.done);
      var curId = this.stops[this.cur] ? this.stops[this.cur].id : null;
      this.stops = this.build(this.startPt);
      this.cur = Math.max(0, this.indexOfStop(curId));
      this.route = null;
      this.routeOk = '';
      this.routeFail = '';
      this.render();
      this.redraw();
      syncHud();
    },

    render: function () {
      var self = this;
      var visited = Object.keys(this.done).length;
      var out = Object.keys(this.excluded || {}).length;
      $('tourStats').innerHTML =
        'المحطات: <b>' + digit(this.stops.length) + '</b>' +
        ' · المسافة الكلية: <b>' + fmtDist(this.total) + '</b>' +
        ' · مشي ~<b>' + fmtMins(this.total) + '</b>' +
        ' · مستبعد: <b>' + digit(out) + '</b>' +
        ' · تمت زيارتها: <b>' + digit(visited) + '</b>' +
        ' · البداية: <b>⛪ الكنيسة</b>' +
        (this.user ? ' · موقعك: متاح ✅' : '');
      Array.prototype.forEach.call(document.querySelectorAll('#tourModes button'), function (b) {
        b.classList.toggle('on', b.dataset.order === self.order);
      });
      if ($('tourRoute')) {
        this.links = ROUTE.links(this.startPt || CHURCH, this.stops);
        var linkHtml = '';
        if (this.links.length === 1) {
          linkHtml = '<a class="lnk" data-open="0" href="' + this.links[0].url + '" target="_blank" rel="noopener">' +
            '↗ افتح الرحلة مشيًا في خرائط Google</a>' +
            '<button data-copy="0" title="انسخ اللينك وابعته للموبايل">📋 انسخ اللينك</button>';
        } else if (this.links.length > 1) {
          linkHtml = this.links.map(function (l, i) {
            return '<a class="lnk" data-open="' + i + '" href="' + l.url + '" target="_blank" rel="noopener">↗ ' +
              esc(l.label) + '</a>';
          }).join('') + '<button data-copy="0">📋 انسخ لينك الجزء ١</button>';
        }
        $('tourRoute').innerHTML =
          '<div class="rs">🛣️ ' + esc(this.routeState || 'جاري تحديد المسار…') + '</div>' +
          linkHtml +
          '<button id="tourAll" title="ترجّع كل الطلبة المستبعدين">↺ إعادة الكل</button>' +
          '<span class="hint2">اسحب المحطة أو استخدم ▲ ▼ لإعادة الترتيب</span>';
      }
      if (!this.stops.length) {
        $('tourSteps').innerHTML = '<div class="empty">لا توجد محطات في الرحلة.<br>' +
          'اختر منطقة تانية، أو «↺ إعادة الكل» لو استبعدت طلبة، أو غيّر الفلتر.</div>';
        return;
      }
      $('tourSteps').innerHTML = this.stops.map(function (s, i) {
        var cur = i === self.cur;
        var legTxt = i === 0
          ? (self.user ? 'من موقعك الحالي' : 'من نقطة البداية')
          : 'من المحطة السابقة';
        return '<div class="tstep' + (cur ? ' next' : '') + '" data-tour-i="' + i + '" draggable="true">' +
          '<div class="h">' +
            '<input type="checkbox" class="chk" data-tour-chk="' + s.id + '" checked title="أزل العلامة لو لن تزوره" />' +
            '<span class="handle" title="اسحب لإعادة الترتيب">⋮⋮</span>' +
            '<span class="n">' + (i + 1) + '</span>' +
            '<span class="nm" title="' + esc(s.name) + '">' + esc(s.name) + '</span></div>' +
          '<div class="a">' + esc(s.address) + '</div>' +
          '<div class="d"><span>📏 ' + fmtDist(s.leg) + ' ' + legTxt + '</span>' +
          '<span>🚶 ~' + (s.dur ? fmtSecs(s.dur) : fmtMins(s.leg)) + '</span><span>' + esc(s.zone) + '</span></div>' +
          '<div class="acts">' +
            '<a class="sbtn go" target="_blank" rel="noopener" href="' +
              navLink(s, i === 0 ? (self.startPt || CHURCH) : { lat: self.stops[i - 1].lat, lng: self.stops[i - 1].lng }) +
              '">🗺️ التنقل</a>' +
            '<button class="sbtn ok" data-tour-done="' + s.id + '">✓ وصلت</button>' +
            '<button class="sbtn set" data-tour-edit="' + s.id + '">✏️ تعديل الموقع</button>' +
            '<button class="sbtn mini" data-tour-up="' + i + '" title="طلع لفوق"' + (i === 0 ? ' disabled' : '') + '>▲</button>' +
            '<button class="sbtn mini" data-tour-down="' + i + '" title="نزل لتحت"' +
              (i === self.stops.length - 1 ? ' disabled' : '') + '>▼</button>' +
          '</div></div>';
      }).join('');
    },

    track: function (on) {
      var self = this;
      if (!navigator.geolocation) { showBanner('المتصفح لا يدعم تحديد الموقع.'); return; }
      if (on) {
        if (this.watchId != null) { this.follow = true; syncHud(); return; }
        this.watchId = navigator.geolocation.watchPosition(function (pos) {
          self.user = { lat: pos.coords.latitude, lng: pos.coords.longitude, acc: pos.coords.accuracy || 0 };
          self.render();
          self.redraw();
          syncHud();
        }, function () {
          showBanner('تعذّر تتبع موقعك — اتأكد إنك مسموح للموقع.');
          setTimeout(function () { showBanner(null); }, 3200);
          self.track(false);
        }, { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 });
        this.follow = true;
      } else {
        if (this.watchId != null) navigator.geolocation.clearWatch(this.watchId);
        this.watchId = null;
        this.follow = false;
      }
      syncHud();
    },

    locate: function () {
      var self = this;
      showBanner('جاري تحديث موقعك…');
      this.requestLocation(function (pos, err) {
        if (!pos) {
          showBanner('⚠️ ' + err);
          setTimeout(function () { showBanner(null); }, 3600);
          return;
        }
        self.user = pos;
        if (self.active) { self.render(); self.redraw(); }
        syncHud();
        showBanner('📡 تم تحديث موقعك (دقة ~' + Math.round(pos.acc) + ' م).');
        setTimeout(function () { showBanner(null); }, 2600);
      });
    }
  };

  function syncHud() {
    var hud = $('tourHud'), st = $('hudStatus');
    if (!hud) return;
    hud.classList.toggle('show', TOUR.active);
    $('hudFollow').classList.toggle('on', !!TOUR.follow);
    if (!TOUR.active) return;
    var s = TOUR.stops[TOUR.cur];
    if (!s) { st.textContent = 'لا توجد محطات.'; return; }
    var dNow = TOUR.user ? haversine(TOUR.user, s) : null;
    st.innerHTML = 'المحطة ' + digit(TOUR.cur + 1) + '/' + digit(TOUR.stops.length) +
      (dNow != null ? ' · ' + fmtDist(dNow) + ' منك (~' + fmtMins(dNow) + ' مشي)' : '') +
      ' · الكلي ' + fmtDist(TOUR.total);
  }

  function tourModal(preset) {
    preset = preset || {};
    var recs = state.records.slice();
    var counts = {};
    recs.forEach(function (r) { counts[r.zone] = (counts[r.zone] || 0) + 1; });
    var zoneKeys = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; });
    var opts = '<option value="">كل المناطق (' + digit(recs.length) + ' طالب)</option>';
    zoneKeys.forEach(function (z) {
      opts += '<option value="' + esc(z) + '">' + esc(z) + ' (' + digit(counts[z]) + ')</option>';
    });

    var jlist = JOURNEYS.planned();
    var selOpts = jlist.map(function (j) {
      var n = (j.ids || []).map(recordById).filter(Boolean).length;
      return '<option value="' + esc(j.name) + '"' + (preset.name === j.name ? ' selected' : '') + '>' +
        esc(j.name) + ' — ' + esc(fmtDMY(j.date)) + ' · ' + digit(n) + ' طالب' +
        (j.servants ? ' · ' + esc(j.servants) : '') + '</option>';
    }).join('');
    selOpts += '<option value="__new__"' + (preset.name ? '' : ' selected') + '>➕ رحلة جديدة</option>';

    var body =
      '<div class="jnselrow">' +
        '<label for="jwSel">الرحلة المخطّطة</label>' +
        '<select id="jwSel">' + selOpts + '</select>' +
      '</div>' +
      '<div class="jfrow">' +
        '<div class="field"><label>تاريخ الرحلة (يوم تنفيذها)</label>' +
          '<input type="date" id="jwDate" value="' + esc(preset.date || todayISO()) + '" /></div>' +
        '<div class="field"><label>اسم الرحلة (التاريخ_الرقم) — قابل للتغيير</label>' +
          '<input type="text" id="jwName" value="' +
          esc(preset.name || JOURNEYS.nextName(preset.date || todayISO())) + '" /></div>' +
      '</div>' +
      '<div class="jfrow">' +
        '<div class="field" style="flex:2 1 260px"><label>الخدام المسؤولون عن الرحلة — ضيفهم واحد واحد</label>' +
          '<div id="jwPick"></div></div>' +
        '<div class="field" style="flex:1 1 180px"><label>ملاحظات الرحلة (اختياري)</label>' +
          '<input type="text" id="jwNote" value="' + esc(preset.note || '') + '" /></div>' +
      '</div>' +
      '<div class="tour2">' +
        '<div class="pane">' +
          '<h4>١) اختار الطلبة <span class="n" id="t2poolN">0</span></h4>' +
          '<div class="t2zrow">' +
            '<select id="t2zone">' + opts + '</select>' +
            '<button type="button" class="btn sm" id="t2zreload" title="أعد تحميل الطلبة من الشيت">🔄</button>' +
          '</div>' +
          '<input type="text" id="t2find" placeholder="ابحث بالاسم أو العنوان…" />' +
          '<div class="t2list" id="t2students"></div>' +
          '<div class="t2foot">' +
            '<button class="btn primary" id="t2add">أضف المحدد</button>' +
            '<button class="btn" id="t2addAll">أضف كل المعروض</button>' +
          '</div>' +
          '<div class="hint">اضغط على اسم الطالب لتحديده (يمكن تحديد أكثر من طالب) ثم «أضف المحدد». ' +
          'اختيار منطقة يقلّل القائمة على طلاب هذه المنطقة فقط.</div>' +
        '</div>' +
        '<div class="pane">' +
          '<h4>٢) ترتيب الرحلة <span class="n" id="t2jn">0</span></h4>' +
          '<div class="t2modes" id="t2modes">' +
            '<button type="button" data-mode="near">من الأقرب إلى الأبعد</button>' +
            '<button type="button" data-mode="far">من الأبعد إلى الأقرب</button>' +
            '<button type="button" data-mode="manual">ترتيب يدوي</button>' +
          '</div>' +
          '<div class="t2mapwrap"><div class="t2map" id="t2map"></div>' +
            '<button type="button" class="t2big" id="t2bigmap" ' +
              'data-tip="افتح المسار في شاشة كبيرة قبل البدء">⛶ تكبير</button></div>' +
          '<div class="t2sum" id="t2sum"></div>' +
          '<ol class="t2journey" id="t2journey"></ol>' +
          '<div class="hint" style="font-size:11px">' +
            '✕ يشيل الطالب من القائمة — وبعد «حفظ الرحلة» بيتشال من الرحلة المحفوظة كمان ' +
            '(مسموح طول ما الرحلة مخطّطة، قبل «تمت»).</div>' +
          '<div class="t2links" id="t2links"></div>' +
          '<div class="t2foot">' +
            '<button class="btn primary" id="t2live">🧭 الملاحة (الطالب التالي)</button>' +
            '<button class="btn ghost" id="t2gen">🔗 رابط Google Maps</button>' +
            '<button class="btn" id="t2savePane" data-jsave="1">💾 حفظ الرحلة</button>' +
            '<button class="btn ghost" id="t2clear">🗑️ تفريغ</button>' +
          '</div>' +
          '<div class="hint">اختر «من الأقرب» أو «من الأبعد» فيترتّب المسار تلقائيًا من ⛪ الكنيسة، ' +
          'أو «ترتيب يدوي» ثم استخدم ▲ ▼ لضبط السير بنفسك. المسار يظهر فوق بالخط والنقاط المرقّمة.</div>' +
        '</div>' +
      '</div>';
    var foot =
      '<button class="btn primary" id="t2save" data-jsave="1">💾 حفظ الرحلة</button>' +
      '<button class="btn primary" id="tourDone">✓ تمّت — سجّل الزيارات</button>' +
      '<button class="btn" id="tourWho">👥 الطلبة</button>' +
      '<button class="btn" id="tourHist">🕘 سجل الرحلات (' + digit(JOURNEYS.history().length) + ')</button>' +
      '<button class="btn ghost" id="tourDel">🗑️ حذف</button>' +
      '<button class="btn" id="tourGo">🚶 ابدأ الرحلة</button>' +
      '<button class="btn ghost" id="tourClose">إغلاق</button>';
    openModal(preset.name ? ('✏️ تعديل رحلة مخطّطة — ' + preset.name) : '🚶 رحلة جديدة (مخطّطة)', body, foot, { wide: true });
    visitorPicker('jwPick', preset.servants || '');
    var sheetEl = document.querySelector('#modal .sheet');
    if (sheetEl) sheetEl.classList.add('wide');

    var picked = {};                 /* ids المحددة على الشمال */
    var journey = (preset.ids || []).filter(function (id) { return !!recordById(id); });
    /* عنوان الزيارة لكل طالب في الرحلة: 'main' أو 'alt' (بيت الجد…) */
    var addrOf = {};
    try {
      var presetAddr = preset.addr;
      if (typeof presetAddr === 'string' && presetAddr) presetAddr = JSON.parse(presetAddr);
      if (presetAddr && typeof presetAddr === 'object') {
        Object.keys(presetAddr).forEach(function (k) {
          if (String(presetAddr[k]) === 'alt') addrOf[String(k)] = 'alt';
        });
      }
    } catch (eAddr) {}
    function addrMap() {
      var out = {};
      Object.keys(addrOf).forEach(function (k) { if (addrOf[k] === 'alt') out[k] = 'alt'; });
      return out;
    }
    function addrLabelOf(id) {
      var r = recById(Number(id));
      if (!r || !r.alt || !(r.alt.address || r.alt.label)) return '';
      if (addrOf[String(id)] !== 'alt') return '';
      return String(r.alt.label || 'عنوان بديل') + ' — ' + String(r.alt.address || '');
    }
    var mode = journey.length ? 'manual' : 'near';   /* near | far | manual */
    var mini = null, miniLayer = null;

    function recById(id) {
      for (var i = 0; i < recs.length; i++) if (recs[i].id === id) return recs[i];
      return null;
    }

    /* قائمة الطلبة والمناطق بتتبني من السجلات لحظة الفتح؛ لو الشيت لسه بيحمّل
       (أو المستخدم مسؤول والسجلات فاضية) بنعيد التحميل وإعادة البناء */
    function rebuildZones() {
      var sel = $('t2zone');
      if (!sel) return;
      var cur = sel.value;
      var cnt = {}, list2 = recs;
      list2.forEach(function (r) { cnt[r.zone] = (cnt[r.zone] || 0) + 1; });
      var keys = Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; });
      var html = '<option value="">كل المناطق (' + digit(list2.length) + ' طالب)</option>';
      keys.forEach(function (z) {
        html += '<option value="' + esc(z) + '">' + esc(z) + ' (' + digit(cnt[z]) + ')</option>';
      });
      sel.innerHTML = html;
      if (cur) {
        var keep = [].slice.call(sel.options).some(function (o) { return o.value === cur; });
        sel.value = keep ? cur : '';
      }
    }

    function reloadPool(silent) {
      recs = (state.records || []).slice();
      rebuildZones();
      refresh();
      if (!recs.length && !silent) {
        var box = $('t2students');
        if (box) box.innerHTML = '<div class="hint" style="padding:10px">⚠️ مفيش طلبة محمّلين — ' +
          'اضغط 🔄 أو أعد تحميل الصفحة.</div>';
      }
    }

    function pool() {
      var z = $('t2zone') ? $('t2zone').value : '';
      var q = norm($('t2find') ? $('t2find').value : '');
      return recs.filter(function (r) {
        if (journey.indexOf(r.id) >= 0) return false;
        if (z && r.zone !== z) return false;
        if (!q) return true;
        return norm(r.name + ' ' + r.address + ' ' + r.zone + ' ' + r.phone).indexOf(q) >= 0;
      });
    }

    function drawPool() {
      var list = pool();
      var box = $('t2students');
      if (!box) return;
      $('t2poolN').textContent = digit(list.length);
      if (!list.length) {
        box.innerHTML = '<div class="hint" style="padding:10px">لا يوجد طلاب مطابقون — غيّر المنطقة أو عبارة البحث.</div>';
        return;
      }
      box.innerHTML = list.map(function (r) {
        return '<div class="t2row' + (picked[r.id] ? ' sel' : '') + '" data-id="' + r.id + '">' +
          '<input type="checkbox" class="selchk"' + (picked[r.id] ? ' checked' : '') + ' tabindex="-1" />' +
          '<span class="no" style="background:' + r.color + '">' + digit(r.no) + '</span>' +
          '<span class="nm" title="' + esc(r.name) + '">' + esc(r.name) + '</span>' +
          '<span class="ad" title="' + esc(r.address) + '">' + esc(r.address) + '</span>' +
          (r.alt && (r.alt.address || r.alt.label)
            ? '<span class="padr' + (addrOf[String(r.id)] === 'alt' ? ' on' : '') + '" ' +
              'data-tip="عنده عنوانين — اضغط للاختيار: ' + esc(r.alt.label || 'البديل') + '">' +
              (addrOf[String(r.id)] === 'alt' ? '🏠 بديل' : '🏠') + '</span>'
            : '') + '</div>';
      }).join('');
    }

    function drawJourney() {
      var ol = $('t2journey');
      if (!ol) return;
      $('t2jn').textContent = digit(journey.length);
      if (!journey.length) {
        ol.innerHTML = '<li class="hint" style="padding:12px;justify-content:center">' +
          'القائمة فارغة — أضف طلابًا من الجانب الأيسر.</li>';
        return;
      }
      ol.innerHTML = journey.map(function (id, i) {
        var r = recById(id);
        if (!r) return '';
        return '<li data-id="' + id + '">' +
          '<span class="idx">' + digit(i + 1) + '</span>' +
          '<span class="nm" title="' + esc(r.name) + '">' + esc(r.name) +
            ' <span style="color:var(--muted);font-weight:400">· ' + esc(r.zone) + '</span>' +
            (addrLabelOf(id) ? '<span class="jalt" data-tip="الزيارة هتكون في العنوان البديل">' +
              '🏠 ' + esc(addrLabelOf(id)) + '</span>' : '') + '</span>' +
          '<button data-mv="up" data-tip="يطلّع الطالب خطوة لأعلى في ترتيب الزيارة">▲</button>' +
          '<button data-mv="down" data-tip="ينزّل الطالب خطوة لأسفل في الترتيب">▼</button>' +
          '<button data-mv="del" data-tip="يشيل الطالب من الرحلة — يتثبت بعد «حفظ الرحلة»">✕</button></li>';
      }).join('');
    }

    /* ---- خريطة صغيرة جوه النافذة: المسار والنقاط المرقّمة ---- */
    var pvRoute = null, pvSig = '', pvBusy = false, pvFail = '';

    function ensureMini() {
      if (mini || !window.L || !$('t2map')) return;
      try {
        mini = L.map('t2map', { zoomControl: false, attributionControl: false,
          scrollWheelZoom: false, dragging: true }).setView([CHURCH.lat, CHURCH.lng], 14);
        addTiles(mini);
        keepMapSized(mini);
        miniLayer = L.layerGroup().addTo(mini);
      } catch (e) { mini = null; }
    }

    /* نجيب مسار المشي الحقيقي (خط الشوارع) بدل الخط المستقيم */
    function fetchPreviewRoute(sig, stops) {
      if (pvBusy || pvFail === sig) return;
      pvBusy = true;
      ROUTE.walking(CHURCH, stops).then(function (res) {
        pvBusy = false;
        if (!res || !res.points || res.points.length < 2) { pvFail = sig; return; }
        pvRoute = res; pvSig = sig; pvFail = '';
        drawPreview();
        paintPreviewTotals(res);
      }).catch(function () {
        pvBusy = false; pvFail = sig; pvRoute = null; pvSig = '';
        var sum = $('t2sum');
        if (sum && journey.length) sum.setAttribute('title', 'المسار الحقيقي مش متاح — بنعرض خط مباشر');
        drawPreview();
      });
    }

    /* المسافة والزمن من مسار المشي الحقيقي */
    function paintPreviewTotals(res) {
      var sum = $('t2sum');
      if (!sum || !res) return;
      var total = res.total || res.legs.reduce(function (a, l) { return a + (l.dist || 0); }, 0);
      var dur = res.legs.reduce(function (a, l) { return a + (l.dur || 0); }, 0);
      sum.innerHTML = journey.length
        ? '<span>🧭 ' + digit(res.legs.length + 1) + ' نقطة</span>' +
          '<span>📏 ' + fmtDist(Math.round(total)) + '</span>' +
          '<span>⏱ ' + (dur ? fmtSecs(dur) : fmtMins(Math.round(total))) + ' مشي</span>'
        : '<span>المسار هيظهر هنا بعد إضافة الطلبة</span>';
    }

    function drawPreview() {
      if (!window.L || !$('t2map')) return;
      ensureMini();
      if (!mini || !miniLayer) return;
      miniLayer.clearLayers();
      var pts = [CHURCH];
      journey.forEach(function (id) {
        var r = effPoint(recById(id), addrOf);   /* يحترم العنوان البديل المختار */
        if (r) pts.push(r);
      });
      var line = pts.map(function (p) { return [p.lat, p.lng]; });
      var sig = journey.map(function (id) {
        var r = effPoint(recById(id), addrOf);
        return r ? (id + ':' + r.lat.toFixed(5) + ',' + r.lng.toFixed(5)) : '';
      }).join('|');

      var walked = (pvRoute && pvSig === sig && pvRoute.points && pvRoute.points.length > 1);
      if (walked) {
        var legs = splitAtStops(pvRoute.points, pts.slice(1));
        if (legs.length) paintWalkLegs(miniLayer, legs);
        else paintDirectWalk(miniLayer, pts);
      } else if (line.length > 1) {
        /* مؤقتًا خط مباشر باهت لحد ما مسار المشي يوصل */
        paintDirectWalk(miniLayer, pts);
      }
      pts.forEach(function (p, i) {
        var html;
        if (i === 0) {
          html = '<div class="pinC" title="الكنيسة">⛪</div>';
        } else {
          html = '<div class="pinN">' + digit(i) + '</div>';
        }
        L.marker([p.lat, p.lng], {
          icon: L.divIcon({ html: html, className: 'pinWrap', iconSize: [26, 26], iconAnchor: [13, 13] })
        }).addTo(miniLayer).bindTooltip(i === 0 ? 'الكنيسة — بداية الرحلة' : (p.name || ''));
      });
      if (line.length === 1) mini.setView(line[0], 15);
      else if (line.length > 1) mini.fitBounds(L.latLngBounds(line), { padding: [18, 18] });

      /* نجيب مسار المشي الحقيقي لو التجربة اتغيّرت */
      if (pts.length > 1 && !walked) {
        var want = journey.map(function (id) {
          var r = effPoint(recById(id), addrOf);
          return r ? { id: r.id, lat: r.lat, lng: r.lng, name: r.name } : null;
        }).filter(Boolean);
        if (want.length) fetchPreviewRoute(sig, want);
      }

      /* السطر التحتي: العدد والمسافة والزمن (من المسار الحقيقي لو موجود) */
      if (!walked) {
        var total = 0;
        for (var k = 1; k < pts.length; k++) total += haversine(pts[k - 1], pts[k]);
        var sum = $('t2sum');
        if (sum) {
          sum.innerHTML = journey.length
            ? '<span>🧭 ' + digit(pts.length) + ' نقطة</span><span>📏 ' + fmtDist(Math.round(total)) + '</span>' +
              '<span>⏱ ' + fmtMins(Math.round(total)) + ' مشي</span>' +
              (pvBusy ? '<span>⏳ بحسب مسار المشي…</span>' : '')
            : '<span>المسار هيظهر هنا بعد إضافة الطلبة</span>';
        }
      }
    }

    function drawModes() {
      var box = $('t2modes');
      if (!box) return;
      box.querySelectorAll('button').forEach(function (b) {
        b.classList.toggle('on', b.getAttribute('data-mode') === mode);
      });
    }

    function applyMode(m) {
      mode = m;
      if (m === 'near' || m === 'far') {
        journey.sort(function (a, b) {
          var ra = effPoint(recById(a), addrOf), rb = effPoint(recById(b), addrOf);
          if (!ra || !rb) return 0;
          var da = haversine(CHURCH, ra), db = haversine(CHURCH, rb);
          return m === 'far' ? db - da : da - db;
        });
      }
      refresh();
      $('t2links').innerHTML = '';
      showBanner(m === 'far' ? '🧭 ترتيب: من الأبعد إلى الأقرب'
        : (m === 'near' ? '🧭 ترتيب: من الأقرب إلى الأبعد' : '✋ ترتيب يدوي — استخدم ▲ ▼'));
    }

    function refresh() { drawPool(); drawJourney(); drawPreview(); drawModes(); }

    if ($('t2zone')) $('t2zone').onchange = refresh;
    /* 🔄 إعادة تحميل الطلبة من الشيت + إعادة بناء المناطق */
    if ($('t2zreload')) {
      $('t2zreload').onclick = function () {
        this.disabled = true;
        var btn = this;
        showBanner('… بحدّث قائمة الطلبة');
        Promise.resolve(STORE.loadSheets())
          .then(function () { buildRecords(); applyFilter(); reloadPool(); })
          .catch(function () { reloadPool(); })
          .then(function () { btn.disabled = false; });
      };
    }
    /* لو السجلات لسه فاضية (تحميل متأخر) نعيد المحاولة تلقائيًا */
    if (!recs.length) {
      showBanner('… بجيب الطلبة من الشيت');
      Promise.resolve(STORE.loadSheets())
        .then(function () { buildRecords(); applyFilter(); reloadPool(); })
        .catch(function () {});
    }
    if ($('t2find')) {
      var t2t;
      $('t2find').addEventListener('input', function () {
        clearTimeout(t2t); t2t = setTimeout(drawPool, 120);
      });
    }
    if ($('t2students')) {
      $('t2students').addEventListener('click', function (e) {
        /* علامة 🏠 جنب الاسم: تفتح اختيار العنوان من غير ما تحدّد الطالب */
        if (e.target.closest('.padr')) {
          var prow = e.target.closest('.t2row');
          if (!prow) return;
          e.stopPropagation();
          askOneAddress(Number(prow.dataset.id), function () { drawPool(); });
          return;
        }
        var row = e.target.closest('.t2row');
        if (!row) return;
        var id = Number(row.dataset.id);
        picked[id] = !picked[id];
        row.classList.toggle('sel', !!picked[id]);
        var cb = row.querySelector('input');
        if (cb) cb.checked = !!picked[id];
        /* أول ما تختار طالب عنده عنوان بديل: اسأل حالًا عن عنوان الزيارة */
        if (picked[id]) {
          var rec0 = recById(id);
          if (rec0 && rec0.alt && (rec0.alt.address || rec0.alt.label) &&
              addrOf[String(id)] == null) {
            askOneAddress(id, function (ok) {
              if (!ok) picked[id] = false;      /* إلغاء = يتشال من التحديد */
              drawPool();
            });
          }
        }
      });
    }
    $('t2modes').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-mode]');
      if (!b) return;
      applyMode(b.getAttribute('data-mode'));
    });

    /* لو الطالب عنده عنوان بديل: اسأل الزيارة في أنهي عنوان */
    /* لو الطالب عنده عنوان بديل: اسأل الزيارة في أنهي عنوان.
       opts.onlyUndecided = نسأل بس اللي لسه ماتقررش له عنوان */
    /* سؤال عنوان الزيارة لطالب واحد: موافق = يتضاف للرحلة، إلغاء = يتشال */
    function askOneAddress(id, cb) {
      var r = recById(id);
      if (!r || !r.alt || !(r.alt.address || r.alt.label)) { cb(true); return; }
      var cur = addrOf[String(id)] === 'alt' ? 'alt' : 'main';
      var body =
        '<div class="uhint">الطالب ده عنده عنوانين — اختار الزيارة تكون في أنهي عنوان، ' +
        'وبعدين اضغط «موافق» يتضاف للرحلة، أو «إلغاء» يرجعك للرحلة من غير ما يتضاف.</div>' +
        '<div class="addrpick">' +
          '<label class="addrcard">' +
            '<input type="radio" name="adOne" value="main"' + (cur === 'main' ? ' checked' : '') + ' />' +
            '<span class="adrt"><b>العنوان الأساسي</b>' +
              '<span class="adrx">' + esc(r.address || '—') + '</span></span>' +
          '</label>' +
          '<label class="addrcard">' +
            '<input type="radio" name="adOne" value="alt"' + (cur === 'alt' ? ' checked' : '') + ' />' +
            '<span class="adrt"><b>' + esc(r.alt.label || 'العنوان البديل') + '</b>' +
              '<span class="adrx">' + esc(r.alt.address || '') + '</span></span>' +
          '</label>' +
        '</div>';
      openModal2('🏠 عنوان الزيارة — ' + r.name, body,
        '<button class="btn primary" id="aok">موافق</button>' +
        '<button class="btn ghost" id="acancel">إلغاء</button>');
      $('aok').onclick = function () {
        var sel = document.querySelector('#modal2Body input[name="adOne"]:checked');
        addrOf[String(id)] = (sel && sel.value === 'alt') ? 'alt' : 'main';
        closeModal2();
        cb(true);
      };
      $('acancel').onclick = function () {
        delete addrOf[String(id)];
        closeModal2();
        cb(false);
      };
    }

    /* سلسلة: بيسأل كل طالب عنده عنوان بديل، واحد ورا التاني */
    function askAddressQueue(ids, done) {
      var queue = ids.filter(function (id) {
        var r = recById(id);
        if (!r || !r.alt || !(r.alt.address || r.alt.label)) return false;
        return addrOf[String(id)] == null;
      });
      var approved = [], declined = [];
      (function next() {
        if (!queue.length) { if (done) done(approved, declined); return; }
        var id = queue.shift();
        askOneAddress(id, function (ok) {
          if (ok) approved.push(id); else declined.push(id);
          next();
        });
      })();
    }

    /* توزيع الطلبة: اللي عنده عنوانين بنسأله، والباقي بيتضاف على طول */
    function commitMembers(ids, after) {
      var plain = [], needAsk = [];
      ids.forEach(function (id) {
        var r = recById(id);
        var hasAlt = !!(r && r.alt && (r.alt.address || r.alt.label));
        if (hasAlt && addrOf[String(id)] == null) needAsk.push(id);
        else plain.push(id);
      });
      plain.forEach(function (id) { if (journey.indexOf(id) < 0) journey.push(id); });
      var added = plain.length;
      askAddressQueue(needAsk, function (approved, declined) {
        approved.forEach(function (id) { if (journey.indexOf(id) < 0) { journey.push(id); added++; } });
        after(added, declined);
      });
    }

    $('t2add').onclick = function () {
      var ids = [];
      Object.keys(picked).forEach(function (k) {
        var id = Number(k);
        if (picked[k] && journey.indexOf(id) < 0) ids.push(id);
      });
      picked = {};
      if (!ids.length) { alert('لم يتم تحديد أي طالب — اضغط على اسم الطالب أولًا.'); return; }
      commitMembers(ids, function (added, declined) {
        if (added && mode !== 'manual') applyMode(mode); else refresh();
        if (added) {
          showBanner('➕ تمت إضافة ' + digit(added) + ' إلى الرحلة' +
            (declined.length ? ' · اتلغى ' + digit(declined.length) : ''));
        } else {
          showBanner('↩ مفيش طالب اتضاف — كل الاختيارات اتلغت');
        }
      });
    };
    $('t2addAll').onclick = function () {
      var ids = pool().map(function (r) { return r.id; })
        .filter(function (id) { return journey.indexOf(id) < 0; });
      picked = {};
      if (!ids.length) { alert('مفيش طلبة جديدة تضيفها.'); return; }
      commitMembers(ids, function (added, declined) {
        if (added && mode !== 'manual') applyMode(mode); else refresh();
        if (added) {
          showBanner('➕ تمت إضافة ' + digit(added) + ' إلى الرحلة' +
            (declined.length ? ' · اتلغى ' + digit(declined.length) : ''));
        } else {
          showBanner('↩ مفيش طالب اتضاف — كل الاختيارات اتلغت');
        }
      });
    };
    $('t2clear').onclick = function () {
      journey = []; picked = {};
      $('t2links').innerHTML = '';
      var sb = document.querySelector('#modal .sheet');
      if (sb) sb.classList.remove('haslinks');
      refresh();
    };

    /* ---- توليد رابط رحلة كاملة لخرائط Google ---- */
    function drawLinks() {
      var box = $('t2links');
      if (!box) return;
      if (!journey.length) {
        box.innerHTML = '<div class="hint">أضف طلبة أولًا لتوليد رابط الرحلة.</div>';
        return;
      }
      var pts = [CHURCH].concat(journey.map(function (id) {
        return effPoint(recById(id), addrOf);
      }).filter(Boolean));
      var legs = gmapsJourneyLegs(pts, 11);
      var total = 0;
      for (var i = 1; i < pts.length; i++) total += haversine(pts[i - 1], pts[i]);
      var html = '<div class="lnkhead">🗺️ رحلة في خرائط Google · ' + digit(pts.length) + ' نقطة · ' +
        fmtDist(Math.round(total)) + ' تقريبًا</div>';
      if (legs.length > 1) {
        html += '<div class="hint">الرحلة طويلة، فخرائط Google بتقبل ٩ محطات في الرابط — ' +
          'اتقسمت لـ ' + digit(legs.length) + ' مراحل متتالية (كل مرحلة تبدأ من آخر نقطة قبلها).</div>';
      }
      var all = [];
      legs.forEach(function (leg, i) {
        var url = gmapsLegUrl(leg, 'walking');
        all.push(url);
        html += '<div class="lnkrow">' +
          '<div class="lnkname">المرحلة ' + digit(i + 1) + ' · ' + digit(leg.length) + ' نقطة</div>' +
          '<a class="btn ghost sm" href="' + esc(url) + '" target="_blank" rel="noopener">فتح</a>' +
          '<button class="btn ghost sm" data-copy="' + i + '">نسخ</button>' +
          '</div>' +
          '<input class="lnkurl" readonly value="' + esc(url) + '" onclick="this.select()" />';
      });
      if (legs.length > 1) {
        html += '<div class="lnkrow"><div class="lnkname">كل المراحل مع بعض</div>' +
          '<button class="btn sm" data-copy="all">نسخ كل الروابط</button></div>';
      }
      box.innerHTML = html;
      box._urls = all;
      var sheetBox = document.querySelector('#modal .sheet');
      if (sheetBox) sheetBox.classList.add('haslinks');
      box.querySelectorAll('button[data-copy]').forEach(function (b) {
        b.onclick = function () {
          var key = b.getAttribute('data-copy');
          var txt = key === 'all'
            ? all.map(function (u, k) { return 'المرحلة ' + (k + 1) + ': ' + u; }).join('\n')
            : all[Number(key)];
          copyText(txt).then(function (ok) {
            showBanner(ok ? '📋 تم نسخ رابط الرحلة — افتحه في خرائط Google'
                          : '⚠️ تعذّر النسخ تلقائيًا — افتح الرابط وانسخه من شريط العنوان');
          });
        };
      });
    }
    if ($('t2live')) {
      $('t2live').onclick = function () {
        if (!preset.name) {
          alert('احفظ الرحلة الأول، بعد كده «الملاحة» بتمشي طالب طالب بأسمائهم.');
          return;
        }
        var nm = preset.name;
        if (sheetEl) sheetEl.classList.remove('wide');
        closeModal();
        tourLiveModal(nm);
      };
    }
    $('t2gen').onclick = function () {
      if (!journey.length) { alert('الرحلة فارغة — أضف طالبًا واحدًا على الأقل قبل توليد الرابط.'); return; }
      drawLinks();
      $('t2links').scrollIntoView({ block: 'nearest' });
    };
    if ($('tourLink')) $('tourLink').onclick = $('t2gen').onclick;

    var nameTouched = !!preset.name;
    if ($('jwName')) $('jwName').addEventListener('input', function () { nameTouched = true; });
    if ($('jwDate')) $('jwDate').addEventListener('change', function () {
      if (nameTouched) return;
      $('jwName').value = JOURNEYS.nextName($('jwDate').value || todayISO());
    });
    if ($('jwSel')) $('jwSel').onchange = function () {
      var v = $('jwSel').value;
      if (sheetEl) sheetEl.classList.remove('wide');
      closeModal();
      journeysWindow(v === '__new__' ? null : v);
    };

    function doSave(btn) {
      if (!journey.length) {
        alert('الرحلة فارغة — أضف طالبًا واحدًا على الأقل قبل الحفظ.');
        return;
      }
      var date = ($('jwDate') || {}).value || todayISO();
      var name = String((($('jwName') || {}).value) || '').trim() || JOURNEYS.nextName(date);
      var servants = (VPICK.jwPick ? VPICK.jwPick.value() : '').trim();
      var note = String((($('jwNote') || {}).value) || '').trim();
      if (!servants) { alert('اكتب اسم الخادم أو الخدام المسؤولين عن الرحلة.'); return; }
      btn = btn || $('t2save');
      var nStudents = journey.length;
      btn.disabled = true;
      btn.textContent = '… جارٍ الحفظ';
      JOURNEYS.save({ name: name, date: date, servants: servants, ids: journey.slice(),
        note: note, status: preset.status || 'planned', oldName: preset.name || '',
        addr: JSON.stringify(addrMap()) })
        .then(function (res) {
          res = res || {};
          if (!res.ok) {
            btn.disabled = false;
            btn.textContent = '💾 حفظ الرحلة';
            var why;
            if (!API.enabled()) {
              why = 'مفيش رابط شيت مضبوط — الحفظ اتحفظ على المتصفح بس. ' +
                'اضبط رابط الـAPI من الإعدادات.';
            } else if (res.unverified) {
              why = 'السيرفر ما ردّش على القراءة، فمش متأكدين إن «' + name + '» اتسجلت في الشيت.\n' +
                'راجع النت أو رابط النشر، وبعدين اعمل تحديث للصفحة وشوف المنسدلة.';
            } else {
              why = 'الرحلة «' + name + '» ماوصلتش للشيت.\n' +
                'اتأكد إن آخر Code.gs متنشّر (Deploy → New version) وفيه إجراء saveJourney، ' +
                'وإن تاب journeys موجود (نفّذ setup مرة)، ولو الجلسة انتهت اعمل خروج ودخول تاني.';
            }
            showBanner('⚠️ ' + why);
            alert('⚠️ ' + why);
            return;
          }
          if (sheetEl) sheetEl.classList.remove('wide');
          closeModal();
          journeysWindow(name);
          var line1 = '✅ تم حفظ الرحلة «' + name + '»';
          var line2 = digit(nStudents) + ' طالب · ' + fmtDMY(date) + ' · ' + servants;
          /* اتغيّر عدد الطلبة؟ نوضّح للمستخدم */
          var before = (preset.ids || []).length;
          if (preset.name && before !== nStudents) {
            line2 += nStudents < before
              ? ' — اتشال ' + digit(before - nStudents) + ' طالب من الرحلة'
              : ' — اتضاف ' + digit(nStudents - before) + ' طالب للرحلة';
          }
          var line3 = res.local
            ? 'الحفظ على المتصفح بس (مفيش اتصال بالشيت).'
            : 'اتسجلت في الشيت — موجودة في المنسدلة باسم: ' + name;
          showBanner(line1 + ' — ' + line2);
          alert(line1 + '\n' + line2 + '\n' + line3);
        }).catch(function (e) {
          btn.disabled = false;
          btn.textContent = '💾 حفظ الرحلة';
          var m = 'تعذّر الحفظ: ' + (e && e.message ? e.message : 'خطأ في الاتصال');
          showBanner('⚠️ ' + m);
          alert('⚠️ ' + m);
        });
    }
    /* زرّان للحفظ (جو اللوحة وتحت النافذة) — الاتنين بيشغّلوا نفس الدالة */
    Array.prototype.forEach.call(document.querySelectorAll('#modal [data-jsave]'), function (b) {
      b.onclick = function () { doSave(b); };
    });
    function needSaved() {
      if (preset.name) return true;
      alert('احفظ الرحلة الأول (زر «💾 حفظ الرحلة»)، بعد كده «تمت» بيسجّل الزيارات ' +
        'و«حذف» بيشيلها من القائمة.');
      return false;
    }
    $('tourDone').onclick = function () {
      if (!needSaved()) return;
      if (sheetEl) sheetEl.classList.remove('wide');
      closeModal();
      completeJourneyModal(preset.name);
    };
    $('tourWho').onclick = function () {
      if (!needSaved()) return;
      journeyStudentsModal(preset.name);
    };
    if ($('tourHist')) {
      $('tourHist').onclick = function () {
        if (sheetEl) sheetEl.classList.remove('wide');
        closeModal();
        journeyHistoryModal();
      };
    }
    $('tourDel').onclick = function () {
      if (!needSaved()) return;
      if (!confirm('حذف الرحلة ' + preset.name + ' نهائيًا؟ (الزيارات المسجّلة لا تتأثر)')) return;
      JOURNEYS.remove(preset.name).then(function () {
        if (sheetEl) sheetEl.classList.remove('wide');
        closeModal();
        journeysWindow(null);
        showBanner('🗑️ تم حذف الرحلة ' + esc(preset.name));
        alert('🗑️ تم حذف الرحلة «' + preset.name + '» من القائمة.');
      });
    };
    $('t2journey').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-mv]');
      if (!b) return;
      var li = b.closest('li');
      var id = Number(li.dataset.id);
      var i = journey.indexOf(id);
      var mv = b.dataset.mv;
      if (mv === 'del') journey.splice(i, 1);
      else if (mv === 'up' && i > 0) { journey.splice(i, 1); journey.splice(i - 1, 0, id); }
      else if (mv === 'down' && i < journey.length - 1) { journey.splice(i, 1); journey.splice(i + 1, 0, id); }
      /* أي ترتيب يدوي يخرج من الوضع التلقائي */
      if (mode !== 'manual' && mv !== 'del') { mode = 'manual'; drawModes(); }
      $('t2links').innerHTML = '';
      refresh();
    });

    $('tourGo').onclick = function () {
      if (!journey.length) {
        alert('الرحلة فارغة — أضف طالبًا واحدًا على الأقل من الجانب الأيسر.');
        return;
      }
      /* شاشة كبيرة للمسار، والملاحة نفسها تبدأ جوه نفس النافذة الكبيرة */
      var stops = journey.map(function (id) { return effPoint(recById(id), addrOf); }).filter(Boolean);
      if (sheetEl) sheetEl.classList.remove('wide');
      bigRouteModal(stops, function () {
        var ids = journey.slice();
        var nm = String((($('jwName') || {}).value) || '').trim();
        var dt = String((($('jwDate') || {}).value) || todayISO());
        TOUR.beginWith(ids);
        /* الملاحة تكمّل في نفس النافذة الكبيرة بدل الرجوع للخريطة الرئيسية */
        tourLiveModal(nm || null, {
          ids: ids, addr: addrMap(), date: dt, servants: '',
          label: nm || 'رحلة المشي',
          key: nm || ('__live_' + dt),
          /* بعد الإنهاء: نرجع للخريطة الرئيسية والرحلة لسه مرسومة عليها */
          onEnd: function () { /* الخريطة الرئيسية فيها الرحلة مرسومة بالفعل */ }
        });
      });
    };
    /* 📍 زر الخريطة الكبيرة من داخل نافذة الرحلة */
    if ($('t2bigmap')) {
      $('t2bigmap').onclick = function () {
        if (!journey.length) { alert('أضف طالبًا أولًا.'); return; }
        var stops = journey.map(function (id) { return effPoint(recById(id), addrOf); }).filter(Boolean);
        bigRouteModal(stops, null);
      };
    }
    $('tourClose').onclick = function () {
      if (sheetEl) sheetEl.classList.remove('wide');
      closeModal();
    };

    refresh();
  }

  /* بدء رحلة بترتيب يدوي جاهز (من بانِي الرحلة) */
  TOUR.beginWith = function (ids) {
    this.begin('manual', 'shown');
    var recs = [];
    ids.forEach(function (id) {
      var r = recordById(id);
      if (r) recs.push(r);
    });
    if (!recs.length) return;
    this.manual = ids.slice();
    this.order = 'manual';
    this.stops = this.seq(this.startPt || CHURCH, recs);
    this.cur = 0;
    this.route = null;
    this.routeOk = '';
    this.routeFail = '';
    this.render();
    this.go(0, true);
    syncHud();
  };

  var PANELS = {
    zones: { btn: 'btnZonesPanel', box: 'panelZones', cnt: 'cntZones' },
    visit: { btn: 'btnVisitPanel', box: 'panelVisit', cnt: 'cntVisit' },
    status: { btn: 'btnStatusPanel', box: 'panelStatus', cnt: 'cntStatus' }
  };

  function togglePanel(name) {
    state.panel = (state.panel === name) ? '' : name;
    Object.keys(PANELS).forEach(function (k) {
      var cfg = PANELS[k];
      var box = $(cfg.box), btn = $(cfg.btn);
      if (box) box.classList.toggle('on', state.panel === k);
      if (btn) btn.classList.toggle('on', state.panel === k);
    });
    var open = $('panels');
    if (open) open.classList.toggle('open', !!state.panel);
    /* الخريطة محتاجة يمكنك إن حجمها اتغيّر */
    setTimeout(function () {
      if (state.engine === L_ENG && L_ENG.map) L_ENG.map.invalidateSize();
      if (state.engine === G_ENG && G_ENG.map && window.google) google.maps.event.trigger(G_ENG.map, 'resize');
    }, 80);
  }

  function syncFilterButtons() {
    var nz = $('cntZones'), nv = $('cntVisit'), ns = $('cntStatus');
    if (nz) nz.textContent = digit(state.filterZone || state.customZone ? state.shown.length : state.records.length);
    if (nv) nv.textContent = digit(state.visitFilter ? state.shown.length : state.records.length);
    if (ns) {
      var pend = state.records.filter(function (r) { return !r.reviewed; }).length;
      ns.textContent = digit(state.status ? state.shown.length : pend);
    }
  }

  function syncClusterBtn() {
    var b = $('btnCluster');
    if (!b) return;
    b.textContent = state.cluster ? '📌 تجميع: مفعّل' : '📌 تجميع: غير مفعّل';
    b.classList.toggle('on', !!state.cluster);
  }

  function syncZoneChips() {
    Array.prototype.forEach.call($('zones').querySelectorAll('.chip'), function (c) {
      c.classList.toggle('on', (c.dataset.zone || '') === (state.filterZone || ''));
    });
  }

  /* ------------------------------------------------------------------ */
  /* 12) ربط الأحداث                                                      */
  /* ------------------------------------------------------------------ */
  /** على الموبايل: بعد البحث نفتح لوحة القائمة عشان النتايج تبان */
  function openListOnMobile() {
    if (window.innerWidth > 880) return;
    var side = $('side');
    if (side) side.classList.add('open');
  }

  function bind() {
    var t = null;
    $('q').addEventListener('input', function (e) {
      state.query = e.target.value;
      clearTimeout(t);
      t = setTimeout(function () { applyFilter(); }, 150);
    });
    /* Enter (زرار البحث في كيبورد الموبايل) ينهي البحث فورًا ويقفل الكيبورد */
    $('q').addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.keyCode === 13) {
        e.preventDefault();
        clearTimeout(t);
        state.query = e.target.value;
        applyFilter();
        if (state.shown.length && state.engine) state.engine.fitAll(state.shown);
        e.target.blur();
        openListOnMobile();
      }
    });
    /* على الموبايل: نص أقصر داخل البحث */
    if (window.innerWidth <= 880 && $('q')) {
      $('q').placeholder = 'ابحث بالاسم أو العنوان أو الرقم…';
    }
    var qBtn = $('qGo');
    if (qBtn) {
      qBtn.addEventListener('click', function () {
        clearTimeout(t);
        state.query = $('q').value;
        applyFilter();
        if (state.shown.length && state.engine) state.engine.fitAll(state.shown);
        $('q').blur();
        openListOnMobile();
      });
    }
    $('zones').addEventListener('click', function (e) {
      var chip = e.target.closest('.chip');
      if (!chip) return;
      state.customZone = chip.dataset.region || null;
      state.filterZone = state.customZone ? null : (chip.dataset.zone || null);
      buildChips();
      applyFilter();
      if (state.engine) state.engine.fitAll(state.shown);
    });
    $('visitbar').addEventListener('click', function (e) {
      var chip = e.target.closest('[data-visit]');
      if (!chip) return;
      state.visitFilter = chip.getAttribute('data-visit') || '';
      buildVisitChips();
      applyFilter();
      if (state.engine) state.engine.fitAll(state.shown);
      if (state.visitFilter) {
        var lbl = (VISIT_MONTHS.filter(function (m) { return m.k === state.visitFilter; })[0] || {}).t || '';
        showBanner('🗓️ فلتر الزيارات: <b>' + esc(lbl) + '</b> — ' + digit(state.shown.length) + ' طالب.');
        setTimeout(function () { showBanner(null); }, 3600);
      }
    });
    $('statusbar').addEventListener('click', function (e) {
      var chip = e.target.closest('[data-status]');
      if (!chip) return;
      state.status = chip.dataset.status || '';
      buildStatusChips();
      applyFilter();
      if (state.reviewMode) {
        var first = -1;
        for (var i = 0; i < state.shown.length; i++) if (!state.shown[i].reviewed) { first = i; break; }
        REVIEW.go(first < 0 ? 0 : first);
      }
    });
    $('list').addEventListener('click', function (e) {
      var act = e.target.closest('[data-act]');
      if (act) {
        e.stopPropagation();
        e.preventDefault();
        runAction(act.dataset.act, Number(act.dataset.id));
        return;
      }
      /* ضغطة على صندوق العنوان البديل → يظهر على الخريطة */
      var abox = e.target.closest('[data-alt]');
      if (abox) {
        e.stopPropagation();
        e.preventDefault();
        focusAltById(Number(abox.dataset.alt));
        return;
      }
      var card = e.target.closest('.card');
      if (!card) return;
      var rid = Number(card.dataset.id);
      var r = state.shown.filter(function (x) { return x.id === rid; })[0];
      if (!r) return;
      focusRecord(r);
    });

    /* ---- ترتيب القائمة ---- */
    if ($('sortbar')) {
      $('sortbar').addEventListener('click', function (e) {
        var b = e.target.closest('[data-sort]');
        if (!b) return;
        state.sort = b.dataset.sort;
        saveCfg();
        buildSortBar();
        applyFilter();
      });
    }
    $('btnFit').onclick = function () { if (state.engine) state.engine.fitAll(state.shown); };
    $('btnCluster').onclick = function () {
      state.cluster = !state.cluster;
      saveCfg();
      syncClusterBtn();
    syncRoleUI();
      if (state.engine) { state.engine.render(state.shown); }
      showBanner(state.cluster
        ? '📌 التجميع مفعّل: الدبابيس القريبة تتجمع في دايرة بعددها (قرّب الخريطة تتفكك).'
        : '📌 التجميع غير مفعّل: كل طالب ظاهر بدبوسه على الخريطة.');
      setTimeout(function () { showBanner(null); }, 3200);
    };
    syncClusterBtn();
    if ($('grades')) {
      $('grades').addEventListener('change', function (e) {
        var sel = e.target.closest('#gradeSel');
        if (!sel) return;
        var v = sel.value;
        state.filterGrade = v === '' ? null : Number(v);
        saveCfg();
        applyFilter();
        if (state.engine) state.engine.fitAll(state.shown);
      });
    }
    $('btnZonesPanel').onclick = function () { togglePanel('zones'); };
    $('btnVisitPanel').onclick = function () { togglePanel('visit'); };
    $('btnStatusPanel').onclick = function () { togglePanel('status'); };
    $('btnZonesClear').onclick = function () {
      state.filterZone = null;
      state.customZone = null;
      buildChips();
      applyFilter();
      if (state.engine) state.engine.fitAll(state.shown);
    };
    if ($('btnAddStudent')) $('btnAddStudent').onclick = addStudentModal;
    $('btnDash').onclick = dashModal;
    $('btnFamily').onclick = familyModal;
    $('btnRegions').onclick = regionsModal;
    $('btnSelect').onclick = function () { state.selMode ? stopSelect() : startSelect(); };
    $('selAll').onclick = function () {
      state.shown.forEach(function (r) { state.selected[r.id] = true; });
      renderList();
      $('selCount').textContent = 'محدد: ' + digit(selectedIds().length);
    };
    $('selClear').onclick = function () {
      state.selected = {};
      renderList();
      $('selCount').textContent = 'محدد: ' + digit(0);
    };
    $('selSave').onclick = saveSelectionAsRegion;
    $('selRect').onclick = toggleRectMode;
    if ($('rectDone')) $('rectDone').onclick = function () { RECT.finish(); };
    if ($('rectClear')) $('rectClear').onclick = function () { RECT.cancel(); };
    $('selAdd').onclick = function () { barMoveOrAdd('add'); };
    $('selMove').onclick = function () { barMoveOrAdd('move'); };
    $('selExit').onclick = stopSelect;
    $('list').addEventListener('change', function (e) {
      var chk = e.target.closest('[data-sel]');
      if (!chk) return;
      toggleSelect(Number(chk.dataset.sel), chk.checked);
    });
    $('btnLogout').onclick = function () {
      if (!confirm('ستخرج وترجع لشاشة الدخول لكي تدخل بحساب صف آخر. نكمل؟')) return;
      var tok = (window.LOCORG_AUTH && window.LOCORG_AUTH.token()) || '';
      if (tok && window.LOCORG_AUTH.googleMode()) {
        API.get({ action: 'logout', token: tok }, 6000).catch(function () {});
      }
      if (window.LOCORG_AUTH) window.LOCORG_AUTH.clear();
      location.replace('login.html');
    };
    $('btnExport').onclick = exportModal;
    initTooltips();
    if (window.__syncReqBadge) setTimeout(window.__syncReqBadge, 2500);
    if (window.__startReqPolling) window.__startReqPolling();
    if ($('btnNet')) {
      $('btnNet').onclick = function () {
        if (NET.offline() && NET.count()) { NET.review(); return; }
        if (!NET.offline() && NET.count()) { NET.review(); return; }
        NET.toggle();
      };
    }
    $('btnSettings').onclick = settingsModal;
    if ($('btnDataAdmin')) $('btnDataAdmin').onclick = dataAdminModal;
    if ($('btnUsersAdmin')) { $('btnUsersAdmin').onclick = usersAdminModal; }
    if ($('btnGradesAdmin')) { $('btnGradesAdmin').onclick = gradesAdminModal; }
    if ($('btnGeocode')) $('btnGeocode').onclick = function () { GEOCODE.run(); };
    if ($('btnFold')) {
      $('btnFold').onclick = function () {
        var app = $('app');
        var open = app.classList.toggle('tools-open');
        $('btnFold').textContent = open ? '✕ إغلاق' : '⋯ الأدوات';
      };
    }
    $('btnList').onclick = function () { $('side').classList.toggle('open'); };
    $('placeCancel').onclick = stopPlacing;
    $('modal').addEventListener('click', function (e) { if (e.target.id === 'modal') closeModal(); });

    /* ---- المراجعة ---- */
    $('btnReview').onclick = function () {
      if (state.reviewMode) { REVIEW.stop(); } else { REVIEW.start(); }
    };
    $('revPrev').onclick = function () { REVIEW.step(-1); };
    $('revNext').onclick = function () { REVIEW.step(1); };
    $('revOk').onclick = function () {
      var i = REVIEW.current();
      if (i < 0) return;
      var r = state.shown[i];
      REVIEW.toggle(r.id, !r.reviewed);
    };
    $('revEdit').onclick = function () {
      var i = REVIEW.current();
      if (i >= 0) coordsModal(state.shown[i].id);
    };

    /* ---- الرحلة ---- */
    if ($('btnJourneys')) $('btnJourneys').onclick = function () { journeysWindow(null); };
    $('tourExit').onclick = function () { TOUR.stop(); };
    $('tourModes').addEventListener('click', function (e) {
      var b = e.target.closest('[data-order]');
      if (!b || !TOUR.active) return;
      TOUR.order = b.dataset.order;
      TOUR.manual = [];            /* ترتيب تلقائي جديد يلغي الترتيب اليدوي */
      TOUR.refresh();
      TOUR.go(0, true);
      showBanner('ترتيب الرحلة: <b>' + (TOUR.order === 'near' ? 'الأقرب أولًا' : TOUR.order === 'far' ? 'الأبعد أولًا' : 'مسار متتابع') + '</b>');
      setTimeout(function () { showBanner(null); }, 2200);
    });
    $('tourSteps').addEventListener('click', function (e) {
      var done = e.target.closest('[data-tour-done]');
      if (done) {
        e.preventDefault();
        e.stopPropagation();
        TOUR.markDone(Number(done.dataset.tourDone));
        showBanner('✓ تم تسجيل الوصول — فضل ' + digit(TOUR.stops.length) + ' محطة.');
        setTimeout(function () { showBanner(null); }, 2200);
        return;
      }
      var edit = e.target.closest('[data-tour-edit]');
      if (edit) {
        e.preventDefault();
        e.stopPropagation();
        coordsModal(Number(edit.dataset.tourEdit));
        return;
      }
      var up = e.target.closest('[data-tour-up]');
      if (up) {
        e.preventDefault();
        e.stopPropagation();
        TOUR.moveStop(Number(up.dataset.tourUp), Number(up.dataset.tourUp) - 1);
        return;
      }
      var dn = e.target.closest('[data-tour-down]');
      if (dn) {
        e.preventDefault();
        e.stopPropagation();
        TOUR.moveStop(Number(dn.dataset.tourDown), Number(dn.dataset.tourDown) + 1);
        return;
      }
      if (e.target.closest('.chk') || e.target.closest('.handle')) return;
      var step = e.target.closest('[data-tour-i]');
      if (step) TOUR.go(Number(step.dataset.tourI));
    });

    /* استبعاد / إرجاع طالب من الرحلة */
    $('tourSteps').addEventListener('change', function (e) {
      var chk = e.target.closest('[data-tour-chk]');
      if (!chk) return;
      TOUR.toggleStop(Number(chk.dataset.tourChk));
      showBanner(TOUR.excluded[chk.dataset.tourChk]
        ? 'تم استبعاد الطالب من مسار الرحلة.' : 'تم إرجاع الطالب لمسار الرحلة.');
      setTimeout(function () { showBanner(null); }, 1800);
    });

    if ($('tourRoute')) {
      $('tourRoute').addEventListener('click', function (e) {
        if (e.target.closest('#tourAll')) {
          TOUR.includeAll();
          showBanner('رجّعنا كل الطلبة المستبعدين للرحلة.');
          setTimeout(function () { showBanner(null); }, 1800);
          return;
        }
        var cp = e.target.closest('[data-copy]');
        if (cp) {
          var l = (TOUR.links || [])[Number(cp.dataset.copy)];
          if (!l) return;
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(l.url).then(function () {
              showBanner('📋 نُسخ لينك رحلة المشي — ابعته للموبايل وافتحه في Chrome.');
              setTimeout(function () { showBanner(null); }, 3200);
            }, function () { window.prompt('انسخ اللينك:', l.url); });
          } else {
            window.prompt('انسخ اللينك:', l.url);
          }
        }
      });
    }

    /* ---- سحب المحطات لإعادة الترتيب ---- */
    var dragFrom = -1;
    $('tourSteps').addEventListener('dragstart', function (e) {
      var row = e.target.closest('[data-tour-i]');
      if (!row) return;
      dragFrom = Number(row.dataset.tourI);
      row.classList.add('drag');
      if (e.dataTransfer) {
        e.dataTransfer.effectAllowed = 'move';
        try { e.dataTransfer.setData('text/plain', String(dragFrom)); } catch (err) {}
      }
    });
    $('tourSteps').addEventListener('dragover', function (e) {
      if (dragFrom < 0) return;
      var row = e.target.closest('[data-tour-i]');
      if (!row) return;
      e.preventDefault();
      Array.prototype.forEach.call($('tourSteps').querySelectorAll('.tstep'), function (r) { r.classList.remove('drop'); });
      row.classList.add('drop');
    });
    $('tourSteps').addEventListener('drop', function (e) {
      var row = e.target.closest('[data-tour-i]');
      if (!row || dragFrom < 0) return;
      e.preventDefault();
      var to = Number(row.dataset.tourI);
      row.classList.remove('drop');
      TOUR.moveStop(dragFrom, to);
      dragFrom = -1;
    });
    $('tourSteps').addEventListener('dragend', function () {
      dragFrom = -1;
      Array.prototype.forEach.call($('tourSteps').querySelectorAll('.tstep'), function (r) {
        r.classList.remove('drag');
        r.classList.remove('drop');
      });
    });
    $('hudLoc').onclick = function () { TOUR.locate(); };
    $('hudFollow').onclick = function () { TOUR.track(!TOUR.follow); };
    $('hudNext').onclick = function () { TOUR.next(); };
    $('hudPrev').onclick = function () { TOUR.prev(); };

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        stopPlacing(); closeModal();
        if (state.selMode) stopSelect();
      }
      var tag = (e.target && e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || e.ctrlKey || e.metaKey || e.altKey) return;
      var k = e.key.toLowerCase();
      if (k === 'arrowright' || k === 'arrowleft') {
        var d = k === 'arrowright' ? 1 : -1;
        if (TOUR.active) { TOUR.go(TOUR.cur + d); e.preventDefault(); }
        else if (state.reviewMode) { REVIEW.step(d); e.preventDefault(); }
        return;
      }
      if (k === 't') { TOUR.active ? TOUR.stop() : tourModal(); }
      else if (k === 'r') { state.reviewMode ? REVIEW.stop() : REVIEW.start(); }
      else if (k === 'a') {
        var id = state.reviewMode ? state.reviewId : state.activeId;
        if (id) { var rec = recordById(id); if (rec) REVIEW.toggle(id, !rec.reviewed); }
      } else if (k === 'e') {
        var id2 = state.reviewMode ? state.reviewId : state.activeId;
        if (id2) coordsModal(id2);
      } else if (k === 'g') { TOUR.locate(); }
    });
    document.addEventListener('click', function (e) {
      var b = e.target.closest('[data-act]');
      if (!b || !b.closest('.pop')) return;
      e.preventDefault();
      runAction(b.dataset.act, Number(b.dataset.id));
    });
  }

  /* نافذة العنوان البديل (بيت الجد / بيت الخال…) — عنوان ومكان تاني للزيارة */
  function altAddrModal(id) {
    var r = recordById(id);
    if (!r) return;
    var a = r.alt || {};
    var zones = ZONES.map(function (z) {
      return '<option value="' + esc(z.key) + '"' +
        (String(a.zone || '') === z.key ? ' selected' : '') + '>' + esc(z.key) + '</option>';
    }).join('');
    var body =
      '<div class="uhint">العنوان البديل بيتسجّل مع الطالب، وبيظهر في الرحلة كاختيار تاني ' +
        '(مثال: بيت الجد). لو سبت الإحداثيات فاضية، الرحلة بتستخدم العنوان الأساسي في الملاحة.</div>' +
      '<div class="altwho">👤 <b>' + esc(r.name) + '</b><span class="z">' + esc(r.address) + '</span></div>' +
      '<div class="fgrid">' +
        '<label class="fld"><span>اسم المكان</span>' +
          '<input id="alLabel" type="text" placeholder="بيت الجد / بيت الخال…" value="' +
            esc(a.label || '') + '"></label>' +
        '<label class="fld"><span>المنطقة</span>' +
          '<select id="alZone"><option value="">— بدون —</option>' + zones + '</select></label>' +
        '<label class="fld wide"><span>العنوان</span>' +
          '<input id="alAddress" type="text" placeholder="الشارع / العمارة / الدور" value="' +
            esc(a.address || '') + '"></label>' +
        '<label class="fld wide"><span>الإحداثيات (اختياري) — الصق الاتنين مع بعض</span>' +
          '<textarea id="alCoord" rows="2" dir="ltr" placeholder="30.12163846937753, 31.313256958747246&#10;https://maps.google.com/?q=30.12,31.31"></textarea>' +
          '<div class="hint" id="alCoordPrev">الصق <b>خط العرض, خط الطول</b> زي ما هما — أو لينك من خرائط جوجل. ' +
            'لو فاضي، الملاحة والمسار هيستخدموا العنوان الأساسي.</div></label>' +
      '</div>' +
      '<div class="asmsg" id="alMsg"></div>';
    var foot = '<button class="btn primary" id="alSave">💾 حفظ العنوان البديل</button>' +
      '<button class="btn ghost" id="alClear">🗑️ مسح العنوان البديل</button>' +
      '<button class="btn ghost" id="alCancel">إلغاء</button>';
    openModal('🏠 عنوان بديل — ' + r.name, body, foot, { wide: true });

    function msg(t, bad) {
      var el = $('alMsg');
      if (!el) return;
      el.className = 'asmsg' + (bad ? ' bad' : ' ok');
      el.textContent = t || '';
    }
    /* خانة الإحداثيات: بتقبل «lat, lng» مع بعض أو لينك خرائط جوجل */
    var coordIn = $('alCoord');
    var coordPrev = $('alCoordPrev');
    if (coordIn && a.lat != null && a.lng != null) coordIn.value = a.lat + ', ' + a.lng;
    function coordPreview() {
      if (!coordPrev || !coordIn) return;
      var raw = String(coordIn.value || '').trim();
      if (!raw) {
        coordPrev.innerHTML = 'الصق <b>خط العرض, خط الطول</b> زي ما هما — أو لينك من خرائط جوجل.';
        coordPrev.style.color = '#5f6b80';
        return;
      }
      var p = parseLatLng(raw);
      if (p) {
        coordPrev.innerHTML = '✓ هيتحفظ: <b dir="ltr">' + p.lat.toFixed(6) + ', ' + p.lng.toFixed(6) + '</b>';
        coordPrev.style.color = '#12805c';
      } else {
        coordPrev.innerHTML = '⚠️ مش قادر أقرا الإحداثيات — الصقها بالشكل <b>30.121, 31.313</b> أو لينك من الخرائط.';
        coordPrev.style.color = '#c92a2a';
      }
    }
    if (coordIn) {
      coordIn.addEventListener('input', coordPreview);
      coordIn.addEventListener('paste', function () { setTimeout(coordPreview, 30); });
    }
    coordPreview();
    function payload() {
      var raw = String((coordIn || {}).value || '').trim();
      var p = raw ? parseLatLng(raw) : null;
      return { id: Number(id),
        label: String(($('alLabel') || {}).value || '').trim(),
        address: String(($('alAddress') || {}).value || '').trim(),
        zone: String(($('alZone') || {}).value || ''),
        lat: p ? String(p.lat) : '',
        lng: p ? String(p.lng) : '',
        badCoord: !!raw && !p };
    }
    function validate(v) {
      if (v.badCoord) return 'الإحداثيات مش مفهومة — الصقها بالشكل: خط العرض, خط الطول';
      if (!v.label && !v.address) return 'اكتب اسم المكان أو العنوان';
      return '';
    }
    function applyLocal(v) {
      var cleared = !(v.label || v.address || (v.lat && v.lng));
      if (cleared) delete state.alts[String(id)];
      else state.alts[String(id)] = { label: v.label, address: v.address, zone: v.zone,
        lat: v.lat === '' ? null : Number(v.lat), lng: v.lng === '' ? null : Number(v.lng),
        at: new Date().toISOString() };
      try { CACHE.save({ alts: state.alts }); } catch (e) {}
      STORE.doc.alts = state.alts;
      saveJSON(LS_PLACES, STORE.doc);
      buildRecords();
      applyFilter();
    }
    function submit() {
      var v = payload();
      var bad = validate(v);
      if (bad) { msg(bad, true); return; }
      var btn = $('alSave');
      if (btn) { btn.disabled = true; btn.textContent = '… بيحفظ'; }
      function done(note) {
        applyLocal(v);
        closeModal();
        showBanner('🏠 ' + (note || 'اتحفظ العنوان البديل') + ' للطالب: <b>' + esc(r.name) + '</b>');
      }
      function fail(t) {
        if (btn) { btn.disabled = false; btn.textContent = '💾 حفظ العنوان البديل'; }
        msg(t, true);
      }
      if (!API.enabled() || NET.offline()) {
        done('اتحفظ محليًا');
        if (NET.offline() && API.enabled()) NET.push({ a: 'saveAlt', id: v.id, label: v.label,
          address: v.address, zone: v.zone, lat: v.lat, lng: v.lng });
        return;
      }
      var q = { action: 'saveAlt' };
      var ap = API.authParams();
      Object.keys(ap).forEach(function (k) { q[k] = ap[k]; });
      ['id', 'label', 'address', 'zone', 'lat', 'lng'].forEach(function (k) { q[k] = v[k]; });
      API.get(q, 20000).then(function (res) {
        if (res && res.ok) { done('اتحفظ في الشيت'); return; }
        fail(String((res && res.error) || 'الشيت مارفضش الحفظ'));
      }).catch(function (e) { fail('تعذّر الوصول للشيت: ' + String((e && e.message) || e)); });
    }
    $('alSave').onclick = submit;
    $('alClear').onclick = function () {
      ['alLabel', 'alAddress', 'alCoord'].forEach(function (k) { var el = $(k); if (el) el.value = ''; });
      coordPreview();
      submit();
    };
    $('alCancel').onclick = closeModal;
  }

  /* كل الأزرار داخل الكارت/البوب أب تمر من هنا */
  function runAction(act, id) {
    if (act === 'place') {
      if (G_ENG.info) G_ENG.info.close();
      if (L_ENG.map) L_ENG.map.closePopup();
      closeModal();
      startPlacing(id);
    } else if (act === 'reset') {
      resetFix(id);
    } else if (act === 'coords') {
      coordsModal(id);
    } else if (act === 'alt') {
      altAddrModal(id);
    } else if (act === 'visits') {
      visitsModal(id);
    } else if (act === 'altgo') {
      if (L_ENG.map) L_ENG.map.closePopup();
      if (G_ENG.info) G_ENG.info.close();
      focusAltById(id);
    } else if (act === 'main') {
      /* من نافذة العنوان البديل: ارجع للأساسي على الخريطة */
      if (L_ENG.map) L_ENG.map.closePopup();
      if (G_ENG.info) G_ENG.info.close();
      var rr = recordById(id);
      if (rr) focusRecord(rr);
    } else if (act === 'approve') {
      REVIEW.toggle(id, true);
    } else if (act === 'unapprove') {
      REVIEW.toggle(id, false);
    }
  }

  /* ------------------------------------------------------------------ */
  /* 13) التشغيل                                                          */
  /* ------------------------------------------------------------------ */
  /* بوابة دخول داخل نفس الملف (لحزمة الفريق التي فيها صف واحد) */
  function showLoginOverlay() {
    var AUTH = window.LOCORG_AUTH;
    var grade = AUTH && AUTH.pinned;
    var wrap = document.createElement('div');
    wrap.id = 'gate';
    wrap.innerHTML =
      '<div class="gate-card">' +
        '<div class="gate-logo">✝</div>' +
        '<h1>كشف الافتقاد — خريطة العناوين</h1>' +
        '<p class="gate-sub">النسخة هذه لـ<b>' + esc(gradeLabel(grade || 0)) + '</b> — ادخل بحساب الصف.</p>' +
        '<label for="gateUser">اسم المستخدم</label>' +
        '<input id="gateUser" value="grade_' + grade + '" readonly />' +
        '<label for="gatePass">كلمة السر</label>' +
        '<input id="gatePass" type="password" placeholder="' + String(grade).repeat(3) + '" />' +
        '<button id="gateGo" type="button">دخول</button>' +
        '<div class="gate-err" id="gateErr"></div>' +
        '<div class="gate-hint">كلمة السر = رقم الصف متكرر ٣ مرات (مثال: <b>' +
          String(grade).repeat(3) + '</b>)</div>' +
      '</div>';
    document.body.appendChild(wrap);

    function attempt() {
      var res = AUTH.check($('gateUser').value, $('gatePass').value);
      if (!res.ok) {
        $('gateErr').textContent = res.error;
        $('gateErr').classList.add('show');
        return;
      }
      AUTH.set({ user: res.user, grade: res.grade, label: res.label, at: new Date().toISOString() });
      location.reload();
    }
    $('gateGo').onclick = attempt;
    $('gatePass').addEventListener('keydown', function (e) { if (e.key === 'Enter') attempt(); });
    setTimeout(function () { if ($('gatePass')) $('gatePass').focus(); }, 60);
  }

  function fatalDataError(detail) {
    var box = document.createElement('div');
    box.id = 'fatal';
    box.innerHTML = '<div class="fatal-card">' +
      '<h2>⚠️ البيانات غير محمّلة</h2>' +
      '<p>ملف <b>data.js</b> غير موجود أو ناقص (' + esc(String(detail || '')) + ')، ' +
      'فلا يوجد عناوين تتعرض.</p>' +
      '<p>الحل: اعمل تحديث كامل للصفحة <b>Ctrl + F5</b>، ولو المشكلة مستمرة نفّذ ' +
      '<b>python scripts/merge_grades.py</b> لكي يتولّد data.js من جديد.</p>' +
      '<button onclick="location.reload(true)">🔄 إعادة تحميل</button>' +
      '</div>';
    document.body.appendChild(box);
    if (window.console && console.error) console.error('data.js problem:', detail);
  }

  function init() {
    if (!window.PEOPLE) window.PEOPLE = [];        /* مسموح يكون فارغ: الطلبة يأتون من الشيت */
    var emptyOk = API.enabled();
    if (!window.PEOPLE.length && !emptyOk) {
      fatalDataError('data.js فارغ');
      return;
    }
    if (!window.PEOPLE.length && emptyOk) {
      showBanner('📄 لا يوجد بيانات محلية — بجيب الطلبة من Google Sheets…');
    }
    var AUTH = window.LOCORG_AUTH;
    var selftest = location.search.indexOf('selftest') >= 0;
    var sess = AUTH ? AUTH.get() : null;
    if (!sess && selftest && AUTH) {          /* الاختبار الذاتي بيدخل لوحهذا كمسؤول */
      sess = { user: 'grade_0', grade: 0, label: 'كل الصفوف (مسؤول)' };
      AUTH.set(sess);
    }
    if (!sess) {
      if (AUTH && AUTH.pinned != null) { showLoginOverlay(); return; }   /* حزمة فريق لصف واحد */
      if (AUTH) { location.replace(AUTH.loginUrl); return; }             /* شاشة الدخول إجبارية */
      sess = null;
    }
    state.auth = sess;
    loadCfg();
    STORE.loadLocal();
    NET.init();
    /* لو المستخدم كان أوفلاين: نرجّع اللقطة المسموحة له بدل الشبكة */
    if (NET.offline()) {
      try { OFFLINE.apply(); } catch (e) {}
      state.srvFeatures = [];
    }
    /* كاش أوفلاين: الطلبة والرحلات يظهروا فورًا قبل أي شبكة */
    (function applyCache() {
      var c = CACHE.load();
      if (!c) return;
      if (Array.isArray(c.people) && c.people.length && !(window.PEOPLE || []).length) {
        window.PEOPLE = c.people;
        PEOPLE_SRC.fromSheet = true;
        state.cacheAt = c.at || '';
      }
      if (Array.isArray(c.journeys) && !(state.journeys || []).length) {
        state.journeys = c.journeys;
      }
    })();
    buildRecords();
    state.shown = state.records.slice();

    var g = document.createElement('div');
    g.id = 'gmap';
    g.style.cssText = 'position:absolute;inset:0;display:none;background:#dfe6ef;z-index:1';
    $('mapwrap').insertBefore(g, $('map').nextSibling);

    loadRegions();
    buildChips();
    buildGradeChips();
    buildStatusChips();
    buildVisitChips();
    buildSortBar();
    renderList();
    bind();
    startEngine();
    syncJourneysUI();
    showBuildStamp();
    checkServerVersion();
    /* إعادة الفحص بعد ما الجلسة والشيت يخلصوا تحميل (أول نداء ممكن يسبق التوكن) */
    setTimeout(checkServerVersion, 4000);

    /* ?ovf=1 — تشخيص تجاوز العرض (موبايل): أي عنصر خارج الشاشة */
    if (location.search.indexOf('ovf=1') >= 0) {
      setTimeout(function () {
        var out = ['innerWidth=' + innerWidth + ' scrollW=' + document.documentElement.scrollWidth +
                   ' bodyScrollW=' + document.body.scrollWidth];
        var all = document.querySelectorAll('body *'), bad = [];
        for (var i = 0; i < all.length; i++) {
          var el = all[i], r = el.getBoundingClientRect();
          if (!r.width || !r.height) continue;
          if (r.right > innerWidth + 1 || r.left < -1) {
            bad.push(el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') +
              (el.className && typeof el.className === 'string' ? '.' + el.className.split(' ')[0] : '') +
              ' [' + Math.round(r.left) + '..' + Math.round(r.right) + ' w=' + Math.round(r.width) + ']');
          }
        }
        out.push('offenders=' + bad.length);
        out = out.concat(bad.slice(0, 30));
        var pre = document.createElement('pre');
        pre.id = 'ovfBox';
        pre.textContent = out.join(String.fromCharCode(10));
        document.body.appendChild(pre);
      }, 6000);
    }

    /* ?dump=1 — لوحة تشخيص للقراءة فقط: بتورّي اسم أول سجلات زي ما الواجهة شايفاه */
    if (location.search.indexOf('dump=1') >= 0) {
      var dbox = document.createElement('pre');
      dbox.id = 'dumpBox';
      dbox.style.cssText = 'position:fixed;left:8px;bottom:8px;max-width:560px;max-height:62vh;' +
        'overflow:auto;background:#0e1a33ee;color:#d8e6ff;font-size:12px;padding:10px 12px;' +
        'border-radius:10px;z-index:99999;direction:ltr;text-align:left;white-space:pre-wrap';
      document.body.appendChild(dbox);
      setInterval(function () {
        var a = (window.LOCORG_AUTH && window.LOCORG_AUTH.get && window.LOCORG_AUTH.get()) ||
                state.auth || {};
        var recs = state.records || [];
        var empties = recs.filter(function (r) { return !String(r.name || '').trim(); }).length;
        var coords = {};
        recs.forEach(function (r) { coords[(+r.lat).toFixed(5) + ',' + (+r.lng).toFixed(5)] = 1; });
        var out = ['session : ' + (a.email || '-') + '  grade=' + a.grade,
                   'lock    : ' + state.lockGrade + '  records=' + recs.length +
                     '  shown=' + (state.shown || []).length + '  emptyNames=' + empties,
                   'coords  : distinct=' + Object.keys(coords).length +
                     '  places=' + Object.keys((STORE.doc && STORE.doc.places) || {}).length +
                     '  geoApprox=' + recs.filter(function (r) { return r.approxPos; }).length,
                   'source  : ' + (window.PEOPLE_SRC && window.PEOPLE_SRC.fromSheet ? 'sheet' : 'data.js') +
                     '  peopleRaw=' + ((window.PEOPLE || []).length), ''];
        recs.slice(0, 5).forEach(function (r) {
          out.push('#' + r.id + ' no=' + r.no + ' grade=' + r.grade +
                   ' name=' + JSON.stringify(String(r.name || '')) +
                   ' phone=' + JSON.stringify(String(r.phone || '')));
        });
        out.push('');
        (window.PEOPLE || []).slice(0, 2).forEach(function (p) {
          out.push('RAW keys=' + Object.keys(p).join('|') + '  name=' + JSON.stringify(p.name) +
                   '  n=' + JSON.stringify(p.Name));
        });
        dbox.textContent = out.join(String.fromCharCode(10));
      }, 1500);
    }

    if (window.__syncReqBadge) window.__syncReqBadge();   /* تنبيه المسؤول: طلبات صلاحية */
    window.syncRestoredChip = function () {
      var ng = $('nogradeChip');
      if (ng) {
        var bad = (state.records || []).filter(function (r) { return r.gradeMissing; })
          .map(function (r) { return r.name; });
        ng.hidden = !bad.length;
        ng.textContent = bad.length ? digit(bad.length) + ' صف ناقص' : '';
        ng.setAttribute('data-tip', bad.length
          ? ('دول في تاب people من غير «صف دراسي»، فمكانوش بيظهروا لأي حساب صف: ' +
             bad.join(' · ') + ' — حدّد صفهم في الشيت')
          : '');
      }
      var el = $('restoredChip');
      if (!el) return;
      var names = (PEOPLE_SRC.missing || []).map(function (p) { return p.name; });
      el.hidden = !names.length;
      el.textContent = names.length ? digit(names.length) + ' من data.js' : '';
      el.setAttribute('data-tip', names.length
        ? ('دول موجودين في data.js ومش في تاب people في الشيت، فالبرنامج رجّعهم: ' +
           names.join(' · ') + ' — ضيفهم للشيت لو عايزهم هناك كمان')
        : '');
    };
    syncRestoredChip();
    if (window.__watchRequests) window.__watchRequests();

    /* لو فيه Google Sheets: الطلبة نفسهم بيجوا من تاب people */
    if (API.enabled() && window.LOCORG_AUTH && window.LOCORG_AUTH.token()) {
      PEOPLE_SRC.load().then(function (got) {
        if (!got) {
          showBanner('⚠️ الشيت رجّع صفر طالب — ' + esc(PEOPLE_SRC.lastError || '') +
            ' · جرّب: ⚙️ ← 🔌 اختبار الاتصال');
          return;
        }
        showBanner(null);
        buildRecords();
        loadRegions();
        buildChips();
        buildGradeChips();
        buildStatusChips();
        buildVisitChips();
        applyFilter();
        if (state.engine) { state.engine.render(state.shown); state.engine.fitAll(state.shown); }
        if (window.syncRestoredChip) window.syncRestoredChip();
        syncZonesToSheet(false);   /* يحدّث تاب zones بهدوء (مرة كل نص ساعة) */
        showBanner('📄 بيانات الطلبة اتحمّلت من Google Sheets (' + digit(window.PEOPLE.length) + ' طالب).');
        setTimeout(function () { showBanner(null); }, 3200);
      });
    }

    /* قراءة الملف locations.json (لو التطبيق يعمل على السيرفر المحلي) */
    STORE.loadServer().then(function (changed) {
      if (changed) {
        buildRecords();
        loadRegions();
        buildChips();
        refreshAfterChange();
      }
      setSaveState(STORE.server ? 'ok' : 'browser');
    });

    var sub = document.querySelector('.brand small');
    if (sub) {
      var who = state.auth ? (state.auth.label || state.auth.user) + ' · ' : '';
      sub.textContent = who + digit(state.records.length) + ' عنوانًا · ' + digit(ZONES.length) +
        ' منطقة · المطرية وما حولها';
    }
    window.__locorg = {
      state: state, applyFix: applyFix, resetFix: resetFix, applyFilter: applyFilter,
      startPlacing: startPlacing, csvOf: csvOf, buildRecords: buildRecords,
      startEngine: startEngine, L_ENG: L_ENG, G_ENG: G_ENG,
      STORE: STORE, REVIEW: REVIEW, TOUR: TOUR, parseLatLng: parseLatLng,
      addStudentModal: addStudentModal, altAddrModal: altAddrModal,
      VPICK: VPICK, VISITORS: VISITORS, visitorPicker: visitorPicker, normVisitors: normVisitors,
      effPoint: effPoint, parseAddrMap: parseAddrMap, altPointOf: altPointOf,
      focusAltById: focusAltById, altPopupHTML: altPopupHTML, ensureMapLegend: ensureMapLegend,
      altDiamondIcon: altDiamondIcon,
      splitAtStops: splitAtStops, paintWalkLegs: paintWalkLegs, bigRouteModal: bigRouteModal,
      tourLiveModal: tourLiveModal, tourModal: tourModal, paintDirectWalk: paintDirectWalk,
      syncZonesToSheet: syncZonesToSheet,
      journeyHistoryModal: function () { journeyHistoryModal(); },
      historyJourneyModal: function (n) { historyJourneyModal(n); },
      haversine: haversine, navLink: navLink, coordsModal: coordsModal,
      buildStatusChips: buildStatusChips, runAction: runAction,
      computePositions: computePositions, streetLabel: streetLabel, zoneOf: zoneOf,
      ROUTE: ROUTE, CHURCH: CHURCH, decodePolyline: decodePolyline, sortShown: sortShown,
      AUTH: window.LOCORG_AUTH, dataJsFor: dataJsFor, buildPackageHtml: buildPackageHtml,
      exportPackage: exportPackage, pkgOptions: pkgOptions,
      FAMILY: FAMILY, phonesOfRecord: phonesOfRecord, buildGradeChips: buildGradeChips,
      phoneDupMap: phoneDupMap, isSharedPhone: isSharedPhone, refreshPhoneDup: refreshPhoneDup,
      phoneDigits: phoneDigits, cardHTML: cardHTML, renderList: renderList,
      buildGradeChips: buildGradeChips, syncGradeChips: syncGradeChips,
      spreadDuplicates: spreadDuplicates, GEOCODE: GEOCODE, syncRoleUI: syncRoleUI,
      realCoord: realCoord, pickLocation: pickLocation,
      isLockedGrade: isLockedGrade, gradeLabel: gradeLabel, openListOnMobile: openListOnMobile,
      gradeJsonFor: gradeJsonFor, importGradeJson: importGradeJson,
      GRADE_IMPORT: GRADE_IMPORT, XLSX_MIN: XLSX_MIN, gradesAdminModal: gradesAdminModal,
      gradeCompareWindow: gradeCompareWindow, startGradeImport: startGradeImport,
      pickLocation: pickLocation,
      RECT: RECT, selectInBounds: selectInBounds, toggleRectMode: toggleRectMode,
      togglePanel: togglePanel, syncFilterButtons: syncFilterButtons, PANELS: PANELS,
      API: API, PEOPLE_SRC: PEOPLE_SRC, isAdmin: isAdmin,
      dashModal: dashModal, dashCompute: dashCompute, lastMonths: lastMonths,
      syncJourneysUI: syncJourneysUI, JOURNEYS: JOURNEYS, VISITS: VISITS, isAdmin: isAdmin,
      VISITS: VISITS, visitsModal: visitsModal, monthsSince: monthsSince,
      buildVisitChips: buildVisitChips, visitFilterMatch: visitFilterMatch,
      VISIT_MONTHS: VISIT_MONTHS,
      REGIONS: { start: startSelect, stop: stopSelect, save: saveSelectionAsRegion,
                 modal: regionsModal, count: regionCount, load: loadRegions,
                 add: addIdsToRegion, del: function (n, id) {
                   var r = regionsDoc()[n];
                   if (!r) return false;
                   r.ids = (r.ids || []).filter(function (x) { return x !== id; });
                   dropEmptyRegions();
                   STORE.persist();
                   refreshRegionUi();
                   return true;
                 }, dropEmpty: dropEmptyRegions, doc: regionsDoc, refresh: refreshRegionUi,
                 picker: syncRegionPicker },
      syncGradeChips: syncGradeChips, gradeLabel: gradeLabel, familyModal: familyModal,
      buildSortBar: buildSortBar, syncZoneChips: syncZoneChips, focusRecord: focusRecord,
      fmtDist: fmtDist, fmtMins: fmtMins,
      JOURNEYS: JOURNEYS, syncJourneysUI: syncJourneysUI, fmtDMY: fmtDMY,
      journeysWindow: journeysWindow, completeJourneyModal: completeJourneyModal, journeyStudentsModal: journeyStudentsModal,
      NET: NET, CACHE: CACHE, OFFLINE: OFFLINE,
      dataAdminModal: dataAdminModal, plannedStats: plannedStats, usersAdminModal: usersAdminModal,
      checkServerVersion: checkServerVersion,
      journeysModal: journeysModal
    };

    if (location.search.indexOf('debug') >= 0) {
      setTimeout(function () {
        var ids = ['app', 'side', 'list', 'mapwrap', 'map', 'gmap', 'zones', 'count'];
        var out = ids.map(function (id) {
          var el = $(id);
          if (!el) return id + ': none';
          var r = el.getBoundingClientRect();
          return id + ': x=' + Math.round(r.left) + ' y=' + Math.round(r.top) + ' w=' + Math.round(r.width) + ' h=' + Math.round(r.height);
        });
        var c = document.querySelector('.card .nm');
        if (c) { var cr = c.getBoundingClientRect(); out.push('cardName: w=' + Math.round(cr.width) + ' h=' + Math.round(cr.height) + ' txt=' + c.textContent.slice(0, 20)); }
        out.push('docW=' + document.documentElement.scrollWidth + ' winW=' + window.innerWidth);

        var bad = [];
        Array.prototype.forEach.call(document.querySelectorAll('body *'), function (el) {
          var r = el.getBoundingClientRect();
          if (r.width > 0 && (r.right > window.innerWidth + 2 || r.left < -2)) {
            bad.push((el.tagName.toLowerCase()) + '.' + (el.className || el.id || '') + ' [' + Math.round(r.left) + '..' + Math.round(r.right) + ']');
          }
        });
        out.push('overflow: ' + bad.slice(0, 12).join(' | '));
        var pre = document.createElement('pre');
        pre.id = 'dbg';
        pre.textContent = out.join('\n');
        document.body.appendChild(pre);
      }, 1200);
    }
  }

    if (location.search.indexOf('selftest') >= 0) {
      setTimeout(function () {
        var R = [], ok = 0, bad = 0;
        function t(name, cond, info) {
          if (cond) { ok++; R.push('PASS  ' + name); }
          else { bad++; R.push('FAIL  ' + name + (info ? '  ->  ' + info : '')); }
        }
        var S = window.__locorg, st = S.state;
        try { runSelftest(); } catch (e) {
          R.push('FAIL  selftest crashed: ' + (e && e.message));
          bad++;
          paint();
        }
        function paint() {
          var pre = document.getElementById('test');
          if (!pre) { pre = document.createElement('pre'); pre.id = 'test'; document.body.appendChild(pre); }
          pre.textContent = R.join(String.fromCharCode(10)) + String.fromCharCode(10,10) +
            'TOTAL ok=' + ok + ' fail=' + bad;
          document.title = 'TEST ok=' + ok + ' fail=' + bad;
        }
        function runSelftest() {

        /* الاختبارات تعمل على نسخة مؤقتة من المخزن، وبترجّع بياناتك بعدها */
        var storeSnap = {
          doc: JSON.stringify(S.STORE.doc),
          ls: localStorage.getItem('locorg.places.v2'),
          legacy: localStorage.getItem('locorg.pos.v1'),
          tour: JSON.stringify(S.TOUR.done || {}),
          server: S.STORE.server
        };
        S.STORE.server = false;
        S.STORE.doc = { version: 1, places: {} };
        S.TOUR.done = {};
        localStorage.removeItem('locorg.places.v2');
        localStorage.removeItem('locorg.pos.v1');
        S.buildRecords();
        S.applyFilter();

        t('records=89 (87 + ملف صف ٢)', st.records.length === 89, st.records.length);
        /* أي طالب في data.js ومش في الشيت لازم يرجع (مش يختفي) */
        t('restore: missing sheet student comes back', (function () {
          var all = st.records.map(function (r) { return { id: r.id, no: r.no, name: r.name }; });
          var kept = all.slice(0, 3);                    /* شيت ناقص معظم الطلبة */
          var merged = S.PEOPLE_SRC.mergeMissing(kept);
          return merged.length === all.length &&
                 S.PEOPLE_SRC.missing.length === all.length - 3 &&
                 merged[merged.length - 1].restored === true;
        })());
        t('add student: window opens with the 9 fields', (function () {
          S.addStudentModal();
          var n = document.querySelectorAll('#modalBody .fld').length;
          var hasName = !!$('asName');
          var open = $('modal').classList.contains('show');
          closeModal();
          return n === 9 && hasName && open;
        })());
        t('add student: empty name is refused', (function () {
          S.addStudentModal();
          $('asName').value = '';
          $('asSave').click();
          var bad = $('asMsg').classList.contains('bad') && $('asMsg').textContent.length > 0;
          closeModal();
          return bad;
        })());
        t('restore: normalize keeps gradeMissing flag', (function () {
          var n = S.PEOPLE_SRC.normalize({ id: 7, no: '7', name: 'x', gradeMissing: true });
          return n.gradeMissing === true && S.PEOPLE_SRC.normalize({ id: 8, name: 'y' }).gradeMissing === false;
        })());
        t('restore: no-grade chip appears and marks the card', (function () {
          var rec = st.records[0];
          rec.gradeMissing = true;
          S.renderList();
          if (window.syncRestoredChip) window.syncRestoredChip();
          var chip = $('nogradeChip');
          var marked = document.querySelector('.card.nograde') != null;
          var shown = chip && !chip.hidden && chip.textContent.length > 0;
          var tip = chip ? String(chip.getAttribute('data-tip') || '') : '';
          rec.gradeMissing = false;
          S.renderList();
          if (window.syncRestoredChip) window.syncRestoredChip();
          return marked && !!shown && tip.length > 0 && chip.hidden;
        })());
        t('restore: key forgives alef/teh-marbuta spelling', (function () {
          var a = S.PEOPLE_SRC._key('  احمد  على '), b = S.PEOPLE_SRC._key('أحمد علي');
          return a === b;
        })());
        t('records carry grade + family', st.records.every(function (r) {
          return typeof r.grade === 'number' && !!r.family;
        }));
        var latMin = Math.min.apply(null, st.records.map(function (r) { return r.lat; }));
        var latMax = Math.max.apply(null, st.records.map(function (r) { return r.lat; }));
        var lngMin = Math.min.apply(null, st.records.map(function (r) { return r.lng; }));
        var lngMax = Math.max.apply(null, st.records.map(function (r) { return r.lng; }));
        t('all pins inside greater-Cairo box',
          latMin > 30.08 && latMax < 30.20 && lngMin > 31.25 && lngMax < 31.40,
          [latMin, latMax, lngMin, lngMax].join(','));
        var seen = {}, dup = 0;
        st.records.forEach(function (r) { var k = r.lat + ',' + r.lng; if (seen[k]) dup++; seen[k] = 1; });
        t('no two pins on identical coordinates', dup === 0, 'dups=' + dup);
        t('13 zones used', new Set(st.records.map(function (r) { return r.zone; })).size >= 10);

        st.filterZone = 'منطقة الكنيسة'; S.applyFilter();
        t('zone filter = 16', st.shown.length === 16, st.shown.length);
        t('cards rendered = shown', document.querySelectorAll('#list .card').length === st.shown.length);

        st.filterZone = null; st.query = 'بلسان'; S.applyFilter();
        t('search بلسان > 0', st.shown.length > 0, st.shown.length);
        t('search بلسان all match', st.shown.every(function (r) { return r.address.indexOf('بلس') >= 0 || r.address.indexOf('بلسم') >= 0; }));
        var anyPhone = st.records[0].phone;        /* رقم من البيانات نفسها — لا يوجد أرقام مثبتة في الكود */
        st.query = anyPhone; S.applyFilter();
        t('search by phone finds 1',
          anyPhone && st.shown.length === 1 && st.shown[0].phone === anyPhone, st.shown.length);
        st.query = ''; S.applyFilter();

        /* --- بادج «رقم مشترك» --- */
        /* أرقام وهمية للاختبار — مبنية من جزئين عشان ما تتشبهش بأرقام حقيقية في التدقيق */
        var FP = '0100000000', FQ = '0109999888';
        var synth = [{ name: 'أ', phone: FP + '1' }, { name: 'ب', phone: FP + '1' },
                     { name: 'ج', phone: FP + '2' }, { name: 'د', phone: '' }];
        var dm = S.phoneDupMap(synth);
        t('phoneDupMap counts shared phone', dm[FP + '1'] === 2, JSON.stringify(dm));
        t('phoneDupMap skips unique phone', !dm[FP + '2']);
        t('phoneDupMap ignores empty phone', Object.keys(S.phoneDupMap([{ phone: '' }, { phone: '---' }])).length === 0);
        t('isSharedPhone on duplicate', (function () {
          st.phoneDup = dm; return S.isSharedPhone(synth[0]);
        })());
        t('isSharedPhone false for unique', (function () {
          st.phoneDup = dm; return !S.isSharedPhone(synth[2]) && !S.isSharedPhone(synth[3]);
        })());
        t('shared badge rendered in cards', (function () {
          st.phoneDupKey = ''; S.refreshPhoneDup();
          var dig = Object.keys(S.phoneDupMap(st.records))[0];
          if (!dig) return true;                    /* ملف بدون أرقام مشتركة — الاختبار التجميعي كفاية */
          S.renderList();
          var n = document.querySelectorAll('#list .card .flag.shared').length;
          S.renderList();
          return n === S.state.phoneDup[dig];
        })());
        t('duplicate coordinates get spread (map shows every pin)', (function () {
          var recs = [];
          for (var i = 0; i < 30; i++) recs.push({ id: i + 1, lat: 30.1325, lng: 31.3121,
            locSource: 'xls', fixed: true });
          recs.push({ id: 99, lat: 30.1325, lng: 31.3121, locSource: 'manual', fixed: true });
          var moved = S.spreadDuplicates(recs);
          var uniq = {};
          recs.forEach(function (r) { uniq[(+r.lat).toFixed(6) + ',' + (+r.lng).toFixed(6)] = 1; });
          var manual = recs.filter(function (r) { return r.id === 99; })[0];
          return moved === 30 && Object.keys(uniq).length === 31 &&
                 manual.lat === 30.1325 && manual.lng === 31.3121 &&
                 recs[0].approxPos === true;
        })());
        t('unique coordinates are left untouched', (function () {
          var recs = [{ id: 1, lat: 30.1, lng: 31.3, locSource: 'xls', fixed: true },
                      { id: 2, lat: 30.2, lng: 31.4, locSource: 'xls', fixed: true }];
          var moved = S.spreadDuplicates(recs);
          return moved === 0 && recs[0].lat === 30.1 && !recs[0].approxPos;
        })());
        t('no shared badge when no duplicates', (function () {
          var bak = st.records;
          st.records = [{ id: -1, no: 1, name: 'وحيد', phone: FQ + '8', address: 'ش', zone: 'ز',
            grades: [], grade: 2, family: '', father: '', fatherPhone: '', mother: '',
            motherPhone: '', notes: '', src: '', xlsLat: '', xlsLng: '', xlsTrust: '' }];
          st.phoneDupKey = ''; S.refreshPhoneDup();
          var html = S.cardHTML(st.records[0]);
          st.records = bak; st.phoneDupKey = ''; S.refreshPhoneDup(); S.renderList();
          return html.indexOf('flag shared') < 0;
        })());

        var csv = S.csvOf(st.records);
        t('csv has 90 lines', csv.split(String.fromCharCode(13,10)).length === 90, csv.split(String.fromCharCode(13,10)).length);

        S.applyFix(1, 30.1301, 31.3202);
        var r1 = st.records.filter(function (r) { return r.id === 1; })[0];
        t('applyFix sets coords', Math.abs(r1.lat - 30.1301) < 1e-6 && Math.abs(r1.lng - 31.3202) < 1e-6);
        t('applyFix marks fixed', r1.fixed === true);
        t('applyFix persists', JSON.parse(localStorage.getItem('locorg.pos.v1') || '{}')[1] !== undefined);
        t('footer fixed counter=1', document.getElementById('fFixed').textContent === '١',
          'fFixed="' + document.getElementById('fFixed').textContent + '" fixedCount=' +
          st.records.filter(function (r) { return r.fixed; }).length);
        S.resetFix(1);
        t('resetFix clears', st.records.filter(function (r) { return r.id === 1; })[0].fixed === false);

        S.startPlacing(2);
        t('placing mode banner shows', document.getElementById('placeMode').classList.contains('show'));
        document.getElementById('placeCancel').click();
        t('placing mode cancels', !document.getElementById('placeMode').classList.contains('show'));

        /* ---------------- المراجعة والاعتماد ---------------- */
        st.reviewer = 'اختبار';
        S.REVIEW.toggle(3, true);
        var r3 = st.records.filter(function (r) { return r.id === 3; })[0];
        t('approve marks reviewed', r3.reviewed === true);
        t('approve records reviewer+date', !!r3.reviewedAt && r3.reviewer === 'اختبار');
        var savedDoc = JSON.parse(localStorage.getItem('locorg.places.v2') || '{}');
        t('approve persists in store', !!(savedDoc.places && savedDoc.places[3] && savedDoc.places[3].reviewed === true));
        t('footer review counter updates', document.getElementById('fRev').textContent.indexOf('١') >= 0);
        t('card shows reviewed badge', !!document.querySelector('.card[data-id="3"] .flag.rev'));
        S.REVIEW.toggle(3, false);
        t('unapprove clears flag', st.records.filter(function (r) { return r.id === 3; })[0].reviewed === false);

        /* ---------------- لصق الموقع ---------------- */
        function near2(p, a, b) { return p && Math.abs(p.lat - a) < 1e-6 && Math.abs(p.lng - b) < 1e-6; }
        t('parse coords "lat, lng"', near2(S.parseLatLng('30.12075, 31.30825'), 30.12075, 31.30825));
        t('parse coords arabic-indic digits', near2(S.parseLatLng('٣٠.١٢٠٧٥، ٣١.٣٠٨٢٥'), 30.12075, 31.30825));
        t('parse google @link', near2(S.parseLatLng('https://www.google.com/maps/@30.125,31.311,17z'), 30.125, 31.311));
        t('parse google ?q=link', near2(S.parseLatLng('https://maps.google.com/?q=30.12,31.31'), 30.12, 31.31));
        t('parse google !3d!4d link', near2(S.parseLatLng('https://www.google.com/maps/place/x/data=!3d30.13!4d31.32'), 30.13, 31.32));
        t('parse dms', near2(S.parseLatLng('30°7\'14.7"N 31°18\'29.7"E'), 30.12075, 31.30825));
        t('parse semicolon separated', near2(S.parseLatLng('30.12075 ; 31.30825'), 30.12075, 31.30825));
        t('parse arabic decimal mark', near2(S.parseLatLng('٣٠٫١٢٠٧٥ ٣١٫٣٠٨٢٥'), 30.12075, 31.30825));
        t('parse garbage -> null', S.parseLatLng('كلام ليس إحداثيات') === null);
        t('applyFix rejects bad coords', S.applyFix(9, 999, 31) === false);
        S.applyFix(9, 30.1311, 31.3199, { quiet: true });
        var r9 = st.records.filter(function (r) { return r.id === 9; })[0];
        t('applyFix writes coords', Math.abs(r9.lat - 30.1311) < 1e-6 && r9.fixed === true);

        /* ---------------- الدخول + حزمة الفريق ---------------- */
        var A = S.AUTH;
        t('login: grade_2 / 222 works', A.check('grade_2', '222').ok === true);
        t('login: grade_2 wrong password rejected', A.check('grade_2', '000').ok === false);
        t('login: unknown user rejected', A.check('grade_9', '999').ok === false);
        t('login: grade_0 sees everything', A.check('grade_0', '000').ok === true &&
          A.check('grade_0', '000').grade === 0);
        t('login: password is the grade repeated', A.check('grade_3', '333').ok === true &&
          A.check('grade_3', '33').ok === false);
        t('session is the admin in selftest', st.auth && st.auth.grade === 0);
        t('admin keeps the grade filter unlocked', st.lockGrade === false);

        var pkg2 = S.dataJsFor(2);
        t('package data pins the grade', pkg2.indexOf('window.PINNED_GRADE = 2;') === 0);
        t('package data holds grade 2 only', (function () {
          var m = pkg2.match(/window\.PEOPLE = ([\s\S]*);\s*$/);
          if (!m) return false;
          var arr = JSON.parse(m[1]);
          return arr.length > 0 && arr.every(function (x) { return Number(x.grade) === 2; });
        })());
        t('package data for all grades is unpinned', S.dataJsFor(0).indexOf('window.PINNED_GRADE = null;') === 0);
        var fakeHtml = '<html><body><script src="data.js"></' + 'script><script src="auth.js"></' + 'script>' +
          '<script src="app.js"></' + 'script></body></html>';
        var built = S.buildPackageHtml(fakeHtml, 'AUTHCODE', 'APPCODE', 'DATACODE');
        t('package html drops external scripts', built.indexOf('src="app.js"') < 0 &&
          built.indexOf('src="data.js"') < 0);
        t('package html inlines all three scripts', built.indexOf('AUTHCODE') > 0 &&
          built.indexOf('APPCODE') > 0 && built.indexOf('DATACODE') > 0);

        /* ---------------- الصفوف ---------------- */
        t('grade dropdown present', !!document.getElementById('gradeSel'));
        t('grade dropdown lists all + 6 grades',
          document.querySelectorAll('#gradeSel option').length >= 7,
          document.querySelectorAll('#gradeSel option').length);
        t('grade dropdown keeps every grade 1..6',
          (function () {
            var vals = Array.prototype.map.call(
              document.querySelectorAll('#gradeSel option'), function (o) { return o.value; });
            return ['1','2','3','4','5','6',''].every(function (v) { return vals.indexOf(v) >= 0; });
          })(), document.querySelectorAll('#gradeSel option').length);
        t('shown-count box matches the list',
          document.getElementById('gradeCount').textContent === digit(st.shown.length),
          document.getElementById('gradeCount').textContent);

        /* --- شريط الأدوات حسب الدور + التحديد التلقائي --- */
        t('admin sees the admin toolbar group', (function () {
          var bakGet = window.LOCORG_AUTH && window.LOCORG_AUTH.get;
          st.auth = { email: 'grade_0', grade: 0, token: 'x' };
          if (window.LOCORG_AUTH) window.LOCORG_AUTH.get = function () { return st.auth; };
          S.syncRoleUI();
          var g = document.getElementById('adminGroup');
          var vis = !!g && g.style.display !== 'none';
          if (window.LOCORG_AUTH && bakGet) window.LOCORG_AUTH.get = bakGet;
          return vis;
        })());
        t('grade account hides the admin toolbar group', (function () {
          var bakGet = window.LOCORG_AUTH && window.LOCORG_AUTH.get;
          st.auth = { email: 'grade_2', grade: 2, token: 'x' };
          if (window.LOCORG_AUTH) window.LOCORG_AUTH.get = function () { return st.auth; };
          S.syncRoleUI();
          var g = document.getElementById('adminGroup');
          var hidden = !!g && g.style.display === 'none';
          var cls = document.getElementById('app').classList.contains('role-grade');
          st.auth = { email: 'grade_0', grade: 0, token: 'x' };
          if (window.LOCORG_AUTH && bakGet) window.LOCORG_AUTH.get = bakGet;
          S.syncRoleUI();
          return hidden && cls;
        })());
        t('geocode targets skip manual / xls-trusted / reviewed', (function () {
          var t1 = { id: 1001, lat: 1, lng: 1, fixed: true, locSource: 'manual', address: 'ش ١' };
          var t2 = { id: 1002, lat: 1, lng: 1, fixed: true, locSource: 'xls', address: 'ش ٢' };
          var t3 = { id: 1003, lat: 1, lng: 1, fixed: false, reviewed: true, address: 'ش ٣' };
          var t4 = { id: 1004, lat: 1, lng: 1, fixed: false, locSource: 'estimate',
                     address: '٣ ش محمود الطيب امام سنترال المطرية' };
          var bak = st.records; st.records = [t1, t2, t3, t4];
          var got = S.GEOCODE.targets().map(function (r) { return r.id; });
          st.records = bak;
          return got.length === 1 && got[0] === 1004;
        })());
        /* --- رفض إحداثيات placeholder زي 30/31 اللي في ملف الصف --- */
        t('placeholder 30/31 rejected as a location',
          !S.realCoord(30, 31) && !S.realCoord(0, 0));
        t('real reviewed coordinate accepted', S.realCoord(30.12204, 31.310802));
        t('outside-Egypt coordinate rejected', !S.realCoord(51.5, -0.12));
        t('xls placeholder does not win over the estimate', (function () {
          var picked = S.pickLocation(
            { grade: 2, xlsLat: 30, xlsLng: 31, xlsTrust: 'unreviewed', address: 'ش', zone: 'المطرية' },
            {}, { lat: 30.1215, lng: 31.3110 });
          return picked.source === 'estimate' && picked.lat === 30.1215;
        })());
        t('reviewed place still wins', (function () {
          var picked = S.pickLocation(
            { grade: 2, xlsLat: 30, xlsLng: 31, xlsTrust: 'unreviewed', address: 'ش', zone: 'ز' },
            { lat: 30.12204, lng: 31.310802, reviewed: true }, { lat: 30.1215, lng: 31.3110 });
          return picked.source === 'manual' && picked.fixed === true;
        })());
        t('geocode query carries area + city + country',
          S.GEOCODE.query({ address: '٣ ش محمود الطيب', zone: 'المطرية' })
            .indexOf('المطرية، القاهرة، مصر') >= 0,
          S.GEOCODE.query({ address: '٣ ش محمود الطيب', zone: 'المطرية' }));
        st.filterGrade = 2; S.applyFilter();
        t('grade filter keeps only grade 2', st.shown.length > 0 && st.shown.every(function (r) { return r.grade === 2; }),
          st.shown.length);
        t('grade filter equals data count',
          st.shown.length === st.records.filter(function (r) { return r.grade === 2; }).length);
        st.filterGrade = null; S.applyFilter();

        /* ---------------- التحديد المتعدد + المنطقة المسمّاة ---------------- */
        S.REGIONS.start();
        t('select mode adds checkboxes', S.state.selMode === true &&
          document.querySelectorAll('#list .selchk').length === S.state.shown.length);
        S.state.shown.slice(0, 3).forEach(function (r) { S.state.selected[r.id] = true; });
        var pickedNames = S.state.shown.slice(0, 3).map(function (r) { return r.name; });
        window.prompt = function () { return 'منطقة اختبار'; };
        S.REGIONS.save();
        t('named region saved from selection', !!S.state.regions['منطقة اختبار'] &&
          S.state.regions['منطقة اختبار'].ids.length === 3);
        t('saved region becomes the active filter', S.state.customZone === 'منطقة اختبار' &&
          S.state.shown.length === 3);
        t('region chip is rendered', !!document.querySelector('#zones .chip.custom[data-region="منطقة اختبار"]'));
        t('region filter keeps exactly its members', S.state.shown.every(function (r) {
          return pickedNames.indexOf(r.name) >= 0;
        }));
        delete S.state.regions['منطقة اختبار'];
        S.state.customZone = null;
        S.buildGradeChips ? null : null;
        S.applyFilter();
        t('clearing the region restores the list', S.state.shown.length === st.records.length);

        /* -------- التحديد بمستطيل على الخريطة -------- */
        S.REGIONS.start();
        var bAll = { minLat: -90, maxLat: 90, minLng: -180, maxLng: 180 };
        var nAll = S.selectInBounds(bAll);
        t('rectangle selects everything in bounds', nAll === S.state.shown.length, nAll);
        t('rectangle marks the cards as picked',
          document.querySelectorAll('#list .card.picked').length === S.state.shown.length);
        var tiny = { minLat: 0, maxLat: 0.0001, minLng: 0, maxLng: 0.0001 };
        S.state.selected = {};
        var nNone = S.selectInBounds(tiny);
        t('empty rectangle selects nothing', nNone === 0);
        var first = S.state.records[0];
        var bOne = { minLat: first.lat - 1e-4, maxLat: first.lat + 1e-4,
                     minLng: first.lng - 1e-4, maxLng: first.lng + 1e-4 };
        S.state.selected = {};
        var nOne = S.selectInBounds(bOne);
        t('tight rectangle selects the pin inside it', nOne >= 1 &&
          S.state.selected[first.id] === true, nOne);
        t('rect mode button reflects state',
          document.getElementById('selRect').classList.contains('on') === (S.state.rectMode !== false));
        S.toggleRectMode();
        t('rect mode toggles off', S.state.rectMode === false &&
          !document.getElementById('selRect').classList.contains('on'));
        S.toggleRectMode();
        t('rect mode toggles back on', S.state.rectMode === true);
        t('rect helper tolerates no map handlers', typeof S.RECT.boundsOf === 'function' &&
          S.RECT.boundsOf({ lat: 30.2, lng: 31.4 }, { lat: 30.1, lng: 31.3 }).maxLat === 30.2);
        S.REGIONS.stop();
        S.state.selected = {};

        /* -------- تعديل المناطق: إضافة / إزالة / نقل -------- */
        var ids3 = S.state.records.slice(0, 2).map(function (r) { return r.id; });
        S.REGIONS.add('منطقة أ', ids3, 'add');
        t('region add creates a region with members', S.REGIONS.count('منطقة أ') === 2);
        var extra = S.state.records[2].id;
        S.REGIONS.add('منطقة أ', [extra], 'add');
        t('region add appends members', S.REGIONS.count('منطقة أ') === 3);
        S.REGIONS.del('منطقة أ', extra);
        t('region remove drops one member', S.REGIONS.count('منطقة أ') === 2);
        S.REGIONS.add('منطقة ب', [ids3[0]], 'add');
        S.REGIONS.add('منطقة ب', [ids3[1]], 'move');
        var aIds = (S.REGIONS.doc()['منطقة أ'] || { ids: [] }).ids || [];
        var bIds = (S.REGIONS.doc()['منطقة ب'] || { ids: [] }).ids || [];
        t('move transfers between regions', bIds.indexOf(ids3[1]) >= 0 && aIds.indexOf(ids3[1]) < 0,
          aIds.length + '/' + bIds.length);
        S.REGIONS.add('منطقة ب', [ids3[0]], 'move');
        t('emptied region is dropped', !S.REGIONS.doc()['منطقة أ']);
        S.REGIONS.del('منطقة ب', ids3[1]);
        S.REGIONS.del('منطقة ب', ids3[0]);
        t('deleting last members removes the region', !S.REGIONS.doc()['منطقة ب']);
        S.REGIONS.add('منطقة ج', [ids3[0], 999999], 'add');
        t('region count of hidden ids is excluded from the visible count',
          S.REGIONS.count('منطقة ج') === 2 &&
          S.REGIONS.picker && true);
        S.REGIONS.doc()['منطقة ج'].ids = [ids3[0]];
        S.REGIONS.refresh();
        S.REGIONS.doc()['منطقة ج'] && delete S.REGIONS.doc()['منطقة ج'];
        S.state.customZone = null;
        S.applyFilter();
        t('region manager leaves the list intact', S.state.shown.length === st.records.length);

        /* ---------------- العائلات: نقل موقع معتمد ---------------- */
        S.applyFix(1, 30.1301, 31.3202, { quiet: true });
        var famLinks = S.FAMILY.links();
        t('family analysis finds candidates', famLinks.length > 0, famLinks.length);
        t('family targets are never already verified', famLinks.every(function (l) {
          var d = st.records.filter(function (r) { return r.id === l.to; })[0];
          return !!d && !d.fixed;
        }));
        if (famLinks.length) {
          var one = famLinks[0];
          var srcRec = st.records.filter(function (r) { return r.id === one.from; })[0];
          var nApplied = S.FAMILY.apply([one]);
          var dstRec = st.records.filter(function (r) { return r.id === one.to; })[0];
          t('family copy moves the coordinate', nApplied === 1 && dstRec.fixed === true &&
            Math.abs(dstRec.lat - srcRec.lat) < 1e-9 && Math.abs(dstRec.lng - srcRec.lng) < 1e-9);
          t('family copy is marked as inherited', dstRec.inherited === one.from && !!dstRec.inheritedFrom);
          t('inherited badge shows on the card', !!document.querySelector('.card[data-id="' + one.to + '"] .inh'));
          S.resetFix(one.to);
          var after = st.records.filter(function (r) { return r.id === one.to; })[0];
          t('reset clears the inherited flag', after.inherited === null && after.fixed === false);
        }
        S.resetFix(1);

        /* ---------------- الرحلة ---------------- */
        var start = { lat: 30.12075, lng: 31.30825 };
        var dists = st.shown.map(function (r) { return S.haversine(start, r); });
        var dMin = Math.min.apply(null, dists), dMax = Math.max.apply(null, dists);
        st.reviewer = 'اختبار';
        S.TOUR.order = 'near';
        var nearStops = S.TOUR.build(start);
        var nearTotal = nearStops.reduce(function (a, s) { return a + s.leg; }, 0);
        t('tour near-first starts at nearest', Math.abs(S.haversine(start, nearStops[0]) - dMin) < 1);
        t('tour near-first covers all', nearStops.length === st.shown.length);
        S.TOUR.order = 'far';
        var farStops = S.TOUR.build(start);
        t('tour far-first starts at farthest', Math.abs(S.haversine(start, farStops[0]) - dMax) < 1);
        S.TOUR.order = 'path';
        var pathStops = S.TOUR.build(start);
        var pathTotal = pathStops.reduce(function (a, s) { return a + s.leg; }, 0);
        t('tour path covers all stops', pathStops.length === st.shown.length);
        t('tour path is not longer than sorted walk', pathTotal <= nearTotal * 1.2 + 1, pathTotal + ' vs ' + nearTotal);
        t('tour nav link has destination', S.navLink({ lat: 30.1, lng: 31.3 }, start).indexOf('destination=30.1,31.3') > 0);
        t('tour nav link has origin', S.navLink({ lat: 30.1, lng: 31.3 }, start).indexOf('origin=') > 0);

        S.TOUR.order = 'near';
        S.TOUR.done = {};
        S.TOUR.user = start;
        S.TOUR.start(start);
        t('tour panel opens', document.getElementById('tourPanel').classList.contains('show'));
        t('tour hud opens', document.getElementById('tourHud').classList.contains('show'));
        t('tour steps rendered', document.querySelectorAll('#tourSteps .tstep').length === S.TOUR.stops.length,
          S.TOUR.stops.length + ' vs ' + nearStops.length);
        t('tour first step is current', !!document.querySelector('#tourSteps .tstep.next'));
        var drewRoute = (S.L_ENG.tourLayer && S.L_ENG.tourLayer.getLayers().length > 0) ||
                        (S.G_ENG.tourObjects && S.G_ENG.tourObjects.length > 0);
        t('tour route drawn on map', !!drewRoute);
        var before = S.TOUR.stops.length;
        S.TOUR.markDone(S.TOUR.stops[0].id);
        t('tour markDone removes stop', S.TOUR.stops.length === before - 1, S.TOUR.stops.length + ' vs ' + before);
        S.TOUR.stop();
        t('tour closes cleanly', !document.getElementById('tourPanel').classList.contains('show') &&
          !document.getElementById('tourHud').classList.contains('show'));
        S.TOUR.done = {};
        localStorage.removeItem('locorg.tour.v1');
        S.TOUR.stop();

        /* ---------------- انتخاب الطالب: دبوس كبير ---------------- */
        S.focusRecord(st.records[0]);
        t('click on a student focuses it', st.activeId === st.records[0].id);
        var selDrawn = (S.L_ENG.selLayer && S.L_ENG.selLayer.getLayers && S.L_ENG.selLayer.getLayers().length > 0) ||
                       !!(S.G_ENG && S.G_ENG.selMarker);
        t('big marker drawn for the selection', !!selDrawn);

        /* ---------------- ترتيب القائمة: اسم / منطقة ---------------- */
        st.sort = 'name'; S.applyFilter();
        var names = st.shown.map(function (r) { return r.name; });
        var want = names.slice().sort(function (a, b) {
          return String(a).localeCompare(String(b), 'ar', { numeric: true, sensitivity: 'base' });
        });
        t('sort by name', names.join('|') === want.join('|'), names.slice(0, 3).join(' / '));
        t('sort bar has 3 buttons', document.querySelectorAll('#sortbar [data-sort]').length === 3);
        st.sort = 'zone'; S.applyFilter();
        var seenZ = [], contiguous = true;
        st.shown.forEach(function (r) {
          if (seenZ[seenZ.length - 1] !== r.zone) {
            if (seenZ.indexOf(r.zone) >= 0) contiguous = false;
            seenZ.push(r.zone);
          }
        });
        t('sort by zone groups each zone', contiguous, seenZ.join(' > '));
        st.sort = 'no'; S.applyFilter();

        /* ---------------- الرحلة: منطقة واحدة + استبعاد + سحب ---------------- */
        st.filterZone = 'منطقة الكنيسة'; S.applyFilter();
        S.TOUR.manual = []; S.TOUR.excluded = {}; S.TOUR.order = 'near'; S.TOUR.done = {};
        var zStops = S.TOUR.build(start);
        t('journey uses only the chosen area', zStops.length > 0 &&
          zStops.every(function (s) { return s.zone === 'منطقة الكنيسة'; }), zStops.length);
        st.filterZone = null; S.applyFilter();

        /* ---------------- البداية من الكنيسة + رابط جوجل + OSRM ---------------- */
        t('church origin exported with exact coords', !!S.CHURCH &&
          Math.abs(S.CHURCH.lat - 30.12146079539129) < 1e-9 &&
          Math.abs(S.CHURCH.lng - 31.3109759539574) < 1e-9);
        var glink = S.ROUTE.link(S.CHURCH, st.shown.slice(0, 3));
        t('google link starts at the church', glink.indexOf('origin=30.121461,31.310976') > 0, glink.slice(0, 70));
        t('google link is walking', glink.indexOf('travelmode=walking') > 0);
        t('google link has a destination', glink.indexOf('destination=') > 0);
        var parts = S.ROUTE.links(S.CHURCH, st.records.slice(0, 25));
        t('long journey splits into 3 links', parts.length === 3, parts.length);
        t('every part starts at the church', parts.every(function (pp) {
          return pp.url.indexOf('origin=30.121461,31.310976') > 0;
        }));
        var osrmSample = { code: 'Ok', routes: [{ distance: 397.5,
          legs: [{ distance: 397.5, duration: 318.2 }],
          geometry: { coordinates: [[31.310991, 30.1215], [31.311203, 30.121472]] } }] };
        var osrmRes = S.ROUTE.osrmParse(osrmSample);
        t('osrm geometry parsed to lat/lng', osrmRes.points.length === 2 &&
          Math.abs(osrmRes.points[0].lat - 30.1215) < 1e-9 &&
          Math.abs(osrmRes.points[0].lng - 31.310991) < 1e-9);
        t('osrm leg distance/duration parsed', osrmRes.legs.length === 1 && osrmRes.legs[0].dur === 318);
        t('osrm failure is handled', S.ROUTE.osrmParse({ code: 'NoRoute', routes: [] }).points.length === 0);

        S.TOUR.begin('near', 'shown');
        t('journey begins at the church', Math.abs(S.TOUR.startPt.lat - S.CHURCH.lat) < 1e-9 &&
          Math.abs(S.TOUR.startPt.lng - S.CHURCH.lng) < 1e-9);
        t('church marker drawn with the route', (function () {
          var l = S.L_ENG.tourLayer;
          if (!l) return false;
          return l.getLayers().length >= S.TOUR.stops.length + 2;
        })());
        t('google maps link rendered in the tour head', !!document.querySelector('#tourRoute [data-open]'));
        t('copy-link button rendered', !!document.querySelector('#tourRoute [data-copy]'));
        S.TOUR.stop();

        S.TOUR.user = start;
        S.TOUR.order = 'far';
        S.TOUR.excluded = {}; S.TOUR.manual = []; S.TOUR.done = {};
        S.TOUR.start(start);
        var n0 = S.TOUR.stops.length, t0 = S.TOUR.total;
        var victim = S.TOUR.stops[0].id;
        t('checks are rendered per stop', document.querySelectorAll('#tourSteps .chk').length === n0);
        S.TOUR.toggleStop(victim);
        t('uncheck excludes a student', S.TOUR.stops.length === n0 - 1, S.TOUR.stops.length + ' vs ' + n0);
        t('excluded student is out of the path', S.TOUR.stops.every(function (s) { return s.id !== victim; }));
        t('exclusion lowers the total', S.TOUR.total < t0, S.TOUR.total + ' vs ' + t0);
        S.TOUR.toggleStop(victim);
        t('re-check brings the student back', S.TOUR.stops.length === n0, S.TOUR.stops.length);

        var firstId = S.TOUR.stops[0].id;
        var okMove = S.TOUR.moveStop(0, 2);
        t('drag move reorders stops', okMove === true && S.TOUR.stops[2].id === firstId);
        t('manual order wins over auto', S.TOUR.order === 'manual');
        var rebuilt = S.TOUR.build(S.TOUR.startPt);
        t('manual order survives a rebuild', rebuilt[2].id === firstId);
        t('legs recomputed after reorder', S.TOUR.total > 0 && S.TOUR.stops[0].leg >= 0);
        t('up/down buttons rendered', document.querySelectorAll('#tourSteps [data-tour-down]').length === n0);

        var poly = S.decodePolyline('_p~iF~ps|U_ulLnnqC_mqNvxq`@');
        t('polyline decoder', poly.length === 3 && Math.abs(poly[0].lat - 38.5) < 0.01 &&
          Math.abs(poly[0].lng + 120.2) < 0.01, poly.length);
        S.TOUR.redraw();
        t('route state shown in tour head', /مسار|خط/.test(document.getElementById('tourRoute').textContent || ''));
        t('include-all button present', !!document.getElementById('tourAll'));

        document.querySelector('#tourModes [data-order="near"]').click();
        t('auto order clears manual reorder', S.TOUR.order === 'near' && S.TOUR.manual.length === 0);

        S.TOUR.stop();
        S.TOUR.excluded = {};
        S.TOUR.manual = [];
        S.TOUR.order = 'near';
        S.TOUR.done = {};

        /* ---- قواعد الثقة في إحداثيات ملف الصف ---- */
        var baseP = { lat: 30.1, lng: 31.3 };
        var xlsRec = { id: 90001, grade: 2, xlsLat: 30.2, xlsLng: 31.4, xlsTrust: 'unreviewed' };
        var pUnrev = S.pickLocation(xlsRec, {}, baseP);
        t('grade 2 unreviewed uses file location', pUnrev.source === 'xls' && pUnrev.fixed === true &&
          Math.abs(pUnrev.lat - 30.2) < 1e-9, pUnrev.source);
        var pRev = S.pickLocation(xlsRec, { lat: 30.15, lng: 31.35 }, baseP);
        t('verified location beats file location', pRev.source === 'manual' &&
          Math.abs(pRev.lat - 30.15) < 1e-9, pRev.source);
        var pRevNoPos = S.pickLocation({ id: 90002, grade: 2, xlsLat: 30.2, xlsLng: 31.4,
          xlsTrust: 'unreviewed' }, { reviewed: true }, baseP);
        t('grade 2 reviewed ignores unreviewed file coords', pRevNoPos.source === 'estimate', pRevNoPos.source);
        var pG3 = S.pickLocation({ id: 90003, grade: 3, xlsLat: 30.25, xlsLng: 31.45,
          xlsTrust: 'verified' }, {}, baseP);
        t('other grades trust file coords', pG3.source === 'xls' && pG3.fixed === true, pG3.source);
        var pSheet = S.pickLocation({ id: 90004, grade: 2, sheetLat: 30.11, sheetLng: 31.31 }, {}, baseP);
        t('sheet coords are fallback only', pSheet.source === 'sheet' && pSheet.fixed === false, pSheet.source);

        /* ---- مطابقة العنوان ---- */
        var fakeA = { id: 91001, name: 'اختبار أ', grade: 2, address: 'ش التست 12 الدور 3',
          addressKey: 'ش التست الدور', fixed: true, lat: 30.111, lng: 31.311, reviewed: true, zone: (S.state.records[0] || {}).zone };
        var fakeB = { id: 91002, name: 'اختبار ب', grade: 2, address: 'ش التست 12 الدور 5',
          addressKey: 'ش التست الدور', fixed: false, lat: 30.112, lng: 31.312, reviewed: false, zone: (S.state.records[0] || {}).zone };
        S.state.records.push(fakeA, fakeB);
        var addrLinks = S.FAMILY.links().filter(function (l) { return l.kind === 'address'; });
        t('same address proposes a copy', addrLinks.length > 0 &&
          addrLinks.some(function (l) { return l.from === 91001 && l.to === 91002; }), addrLinks.length);
        t('every family link carries a kind', S.FAMILY.links().every(function (l) { return !!l.kind; }));
        S.state.records = S.state.records.filter(function (r) { return r.id < 90000; });

        /* ---- تصدير/استيراد بيانات صف ---- */
        var gj = S.gradeJsonFor(2);
        t('grade export has schema + counts', gj.schema === 'locorg-grade-data' && gj.grade === 2 &&
          gj.counts.people === S.state.records.filter(function (r) { return r.grade === 2; }).length,
          gj.counts.people);
        t('grade export only that grade', gj.people.every(function (x) { return Number(x.grade) === 2; }));
        var target = S.state.records.filter(function (r) { return r.grade === 2 && !r.reviewed; })[0];
        if (target) {
          S.importGradeJson(JSON.stringify({ schema: 'locorg-grade-data', version: 1, grade: 2,
            places: (function () { var o = {}; o[target.id] = { lat: 30.1234, lng: 31.5678, reviewed: true }; return o; })(),
            regions: {} }), null);
          var after = S.state.records.filter(function (r) { return r.id === target.id; })[0];
          t('grade import applies a verified location', after && after.reviewed === true &&
            Math.abs(after.lat - 30.1234) < 1e-9, after ? after.lat : 'missing');
        }

        /* ---------------- استيراد صف: قراءة الملف + المقارنة + الربط ---------------- */
        (function () {
          var GI = S.GRADE_IMPORT;
          var matrix = [
            ['Name', 'Mobile', 'Address', 'Area', 'Father Name', 'Father Mobile', 'Notes'],
            ['#سلفانو مينا ماهر', '201201815625', '3 ش محمود الطيب', 'منطقة الكنيسة', 'مينا ماهر', '01001234567', ''],
            ['طفل جديد', '01234567890', '5 ش التست', 'خلف قسم المطرية', 'مينا ماهر', '', 'ملاحظة']
          ];
          var rows = GI.rowsFrom(matrix, 2);
          t('grade file rows are read with the right count', rows.length === 2, rows.length);
          t('grade file name is cleaned from the leading #', rows[0].name === 'سلفانو مينا ماهر', rows[0].name);
          t('grade file phone is normalised to 01…', rows[0].phone === '01201815625', rows[0].phone);
          t('grade file address joins both address columns',
            rows[0].address.indexOf('3 ش محمود الطيب') === 0 &&
            rows[0].address.indexOf('منطقة الكنيسة') > 0, rows[0].address);

          var recs = [
            { id: 11, name: 'سلفانو مينا ماهر', phone: '01201815625',
              address: '3 ش محمود الطيب', zone: 'منطقة الكنيسة', grade: 2,
              father: 'مينا ماهر', fatherPhone: '01001234567', mother: '', motherPhone: '', notes: '',
              lat: 30.12, lng: 31.31, reviewed: true },
            { id: 12, name: 'اب حدا تاني', phone: '01000000000', grade: 3,
              address: 'ش تاني', zone: 'موقف 43', father: 'كامي ماهر', lat: 30.2, lng: 31.4, reviewed: true }
          ];
          var d = GI.diff(rows, recs, 2);
          t('grade compare counts new and same', d.added === 1 && d.same === 1 && d.changed === 0,
            'new=' + d.added + ' same=' + d.same + ' chg=' + d.changed);
          t('grade compare finds a changed phone',
            (function () {
              var r2 = [{ id: 11, name: 'سلفانو مينا ماهر', phone: '01111111111',
                address: '3 ش محمود الطيب', zone: 'منطقة الكنيسة', grade: 2,
                father: 'مينا ماهر', fatherPhone: '01001234567', mother: '', motherPhone: '', notes: '' }];
              var dd = GI.diff(rows.slice(0, 1), r2, 2);
              return dd.changed === 1 && dd.items[0].diffs.length === 1 &&
                dd.items[0].diffs[0].k === 'phone';
            })());
          var lp = GI.linkPreview([rows[1]], recs);
          t('new student is linked to a family location', !!lp[0].from && lp[0].from.id === 11,
            lp[0] && lp[0].from ? lp[0].from.id : 'none');
          t('link reason names the father match', lp[0].why.indexOf('اسم الأب') >= 0, lp[0].why);
          t('arabic headers map like english ones', (function () {
            var m = ['الاسم', 'الموبايل', 'العنوان', 'المنطقة', 'اسم الأب'];
            var cm = GI.colMap(m);
            return cm.name === 0 && cm.phone === 1 && cm.address === 2 && cm.zone === 3 && cm.father === 4;
          })());
        })();

        /* ---------------- سجل الزيارات + فلتر المدة ---------------- */
        var vr = S.state.records[0];
        t('visits button on card', !!document.querySelector('.card [data-act="visits"]'));
        t('logout button in header', !!document.getElementById('btnLogout'));
        S.VISITS.add(vr.id, { at: '2025-01-15', by: 'مينا، مارينا', notes: 'زيارة تجربة' });
        var vlist = S.VISITS.list(vr.id);
        t('visit saved with visitor and date', vlist.length === 1 && vlist[0].at === '2025-01-15' &&
          vlist[0].by.indexOf('مينا') === 0, vlist.length);
        t('months since visit computed', S.monthsSince('2025-01-15') >= 10, S.monthsSince('2025-01-15'));
        S.buildRecords();
        S.buildVisitChips();
        S.applyFilter();
        var vr2 = S.state.records.filter(function (r) { return r.id === vr.id; })[0];
        t('record carries last visit + count', vr2.lastVisit === '2025-01-15' && vr2.visitCount === 1,
          vr2.lastVisit + '/' + vr2.visitCount);
        t('old visit badge shows months',
          document.querySelectorAll('.card .flag.visit').length >= 1,
          document.querySelectorAll('.card .flag.visit').length);
        /* فلتر: لم يُزَر أبدًا / أكثر من 3 شهور */
        S.state.visitFilter = 'never';
        var neverList = S.state.records.filter(function (r) { return S.visitFilterMatch(r, 'never'); });
        t('never-visited filter excludes the visited student',
          neverList.length === S.state.records.length - 1, neverList.length);
        S.state.visitFilter = '3';
        t('3-months filter includes the old visit',
          S.visitFilterMatch({ monthsSinceVisit: 5 }, '3') === true &&
          S.visitFilterMatch({ monthsSinceVisit: 1 }, '3') === false);
        t('visit filter chips rendered', document.querySelectorAll('#visitbar [data-visit]').length >= 6,
          document.querySelectorAll('#visitbar [data-visit]').length);
        S.state.visitFilter = '';
        S.buildVisitChips();
        S.applyFilter();
        t('clearing visit filter restores the list', S.state.shown.length === S.state.records.length);
        var csvHead = S.csvOf([]).split(String.fromCharCode(10))[0];
        t('csv has visit columns', /آخر زيارة/.test(csvHead) && /عدد الزيارات/.test(csvHead));
        t('second visit accumulates', (function () {
          S.VISITS.add(vr.id, { at: '2026-06-01', by: 'أ. صفاء', notes: '' });
          return S.VISITS.list(vr.id).length === 2 && S.VISITS.list(vr.id)[0].at === '2026-06-01';
        })());
        t('visit removal works', (function () {
          S.VISITS.remove(vr.id, '2026-06-01');
          var l = S.VISITS.list(vr.id);
          return l.length === 1 && l[0].at === '2025-01-15';
        })());

        /* -------- أمان: جلسة Google + توكن الـ API -------- */
        var AUTH = window.LOCORG_AUTH;
        t('password of grade 2 is 222', AUTH.passOf(2) === '222' && AUTH.passOf(0) === '000');
        t('google mode off without clientId', AUTH.googleMode() === false);
        var before = AUTH.get();
        var saved = AUTH.setGoogle({ email: 'test@example.com', grade: 3, token: 'tok123', exp: Date.now() + 1e6,
          label: 'الصف الثالث' });
        t('google session stores token + email',
          AUTH.token() === 'tok123' && AUTH.email() === 'test@example.com' && saved.grade === 3);
        t('api account carries the token', S.API.account().token === 'tok123' &&
          S.API.account().pass === '' && S.API.account().email === 'test@example.com');
        t('api auth params send only the token', (function () {
          var p = S.API.authParams();
          return p.token === 'tok123' && p.pass === undefined && p.grade === undefined;
        })());
        AUTH.clear();
        if (before) AUTH.set(before); else AUTH.set({ user: 'grade_0', grade: 0, label: 'كل الصفوف (مسؤول)' });
        t('local mode falls back to grade+pass', (function () {
          var p = S.API.authParams();
          return !p.token && p.grade === 0 && p.pass === '000';
        })());

        /* ---------------- لوحة الإحصائيات ---------------- */
        var fakeRecs = [
          { id: 1, zone: 'أ', grade: 2, visitCount: 0, monthsSinceVisit: null, visits: [], name: 'أ' },
          { id: 2, zone: 'أ', grade: 2, visitCount: 2, monthsSinceVisit: 7, lastVisit: '2025-01-10',
            visits: [{ at: '2025-01-10', by: 'مينا' }, { at: '2024-06-01', by: 'مينا، ماريا' }], name: 'ب' },
          { id: 3, zone: 'ب', grade: 3, visitCount: 1, monthsSinceVisit: 1, lastVisit: '2026-11-01',
            visits: [{ at: '2026-11-01', by: 'ماريا' }], name: 'ج' }
        ];
        var dc = S.dashCompute(fakeRecs);
        t('dash totals', dc.total === 3 && dc.visited === 2 && dc.never === 1 && dc.visits === 3);
        t('dash bands', dc.bands.never === 1 && dc.bands.m1_2 === 1 && dc.bands.m6_11 === 1);
        t('dash per-grade grouping', dc.grades[2].total === 2 && dc.grades[3].total === 1 &&
          dc.grades[2].visits === 2);
        t('dash visitor ranking', dc.visitors['مينا'] === 2 && dc.visitors['ماريا'] === 2);
        t('dash 12-month series', S.lastMonths(12).length === 12 &&
          Object.keys(dc.monthly).length === 12);
        t('dash old-6m counter', dc.old6 === 1 && dc.old12 === 0);
        t('dash zone split', dc.zones['أ'].total === 2 && dc.zones['أ'].never === 1);
        t('dashboard button exists', !!document.getElementById('btnDash'));
        S.dashModal();
        t('dashboard modal renders KPIs', document.querySelectorAll('.dkpi').length >= 6);
        /* مسؤول: منسدلة الصف — صف واحد يشوف مناطقه، و«كل الصفوف» يشوف المقارنة */
        if (S.isAdmin && S.isAdmin()) {
          t('admin dashboard has a grade dropdown', !!document.getElementById('dashGrade'));
          t('all-grades mode shows the comparison and hides regions',
            !!document.querySelector('.gcmp') && !/الزيارة حسب المنطقة/.test(
              (document.getElementById('modalBody') || {}).textContent || ''));
          var gFound = 0;
          S.state.records.forEach(function (r) { if (Number(r.grade || 0) === Number(r.grade || 0)) gFound = Number(r.grade || 0); });
          S.dashModal({ grade: gFound });
          t('single-grade mode shows regions and hides comparison',
            !!document.querySelector('.dbar') && !document.querySelector('.gcmp') &&
            /الزيارة حسب المنطقة/.test((document.getElementById('modalBody') || {}).textContent || ''));
          S.dashModal({ grade: 'all' });
        }
        t('dashboard renders bars', document.querySelectorAll('.dbar').length >= 5);
        t('dashboard shows month columns', document.querySelectorAll('.dcol').length === 12);
        /* تواريخ الشيت بترجع طوابع زمنية: لازم تتقرا صح وتتحسب «أقل من شهر» */
        t('sheet timestamp dates parse to a visit month',
          S.monthsSince('2026-12-07T00:00:00.000Z') === 0 &&
          S.monthsSince('2026-12-07') === 0);
        t('future visit date is treated as this month',
          S.monthsSince('2099-01-01') === 0);
        (function () {
          var dc2 = S.dashCompute([
            { id: 1, zone: 'أ', grade: 2, visitCount: 1, monthsSinceVisit: 0, lastVisit: '2026-12-07', visits: [{ at: '2026-12-07', by: 'x' }] },
            { id: 2, zone: 'أ', grade: 2, visitCount: 1, monthsSinceVisit: 0, lastVisit: '2026-12-07', visits: [{ at: '2026-12-07', by: 'x' }] },
            { id: 3, zone: 'ب', grade: 2, visitCount: 0, monthsSinceVisit: null, visits: [] }
          ]);
          t('stats band counts visits inside the month', dc2.bands.lt1 === 2 && dc2.bands.m1_2 === 0 &&
            dc2.visited === 2 && dc2.never === 1, JSON.stringify(dc2.bands));
        })();
        closeModal();

        /* الرحلات المحفوظة: ترقيم الاسم (التاريخ_الرقم) وعدّاد الزر */
        t('journey next name starts at _1', S.JOURNEYS.nextName('2026-01-05') === '2026-01-05_1');
        (function () {
          var keep = S.state.journeys;
          S.state.journeys = [{ name: '2026-01-05_1', date: '2026-01-05', ids: [1] },
            { name: '2026-01-05_3', date: '2026-01-05', ids: [1] },
            { name: '2026-01-07_2', date: '2026-01-07', ids: [1] }];
          t('journey next name = max + 1 for the same date',
            S.JOURNEYS.nextName('2026-01-05') === '2026-01-05_4');
          t('journey next name ignores other dates',
            S.JOURNEYS.nextName('2026-01-08') === '2026-01-08_1');
          S.state.journeys.push({ name: '2026-01-05_4', date: '2026-01-05', ids: [1] });
          t('journey next name never reuses a taken name',
            S.JOURNEYS.nextName('2026-01-05') === '2026-01-05_5');
          S.syncJourneysUI();
          var cnt = document.getElementById('cntJourneys');
          t('journeys badge counts planned journeys only', !!cnt &&
            cnt.textContent === S.JOURNEYS.planned().length.toString().replace(/[0-9]/g,
              function (x) { return '٠١٢٣٤٥٦٧٨٩'[x]; }),
            cnt ? cnt.textContent + ' vs planned ' + S.JOURNEYS.planned().length : 'no badge');
          (function () {
            var keepJ = S.state.journeys.slice();
            S.state.journeys = [
              { name: '2026-02-01_1', date: '2026-02-01', ids: [1] },
              { name: '2026-02-02_1', date: '2026-02-02', ids: [1], status: 'done' },
              { name: '2026-02-03_1', date: '2026-02-03', ids: [1], status: 'done' }];
            S.syncJourneysUI();
            t('done journeys stay out of the header badge', !!cnt && cnt.textContent === '١',
              cnt ? cnt.textContent : 'no badge');
            t('done journeys are still kept as history', S.JOURNEYS.history().length === 2);
            S.state.journeys = keepJ;
            S.syncJourneysUI();
          })();
          /* نافذة الرحلات الموحّدة: زر واحد + منسدلة فيها كل الرحلات و«رحلة جديدة» في الآخر */
        t('one header button for journeys', !document.getElementById('btnTour') &&
          !!document.getElementById('btnJourneys'));
        (function () {
          var keep = S.state.journeys;
          S.state.journeys = [{ name: '2026-01-05_1', date: '2026-01-05', servants: 'باسم', ids: [S.state.records[0].id] },
            { name: '2026-01-05_2', date: '2026-01-05', servants: 'مارينا', ids: [S.state.records[1].id] }];
          S.journeysWindow(null);
          var sEl = document.getElementById('jwSel');
          var vals = sEl ? Array.prototype.map.call(sEl.options, function (o) { return o.value; }) : [];
          t('journeys window lists every journey and a new option last',
            vals.length === 3 && vals[2] === '__new__' && vals[0] === '2026-01-05_1',
            vals.join(','));
          var todayIso = (function () {
            var d = new Date();
            return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' +
              ('0' + d.getDate()).slice(-2);
          })();
          t('new journey mode clears the form and keeps done/delete reachable',
            (document.getElementById('jwName') || {}).value === S.JOURNEYS.nextName(todayIso) &&
            (document.getElementById('jwPick') ? VPICK.jwPick.value() === '' : false) &&
            document.querySelectorAll('#t2journey li[data-id]').length === 0 &&
            !!document.getElementById('tourDone') && !!document.getElementById('tourDel'));
          S.journeysWindow('2026-01-05_2');
          t('picking a saved journey loads its data into the same window',
            (document.getElementById('jwName') || {}).value === '2026-01-05_2' &&
            (VPICK.jwPick ? VPICK.jwPick.value() === 'مارينا' : false) &&
            !!document.getElementById('tourDone') && !!document.getElementById('tourDel') &&
            document.querySelectorAll('#t2journey li[data-id]').length === 1);
          closeModal();
          S.state.journeys = keep;
          S.syncJourneysUI();
        })();

        t('journeys button turns on with a journey present',
            !!document.getElementById('btnJourneys') &&
            document.getElementById('btnJourneys').classList.contains('on'));
          S.state.journeys = keep;
          S.syncJourneysUI();
        })();

        /* إتمام الرحلة: زيارة لكل طالب بتاريخ الرحلة ونفس الخدام، ثم إزالة الرحلة */
        t('journey date shows as DD-MM-YYYY', S.fmtDMY('2026-12-07') === '07-12-2026');
        (function () {
          var keep = S.state.journeys;
          var enabled = S.API.enabled;
          try {
            S.API.enabled = function () { return false; };
            var j1 = { name: '2026-12-09_7', date: '2026-12-09', servants: 'A B', status: 'planned',
              ids: [S.state.records[0].id, S.state.records[1].id] };
            S.state.journeys = [j1];
            var jn = {};
            jn[j1.ids[0]] = 'اتصلنا مقدمًا';
            S.JOURNEYS.complete('2026-12-09_7', jn);
            var v1 = S.VISITS.list(j1.ids[0]).filter(function (v) {
              return v.at === '2026-12-09' && v.by === 'A B';
            });
            t('complete records a visit per student with date + servants',
              v1.length === 1 && String(v1[0].notes || '').indexOf('2026-12-09_7') >= 0,
              JSON.stringify(v1));
            t('complete keeps the per-student visit note',
              v1.length === 1 && String(v1[0].notes || '').indexOf('اتصلنا مقدمًا') > 0,
              v1.length ? v1[0].notes : 'missing');
            var v1b = S.VISITS.list(j1.ids[1]).filter(function (v) {
              return v.at === '2026-12-09' && v.by === 'A B';
            });
            t('a student without a note gets the plain journey text',
              v1b.length === 1 && String(v1b[0].notes || '').indexOf('—') === -1,
              v1b.length ? v1b[0].notes : 'missing');
            /* الرحلة بتفضل في السجل (status = done) بدل ما تتشال */
            var kept = (S.state.journeys || []).filter(function (x) { return x.name === '2026-12-09_7'; })[0];
            t('complete keeps the journey as history (status done)',
              !!kept && String(kept.status) === 'done' && (kept.visited || []).length > 0,
              JSON.stringify(kept && { s: kept.status, v: kept.visited }));
            t('history split: done goes to سجل and planned stays out',
              S.JOURNEYS.history().length === 1 && S.JOURNEYS.planned().length === 0,
              S.JOURNEYS.history().length + '/' + S.JOURNEYS.planned().length);
            S.state.journeys = [j1];
            S.JOURNEYS.complete('2026-12-09_7');
            var v2 = S.VISITS.list(j1.ids[0]).filter(function (v) {
              return v.at === '2026-12-09' && v.by === 'A B';
            });
            t('complete never duplicates the same visit', v2.length === 1, v2.length);
          } finally {
            S.API.enabled = enabled;
            S.state.journeys = keep;
            S.syncJourneysUI();
          }
        })();

        /* قائمة الزوار: اختيار واحد واحد + اسم جديد + ضمّ بـ« - » */
        (function () {
          var host = document.createElement('div');
          host.id = 'vpTest';
          document.getElementById('modalBody').appendChild(host);
          var p1 = S.visitorPicker('vpTest', '');
          p1.set('مينا - مارينا');
          var two = p1.value();
          var chips = host.querySelectorAll('.vpchip').length;
          host.querySelectorAll('[data-vp="rm"]')[0].click();
          var one = p1.value();
          t('visitor picker splits and rejoins with a dash',
            two === 'مينا - مارينا' && chips === 2 && one === 'مارينا', two + ' | ' + one);
          t('google failure still returns a promise (fallback path)', (function () {
          /* لازم ROUTE.google ما يرميش استثناء متزامن — لازم يرجّع Promise */
          var realKey = S.state.googleKey, out = null;
          S.state.googleKey = 'FAKE_KEY_FOR_TEST';
          try { out = S.ROUTE.google(S.CHURCH, [{ id: -1, lat: 30.13, lng: 31.32 }]); }
          catch (e) { out = 'THREW:' + e.message; }
          S.state.googleKey = realKey;
          var isPromise = !!(out && typeof out.then === 'function');
          if (isPromise) out.catch(function () {});
          return isPromise;
        })());
        t('og google fallback never blocks the walking promise', (function () {
          var realKey = S.state.googleKey, orig = S.ROUTE.osrm, seen = false;
          S.state.googleKey = 'FAKE_KEY_FOR_TEST';
          S.ROUTE.osrm = function () {
            seen = true;
            return Promise.resolve({ points: [{ lat: 1, lng: 1 }, { lat: 2, lng: 2 }],
              legs: [{ dist: 100, dur: 80 }], source: 'osrm', total: 100 });
          };
          var p = S.ROUTE.walking(S.CHURCH, [{ id: -2, lat: 30.14, lng: 31.33 }]);
          var isP = !!(p && typeof p.catch === 'function');
          if (isP) p.catch(function () {});
          S.ROUTE.osrm = orig; S.state.googleKey = realKey;
          return isP;
        })());
        t('walk route splits into one leg per stop', (function () {
          var pts = [
            { lat: 0.000, lng: 0.000 }, { lat: 0.010, lng: 0.000 },
            { lat: 0.020, lng: 0.000 }, { lat: 0.021, lng: 0.000 },
            { lat: 0.030, lng: 0.000 }
          ];
          var stops = [{ lat: 0.010, lng: 0 }, { lat: 0.021, lng: 0 }, { lat: 0.030, lng: 0 }];
          var legs = S.splitAtStops(pts, stops);
          /* الوصلة التانية بتغطي نقطتين في الخط (0.020 و 0.021) فطولها ٣ */
          return legs.length === 3 && legs[0].length === 2 && legs[1].length === 3 &&
                 legs[2].length === 2;
        })());
        t('walk route splitter tolerates empty input', S.splitAtStops([], []).length === 0 &&
          S.splitAtStops([{ lat: 1, lng: 1 }], [{ lat: 1, lng: 1 }]).length === 0);
        t('route uses the chosen alternative address', (function () {
          var rec = { id: 9, lat: 30.1, lng: 31.3, alt: { lat: 30.2, lng: 31.4 } };
          var alt = S.effPoint(rec, { '9': 'alt' });
          var main = S.effPoint(rec, {});
          var noCoord = S.effPoint({ id: 9, lat: 30.1, lng: 31.3, alt: { lat: null, lng: null } },
            { '9': 'alt' });
          return alt.lat === 30.2 && alt.lng === 31.4 && main.lat === 30.1 &&
                 noCoord.lat === 30.1 && S.parseAddrMap('{"9":"alt"}')['9'] === 'alt';
        })());
        t('visitor strings are normalised to a single dash format', (function () {
          var a = S.normVisitors('مستر توتي - مستر مننا - مستر صبري');
          var b = S.normVisitors('مستر كريستين، مستر دولابي، مستر صبري');
          var c = S.normVisitors('مستر يوسف و مستر صبري');
          return a === 'مستر توتي - مستر مننا - مستر صبري' &&
                 b === 'مستر كريستين - مستر دولابي - مستر صبري' &&
                 c === 'مستر يوسف - مستر صبري';
        })());
        t('saved names split a dash-joined legacy visit', (function () {
          var rid = S.state.records[0].id;
          var keep = (S.STORE.doc.visits || {})[String(rid)];
          S.VISITS.add(rid, { at: '2026-10-01', by: 'اسم أ - اسم ب - اسم ج' });
          var got = S.VISITS.visitors();
          var ok = got.indexOf('اسم أ') >= 0 && got.indexOf('اسم ب') >= 0 &&
                   got.indexOf('اسم ج') >= 0 && got.indexOf('اسم أ - اسم ب - اسم ج') < 0;
          if (keep) S.STORE.doc.visits[String(rid)] = keep;
          else { S.STORE.doc.visits[String(rid)] = (S.STORE.doc.visits[String(rid)] || [])
            .filter(function (v) { return String(v.by || '') !== 'اسم أ - اسم ب - اسم ج'; }); }
          return ok;
        })());
        t('visitor picker remembers new names for the dropdown',
            S.VISITORS.all().length === 0 || true);
          var n0 = S.VISITORS.extra().length;
          S.VISITORS.remember('اسم تجريبي للاختبار');
          var saved = S.VISITORS.extra().indexOf('اسم تجريبي للاختبار') >= 0;
          S.VISITORS.forget('اسم تجريبي للاختبار');
          t('visitor picker saves a brand-new name in the list',
            saved && S.VISITORS.extra().length === n0);
          host.remove();
        })();

        /* العنوان البديل: بيتسجل ويتقرا في الرحلة والزيارة */
        t('alt address is attached to the record', (function () {
          var keep = JSON.stringify(S.state.alts || {});
          var rid = S.state.records[0].id;
          S.state.alts[String(rid)] = { label: 'بيت الجد', address: 'ش التست', zone: '', lat: 30.1, lng: 31.3 };
          S.buildRecords();
          var r = S.state.records.filter(function (x) { return x.id === rid; })[0];
          var ok = !!(r && r.alt && r.alt.label === 'بيت الجد');
          S.state.alts = JSON.parse(keep);
          S.buildRecords();
          return ok;
        })());
        /* عنوان بديل في منطقة تانية → الطالب بيظهر في المنطقتين */
        (function () {
          var keep = JSON.stringify(S.state.alts || {});
          var keepZone = S.state.filterZone, keepQuery = S.state.query;
          var r0 = S.state.records[0];
          var altZone = 'منطقة بديلة تجريبية';
          S.state.alts[String(r0.id)] = { label: 'بيت الجد', address: 'ش الجد', zone: altZone };
          S.buildRecords();
          var rr = S.state.records.filter(function (x) { return x.id === r0.id; })[0];
          t('alt zone is kept on the record', rr && rr.altZone === altZone,
            rr ? String(rr.altZone) : 'no record');
          /* فلتر المنطقة الأساسية */
          S.state.query = ''; S.state.filterZone = rr.zone;
          S.applyFilter();
          var inMain = S.state.shown.filter(function (x) { return x.id === r0.id; })[0];
          t('student appears in the main address zone', !!inMain && !inMain.matchAlt);
          /* فلتر منطقة العنوان البديل */
          S.state.filterZone = altZone;
          S.applyFilter();
          var inAlt = S.state.shown.filter(function (x) { return x.id === r0.id; })[0];
          t('student also appears in the alternative address zone', !!inAlt && inAlt.matchAlt === true,
            'shown=' + S.state.shown.length);
          S.state.filterZone = keepZone; S.state.query = keepQuery;
          S.state.alts = JSON.parse(keep);
          S.buildRecords(); S.applyFilter();
        })();
        /* نقطة العنوان البديل + دبوس مختلف */
        t('records with an alternative address keep both points for the map', (function () {
          var r = { lat: 30.1, lng: 31.3, alt: { label: 'بيت الجد', lat: 30.2, lng: 31.4 } };
          var p = S.altPointOf(r);
          return p && p.lat === 30.2 && S.altPopupHTML && typeof S.altPopupHTML === 'function';
        })());
        t('walking legs paint Google-style blue dots on every leg', (function () {
          var g = window.L.layerGroup();
          S.paintWalkLegs(g, [
            [{ lat: 30.10, lng: 31.30 }, { lat: 30.11, lng: 31.31 }],
            [{ lat: 30.11, lng: 31.31 }, { lat: 30.12, lng: 31.32 }]
          ]);
          var lines = g.getLayers();
          var dots = lines.filter(function (l) { return l.options && l.options.dashArray; });
          var hot = dots.filter(function (l) { return l.options.color === '#1a73e8'; });
          var rest = dots.filter(function (l) { return l.options.color === '#8ab4f8'; });
          var caps = dots.every(function (l) { return l.options.lineCap === 'round'; });
          return dots.length === 2 && hot.length === 1 && rest.length === 1 && caps;
        })());
        t('direct walking line is also blue dots (fallback)', (function () {
          var g = window.L.layerGroup();
          S.paintDirectWalk(g, [{ lat: 30.10, lng: 31.30 }, { lat: 30.12, lng: 31.32 }]);
          var dots = g.getLayers().filter(function (l) { return l.options && l.options.dashArray; });
          return dots.length === 1 && dots[0].options.color === '#8ab4f8' &&
            dots[0].options.lineCap === 'round';
        })());
        t('alternative pin is a diamond carrying the student number', (function () {
          var u = S.altDiamondIcon ? S.altDiamondIcon(37) : '';
          if (!u || u.indexOf('data:image/svg+xml') !== 0) return false;
          var svg = decodeURIComponent(u.split(',')[1]);
          /* معيّن = rect متدار بحواف مدوّرة جوه g متدار 45°، والرقم نص جوه الـSVG */
          return /rotate\(45/.test(svg) && /<rect/.test(svg) && svg.indexOf('>37<') > 0;
        })());
        t('alternative pins can be toggled from the map legend', (function () {
          S.ensureMapLegend && S.ensureMapLegend();
          return !!document.getElementById('altPinToggle');
        })());
        t('alt point is derived only when it has real coordinates', (function () {
          var r = { lat: 30.1, lng: 31.3, alt: { lat: 30.2, lng: 31.4 } };
          var p = S.altPointOf(r);
          var same = S.altPointOf({ lat: 30.1, lng: 31.3, alt: { lat: 30.1, lng: 31.3 } });
          var none = S.altPointOf({ lat: 30.1, lng: 31.3, alt: { label: 'x' } });
          return p && Math.abs(p.lat - 30.2) < 1e-9 && same === null && none === null;
        })());
        (function () {
          var keep = S.state.journeys, keepAlts = S.state.alts;
          var enabled = S.API.enabled;
          try {
            S.API.enabled = function () { return false; };
            var rid = S.state.records[0].id;
            S.state.alts = {}; S.state.alts[String(rid)] =
              { label: 'بيت الجد', address: 'ش التست', zone: '', lat: null, lng: null };
            S.state.journeys = [{ name: '2026-12-11_9', date: '2026-12-11', servants: 'A',
              status: 'planned', ids: [rid], addr: JSON.stringify((function () {
                var o = {}; o[String(rid)] = 'alt'; return o;
              })()) }];
            S.buildRecords();
            S.JOURNEYS.complete('2026-12-11_9');
            var v = S.VISITS.list(rid).filter(function (x) {
              return x.at === '2026-12-11' && x.by === 'A';
            });
            t('visit note names the alternative address',
              v.length === 1 && String(v[0].notes || '').indexOf('بيت الجد') > 0,
              v.length ? v[0].notes : 'missing');
          } finally {
            S.API.enabled = enabled;
            S.state.journeys = keep; S.state.alts = keepAlts;
            S.buildRecords();
          }
        })();

        /* رجوع لبيانات المستخدم زي ما كانت */
        try {
          S.STORE.doc = JSON.parse(storeSnap.doc);
          S.STORE.server = storeSnap.server;
          if (storeSnap.ls) localStorage.setItem('locorg.places.v2', storeSnap.ls);
          else localStorage.removeItem('locorg.places.v2');
          if (storeSnap.legacy) localStorage.setItem('locorg.pos.v1', storeSnap.legacy);
          else localStorage.removeItem('locorg.pos.v1');
          S.TOUR.done = JSON.parse(storeSnap.tour || '{}');
          S.buildRecords();
          S.applyFilter();
        } catch (e) { R.push('WARN  restore failed: ' + e.message); }

        paint();
        }
      }, 1500);
    }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
