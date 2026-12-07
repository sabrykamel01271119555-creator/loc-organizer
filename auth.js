/* auth.js — دخول تجريبي بسيط للتطبيق (من غير سيرفر).
   المستخدمين: grade_0 .. grade_6
   كلمة السر: 000 .. 666  (رقم الصف متكرر ٣ مرات)
   grade_0 = مسؤول، بيشوف كل الصفوف ويقدر يفلتر.
   ملاحظة: هذا تحكم في العرض داخل المتصفح، ليست حماية حقيقية للبيانات. */
(function () {
  'use strict';

  var KEY = 'locorg.auth.v1';
  var USERS = {};
  var GRADES = { 0: 'كل الصفوف (مسؤول)', 1: 'الصف الأول', 2: 'الصف الثاني', 3: 'الصف الثالث',
                 4: 'الصف الرابع', 5: 'الصف الخامس', 6: 'الصف السادس' };

  var CFG = window.LOCORG_CONFIG || {};
  /* الدخول بحساب Google متاح لما يكون فيه API + Client ID */
  function googleMode() { return !!(String(CFG.api || '').trim() && String(CFG.clientId || '').trim()); }
  function clientId() { return String(CFG.clientId || '').trim(); }
  function token() { var s = get(); return (s && s.token) || ''; }
  function email() { var s = get(); return (s && (s.email || s.user)) || ''; }
  function viaGoogle() { var s = get(); return !!(s && s.via === 'google'); }

  function triple(n) { return String(n) + String(n) + String(n); }
  /* كلمة سر الصف (بنستخدمها لما التطبيق يقرا/يكتب في Google Sheets) */
  function passOf(grade) {
    var g = Number(grade);
    return (g >= 0 && g <= 6) ? triple(g) : '';
  }
  for (var i = 0; i <= 6; i++) {
    USERS['grade_' + i] = { grade: i, pass: triple(i), label: GRADES[i] };
  }

  /* نسخة مربوطة بصف واحد (حزمة الفريق): ما تقبلش غير حساب الصف هذا */
  var PINNED = (typeof window.PINNED_GRADE === 'number') ? window.PINNED_GRADE : null;

  function allowed() {
    return Object.keys(USERS).filter(function (u) {
      return PINNED == null || USERS[u].grade === PINNED;
    }).sort();
  }

  function check(user, pass) {
    var u = String(user || '').trim().toLowerCase();
    var rec = USERS[u];
    if (!rec) return { ok: false, error: 'اسم المستخدم غير معروف' };
    if (PINNED != null && rec.grade !== PINNED) {
      return { ok: false, error: 'هذه النسخة مخصصة لصف واحد فقط' };
    }
    if (String(pass == null ? '' : pass) !== rec.pass) return { ok: false, error: 'كلمة السر غلط' };
    return { ok: true, user: u, grade: rec.grade, label: rec.label, pinned: PINNED };
  }

  function read(key) {
    try {
      return JSON.parse(sessionStorage.getItem(key) || localStorage.getItem(key) || 'null');
    } catch (e) { return null; }
  }
  function get() {
    var s = read(KEY);
    if (!s || typeof s.grade !== 'number') return null;
    if (PINNED != null && s.grade !== PINNED) return null;
    return s;
  }
  /* دخول عن بعد (Google Sheets): بيستخدم البريد الإلكتروني + كلمة سر، والسيرفر بيرجّع توكن */
  /** طلب صلاحية أول مرة: البريد الإلكتروني + اسم + صف + كلمة سر + ملاحظة */
  function requestAccess(opts, apiBase) {
    return new Promise(function (resolve, reject) {
      var o = opts || {};
      var base = String(apiBase || CFG.api || '').trim();
      if (!base) { reject(new Error('لا يوجد اتصال بالخادم — النسخة المحلية تدخل بأسماء الصفوف')); return; }
      var cb = '__reqCb' + Math.floor(Math.random() * 1e9);
      var qs = ['action=requestAccess', 'email=' + encodeURIComponent(o.email || ''),
        'name=' + encodeURIComponent(o.name || ''), 'pass=' + encodeURIComponent(o.pass || ''),
        'grade=' + encodeURIComponent(o.grade == null ? '' : o.grade),
        'note=' + encodeURIComponent(o.note || '')].join('&');
      var sc = document.createElement('script');
      var done = false;
      function fin(e, d) {
        if (done) return; done = true; clearTimeout(t);
        try { delete window[cb]; } catch (x) { window[cb] = undefined; }
        if (sc.parentNode) sc.parentNode.removeChild(sc);
        if (e) reject(e);
        else if (d && d.ok) resolve(d);
        else { var er = new Error((d && d.error) || 'لم يتم قبول الطلب'); er.code = (d && d.code) || ''; reject(er); }
      }
      var t = setTimeout(function () { fin(new Error('انتهت مهلة الاتصال — حاول مرة أخرى')); }, 20000);
      window[cb] = function (d) { fin(null, d); };
      sc.onerror = function () { fin(new Error('تعذّر الوصول إلى الخادم')); };
      sc.src = base + (base.indexOf('?') < 0 ? '?' : '&') + qs + '&callback=' + cb + '&_=' + Date.now();
      document.head.appendChild(sc);
    });
  }

  function remoteLogin(email, pass, apiBase) {
    return new Promise(function (resolve, reject) {
      var cb = '__authCb' + Math.floor(Math.random() * 1e9);
      var base = String(apiBase || CFG.api || '').trim();
      var qs = 'action=login&email=' + encodeURIComponent(email) + '&pass=' + encodeURIComponent(pass);
      var sc = document.createElement('script');
      var done = false;
      function fin(e, d) {
        if (done) return; done = true; clearTimeout(t);
        try { delete window[cb]; } catch (x) { window[cb] = undefined; }
        if (sc.parentNode) sc.parentNode.removeChild(sc);
        if (e) reject(e);
        else if (d && d.ok) resolve(d);
        else {
          var er = new Error((d && d.error) || 'تم رفض الدخول');
          er.code = (d && d.code) || '';        /* not_registered / already / … */
          reject(er);
        }
      }
      var t = setTimeout(function () { fin(new Error('انتهت مهلة الاتصال — راجع الإنترنت أو الرابط')); }, 20000);
      window[cb] = function (d) { fin(null, d); };
      sc.onerror = function () { fin(new Error('تعذّر الوصول إلى الخادم')); };
      sc.src = base + (base.indexOf('?') < 0 ? '?' : '&') + qs + '&callback=' + cb + '&_=' + Date.now();
      document.head.appendChild(sc);
    });
  }

  function setGoogle(data) {
    var s = {
      user: data.email, email: data.email, grade: Number(data.grade),
      label: data.label || ('صف ' + data.grade), token: data.token, exp: data.exp,
      admin: (data.admin === true || data.admin === 1 || data.admin === '1' ||
        (data.admin === undefined ? Number(data.grade) === 0 : false)),
      via: 'google', at: new Date().toISOString()
    };
    set(s);
    return s;
  }

  function set(sess) {
    try {
      localStorage.setItem(KEY, JSON.stringify(sess));
      sessionStorage.setItem(KEY, JSON.stringify(sess));
    } catch (e) {}
  }
  function clear() {
    try {
      localStorage.removeItem(KEY);
      sessionStorage.removeItem(KEY);
    } catch (e) {}
  }

  window.LOCORG_AUTH = {
    users: USERS, grades: GRADES, allowed: allowed, check: check,
    get: get,
    passOf: passOf, set: set, clear: clear, pinned: PINNED,
    googleMode: googleMode, clientId: clientId, token: token, email: email,
    remoteLogin: remoteLogin, requestAccess: requestAccess, usesSheet: function () { return !!String(CFG.api || '').trim(); },
    viaGoogle: viaGoogle, setGoogle: setGoogle,
    loginUrl: 'login.html'
  };
})();
