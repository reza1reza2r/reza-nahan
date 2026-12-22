(function () {
  'use strict';
  var D = window.__BK_SUB__ || {};
  var html = document.documentElement;
  var LS_THEME = 'reza_sub_theme';
  var LS_LANG = 'reza_sub_lang';

  var I18N = {
    fa: {
      subtitle: 'پنل اشتراک',
      tabAccount: 'اطلاعات حساب',
      tabConfigs: 'کانفیگ‌ها',
      copyLink: 'کپی لینک اشتراک',
      qrSub: 'QR اشتراک',
      daysLeft: 'زمان باقی‌مانده',
      remainingVol: 'حجم باقی‌مانده',
      usedTotal: 'مصرف کل',
      quotaTotal: 'حجم کل',
      accountStatus: 'وضعیت حساب',
      configCount: 'تعداد کانفیگ',
      createdAt: 'تاریخ ساخت',
      lastConn: 'آخرین اتصال',
      uuidLabel: 'UUID',
      protocols: 'پروتکل‌ها',
      unlimited: 'نامحدود',
      days: 'روز',
      dayOne: 'روز',
      gb: 'گیگابایت',
      mb: 'مگابایت',
      kb: 'کیلوبایت',
      bytes: 'بایت',
      configs: 'کانفیگ',
      configOne: 'کانفیگ',
      active: 'فعال',
      disabled: 'غیرفعال',
      expired: 'منقضی',
      unknown: 'نامشخص',
      usageTitle: 'خلاصهٔ مصرف',
      usageSub: 'مصرف واقعی ثبت‌شده در پایگاه‌دادهٔ D1',
      today: 'امروز',
      barTotalLabel: 'مصرف کل نسبت به حجم کل',
      barDailyLabel: 'مصرف امروز نسبت به سقف روزانه',
      configsTitle: 'کانفیگ‌ها',
      configsSub: 'برای کپی هر کانفیگ یا دیدن QR آن، از دکمه‌های کنارش استفاده کنید.',
      fmtBase64Name: 'Base64 / v2rayNG',
      fmtCopied: 'لینک {fmt} کپی شد',
      noConfigs: 'کانفیگی برای نمایش نیست',
      noConfigsBody: 'هنوز هیچ کانفیگی برای این اشتراک ساخته نشده است.',
      copyConfig: 'کپی کانفیگ',
      showQr: 'نمایش QR',
      copyUuid: 'کپی UUID',
      qrSubTitle: 'QR اشتراک',
      qrScan: 'با دوربین گوشی یا اپ VPN اسکن کن',
      close: 'بستن',
      copy: 'کپی',
      copyDone: 'لینک اشتراک کپی شد',
      configCopied: 'کانفیگ کپی شد',
      uuidCopied: 'UUID کپی شد',
      copyFail: 'کپی نشد؛ به‌صورت دستی انتخاب کن',
      qrFail: 'ساخت QR ممکن نشد',
      ariaTheme: 'تغییر تم',
      ariaLang: 'تغییر زبان'
    },
    en: {
      subtitle: 'Subscription Panel',
      tabAccount: 'Account Info',
      tabConfigs: 'Configs',
      copyLink: 'Copy Sub Link',
      qrSub: 'Sub QR',
      daysLeft: 'Time Remaining',
      remainingVol: 'Remaining Volume',
      usedTotal: 'Total Used',
      quotaTotal: 'Total Volume',
      accountStatus: 'Account Status',
      configCount: 'Configs',
      createdAt: 'Created',
      lastConn: 'Last Connection',
      uuidLabel: 'UUID',
      protocols: 'Protocols',
      unlimited: 'Unlimited',
      days: 'days',
      dayOne: 'day',
      gb: 'GB',
      mb: 'MB',
      kb: 'KB',
      bytes: 'B',
      configs: 'configs',
      configOne: 'config',
      active: 'Active',
      disabled: 'Disabled',
      expired: 'Expired',
      unknown: 'Unknown',
      usageTitle: 'Usage Summary',
      usageSub: 'Real usage recorded in the D1 database',
      today: 'Today',
      barTotalLabel: 'Total used vs total volume',
      barDailyLabel: "Today's usage vs daily limit",
      configsTitle: 'Configs',
      configsSub: 'Use the buttons next to each config to copy it or show its QR code.',
      fmtBase64Name: 'Base64 / v2rayNG',
      fmtCopied: '{fmt} link copied',
      noConfigs: 'No configs to show',
      noConfigsBody: 'No configs have been generated for this subscription yet.',
      copyConfig: 'Copy config',
      showQr: 'Show QR',
      copyUuid: 'Copy UUID',
      qrSubTitle: 'Subscription QR',
      qrScan: 'Scan with your phone camera or VPN app',
      close: 'Close',
      copy: 'Copy',
      copyDone: 'Subscription link copied',
      configCopied: 'Config copied',
      uuidCopied: 'UUID copied',
      copyFail: 'Copy failed; select it manually',
      qrFail: 'Could not generate QR',
      ariaTheme: 'Toggle theme',
      ariaLang: 'Toggle language'
    }
  };

  var state = { lang: 'fa', theme: 'dark', view: 'account', qrText: '', qrCopyMsg: '', lastFocus: null, toastTimer: 0 };

  function $(id) { return document.getElementById(id); }
  function qs(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }
  function T(key) { var l = I18N[state.lang] || I18N.fa; return (l[key] !== undefined ? l[key] : (I18N.fa[key] !== undefined ? I18N.fa[key] : key)); }
  function lsSet(k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} }

  function fmtNum(n) {
    var v = Number(n);
    if (!isFinite(v)) return '—';
    try { return new Intl.NumberFormat(state.lang === 'fa' ? 'fa-IR' : 'en-US', { maximumFractionDigits: 2 }).format(v); }
    catch (e) { return String(v); }
  }
  function fmtInt(n) {
    var v = Number(n);
    if (!isFinite(v)) return '—';
    try { return new Intl.NumberFormat(state.lang === 'fa' ? 'fa-IR' : 'en-US', { maximumFractionDigits: 0 }).format(v); }
    catch (e) { return String(v); }
  }
  function fmtDate(value) {
    if (!value) return '—';
    var d = new Date(value);
    if (isNaN(d.getTime())) return '—';
    try {
      if (state.lang === 'fa') {
        if (typeof Intl !== 'undefined' && Intl.DateTimeFormat) {
          return new Intl.DateTimeFormat('fa-IR-u-ca-persian', { day: 'numeric', month: 'long', year: 'numeric' }).format(d);
        }
      }
      return new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'short', year: 'numeric' }).format(d);
    } catch (e) {
      try {
        if (typeof Intl !== 'undefined' && Intl.DateTimeFormat) {
          return new Intl.DateTimeFormat('fa-IR', { day: 'numeric', month: 'long', year: 'numeric' }).format(d);
        }
        return d.toDateString();
      } catch (e2) { return '—'; }
    }
  }
  function fmtBytes(b) {
    var v = Number(b);
    if (!isFinite(v) || v < 0) return '—';
    try {
      if (v >= 1073741824) return fmtNum(v / 1073741824) + ' ' + T('gb');
      if (v >= 1048576) return fmtNum(v / 1048576) + ' ' + T('mb');
      if (v >= 1024) return fmtNum(v / 1024) + ' ' + T('kb');
      return fmtInt(v) + ' ' + T('bytes');
    } catch (e) { return String(b); }
  }
  function unit(key, n) {
    if (state.lang === 'fa') return T(key);
    if (Number(n) === 1) return T(key === 'days' ? 'dayOne' : 'configOne');
    return T(key);
  }
  function maskUuid(u) {
    u = String(u || '');
    if (u.length <= 13) return u || '—';
    return u.slice(0, 8) + '…' + u.slice(-4);
  }

  function applyTheme(theme, persist) {
    theme = theme === 'light' ? 'light' : 'dark';
    state.theme = theme;
    html.setAttribute('data-theme', theme);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'light' ? '#f2f6fc' : '#0a0e14');
    if (persist) lsSet(LS_THEME, theme);
  }

  function applyLang(lang, persist) {
    lang = lang === 'en' ? 'en' : 'fa';
    state.lang = lang;
    html.setAttribute('lang', lang);
    html.setAttribute('dir', lang === 'fa' ? 'rtl' : 'ltr');
    html.setAttribute('data-lang', lang);
    var lb = $('langBtn');
    if (lb) lb.textContent = lang === 'fa' ? 'FA' : 'EN';
    qs('[data-i18n]').forEach(function (el) { var k = el.getAttribute('data-i18n'); if (k) el.textContent = T(k); });
    var tb = $('themeBtn'); if (tb) { tb.setAttribute('aria-label', T('ariaTheme')); }
    if (lb) lb.setAttribute('aria-label', T('ariaLang'));
    qs('.cfg-act[data-copy-cfg]').forEach(function (b) { b.setAttribute('aria-label', T('copyConfig')); b.setAttribute('title', T('copyConfig')); });
    qs('.cfg-act[data-qr-cfg]').forEach(function (b) { b.setAttribute('aria-label', T('showQr')); b.setAttribute('title', T('showQr')); });
    var uc = $('uuidCard'); if (uc) { uc.setAttribute('aria-label', T('copyUuid')); uc.setAttribute('title', T('copyUuid')); }
    var cs2 = $('copySubBtn2'); if (cs2) { cs2.setAttribute('aria-label', T('copyLink')); cs2.setAttribute('title', T('copyLink')); }
    var qs2 = $('qrSubBtn2'); if (qs2) { qs2.setAttribute('aria-label', T('qrSub')); qs2.setAttribute('title', T('qrSub')); }
    var qc = $('qrClose'); if (qc) qc.setAttribute('aria-label', T('close'));
    if (persist) lsSet(LS_LANG, lang);
    renderAll();
  }

  function setStat(k, txt, isFa, opts) {
    qs('[data-stat="' + k + '"]').forEach(function (el) {
      el.textContent = String(txt);
      if (opts && opts.dir) el.setAttribute('dir', opts.dir);
      else if (k !== 'uuid' && k !== 'protocols') el.setAttribute('dir', isFa ? 'rtl' : 'ltr');
      if (opts && opts.empty !== undefined) el.classList.toggle('empty', !!opts.empty);
      if (opts && opts.cls) el.classList.toggle(opts.cls, !!opts.on);
      if (opts && opts.title !== undefined) el.setAttribute('title', opts.title);
    });
  }

  function renderAll() {
    try {
      var u = D.user || {};
      var configs = Array.isArray(D.configs) ? D.configs : [];
      var n = configs.length;
      var isFa = state.lang === 'fa';

      var daysVal = null;
      if (u.expiresAt) { var et = Date.parse(u.expiresAt); if (isFinite(et)) daysVal = Math.max(0, Math.ceil((et - Date.now()) / 86400000)); }
      var daysTxt = u.expiresAt ? (daysVal === null ? '—' : (fmtNum(Math.max(1, daysVal)) + ' ' + unit('days', Math.max(1, daysVal)))) : T('unlimited');

      var quotaBytes = Number(u.quotaBytes) || 0;
      var usedBytes = Math.max(0, Number(u.usedBytes) || 0);
      var usedTodayBytes = Math.max(0, Number(u.usedTodayBytes) || 0);
      var dailyQuotaBytes = Number(u.dailyQuotaBytes) || 0;
      var remainingBytes = null;
      if (quotaBytes > 0) remainingBytes = Math.max(0, quotaBytes - usedBytes);

      var quotaTxt = quotaBytes > 0 ? fmtBytes(quotaBytes) : T('unlimited');
      var remainingTxt = remainingBytes === null ? T('unlimited') : fmtBytes(remainingBytes);
      var usedTxt = fmtBytes(usedBytes);

      var stKey = u.status === 'active' ? 'active' : u.status === 'expired' ? 'expired' : u.status === 'disabled' ? 'disabled' : 'unknown';
      var statusTxt = T(stKey);
      var countTxt = fmtInt(n) + ' ' + unit('configs', n);
      var createdTxt = u.createdAt ? fmtDate(u.createdAt) : '—';
      var lastTxt = u.lastDay ? fmtDate(String(u.lastDay) + 'T00:00:00Z') : '—';

      var protosAll = (D.protocols && Array.isArray(D.protocols.list)) ? D.protocols.list.slice() : [];
      if (!protosAll.length) {
        var counts = {};
        configs.forEach(function (c) { if (c && c.proto) counts[c.proto] = (counts[c.proto] || 0) + 1; });
        protosAll = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; });
      }
      var protoSummary = protosAll.length
        ? (protosAll.length > 3 ? (protosAll.slice(0, 3).join(' · ') + ' +' + fmtInt(protosAll.length - 3)) : protosAll.join(' · '))
        : '—';
      var protosTxt = (D.protocols && (isFa ? D.protocols.summaryFa : D.protocols.summaryEn)) || protoSummary;
      var protosTitle = protosAll.length ? protosAll.join(' · ') : '—';

      setStat('days', daysTxt, isFa);
      setStat('remaining', remainingTxt, isFa);
      setStat('used', usedTxt, isFa);
      setStat('quota', quotaTxt, isFa);
      setStat('status', statusTxt, isFa);
      setStat('configs', countTxt, isFa);
      setStat('created', createdTxt, isFa, { empty: createdTxt === '—' });
      setStat('last', lastTxt, isFa, { empty: lastTxt === '—' });
      setStat('uuid', maskUuid(u.uuid), isFa, { dir: 'ltr' });
      setStat('protocols', protosTxt, isFa, { dir: 'ltr', cls: 'sm', on: protosTxt.length > 11, title: protosTitle });

      var st = $('statusText'); if (st) st.textContent = statusTxt;
      var sp = $('statusPill'); if (sp) { sp.classList.remove('active', 'disabled', 'expired'); sp.classList.add(stKey === 'active' ? 'active' : (stKey === 'expired' ? 'expired' : 'disabled')); }
      var cp = $('countPill'); if (cp) cp.textContent = countTxt;
      var ep = $('expiryPill'); if (ep) ep.textContent = daysTxt;
      var ccp = $('cfgCountPill'); if (ccp) ccp.textContent = countTxt;
      var sl = $('subLinkText'); if (sl) sl.textContent = D.subUrl || '';

      var badge = document.querySelector('[data-bar="todayBadge"]');
      if (badge) badge.textContent = T('today') + ' · ' + fmtBytes(usedTodayBytes);

      var totalFill = $('barTotalFill');
      var totalPct = document.querySelector('[data-bar="totalPct"]');
      var totalMeta = document.querySelector('[data-bar="totalMeta"]');
      if (quotaBytes > 0) {
        var pct = Math.min(100, Math.max(0, (usedBytes / quotaBytes) * 100));
        if (totalFill) { totalFill.style.width = pct.toFixed(1) + '%'; totalFill.className = 'bar-fill' + (pct > 90 ? ' bad' : (pct > 75 ? ' warn' : '')); }
        if (totalPct) totalPct.textContent = fmtNum(pct.toFixed(1)) + (isFa ? '٪' : '%');
        if (totalMeta) totalMeta.textContent = fmtBytes(usedBytes) + ' / ' + fmtBytes(quotaBytes);
      } else {
        if (totalFill) { totalFill.style.width = '100%'; totalFill.className = 'bar-fill full'; }
        if (totalPct) totalPct.textContent = T('unlimited');
        if (totalMeta) totalMeta.textContent = fmtBytes(usedBytes) + ' / ∞';
      }

      var dailyFill = $('barDailyFill');
      var dailyPct = document.querySelector('[data-bar="dailyPct"]');
      var dailyMeta = document.querySelector('[data-bar="dailyMeta"]');
      if (dailyQuotaBytes > 0) {
        var dpct = Math.min(100, Math.max(0, (usedTodayBytes / dailyQuotaBytes) * 100));
        if (dailyFill) { dailyFill.style.width = dpct.toFixed(1) + '%'; dailyFill.className = 'bar-fill' + (dpct > 90 ? ' bad' : (dpct > 75 ? ' warn' : '')); }
        if (dailyPct) dailyPct.textContent = fmtNum(dpct.toFixed(1)) + (isFa ? '٪' : '%');
        if (dailyMeta) dailyMeta.textContent = fmtBytes(usedTodayBytes) + ' / ' + fmtBytes(dailyQuotaBytes);
      } else {
        if (dailyFill) { dailyFill.style.width = '100%'; dailyFill.className = 'bar-fill full'; }
        if (dailyPct) dailyPct.textContent = T('unlimited');
        if (dailyMeta) dailyMeta.textContent = fmtBytes(usedTodayBytes) + ' / ∞';
      }

      document.title = (D.brand || 'REZA PANEL') + ' · ' + T('subtitle');
    } catch (e) {}
  }

  function setView(name) {
    state.view = name === 'configs' ? 'configs' : 'account';
    qs('.tab').forEach(function (b) {
      var on = b.getAttribute('data-view') === state.view;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    var vAcc = $('viewAccount'), vCfg = $('viewConfigs');
    if (vAcc) vAcc.hidden = state.view !== 'account';
    if (vCfg) vCfg.hidden = state.view !== 'configs';
    var activeView = state.view === 'configs' ? vCfg : vAcc;
    if (activeView) {
      activeView.classList.remove('view-in');
      void activeView.offsetWidth;
      activeView.classList.add('view-in');
    }
    try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { window.scrollTo(0, 0); }
  }

  function showToast(msg) {
    var el = $('toast'); var tx = $('toastText');
    if (!el || !tx) return;
    tx.textContent = msg || '';
    el.classList.add('show');
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2100);
  }

  function copyText(text, okMsg) {
    if (!text) return;
    function done() { showToast(okMsg || T('copyDone')); }
    function fallback() {
      try {
        var ta = document.createElement('textarea');
        ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.top = '-1000px'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, text.length);
        var ok = document.execCommand('copy');
        document.body.removeChild(ta);
        if (ok) done(); else showToast(T('copyFail'));
      } catch (e) { showToast(T('copyFail')); }
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else { fallback(); }
  }

  function drawQr(text) {
    var cv = $('qrCanvas');
    if (!cv) return false;
    try {
      if (typeof window.qrcode !== 'function') return false;
      var qr = window.qrcode(0, 'M');
      qr.addData(text);
      qr.make();
      var n = qr.getModuleCount();
      var scale = 6, pad = 4 * scale, size = n * scale + pad * 2;
      cv.width = size; cv.height = size;
      var ctx = cv.getContext('2d');
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, size, size);
      ctx.fillStyle = '#07101f';
      for (var r = 0; r < n; r++) {
        for (var c = 0; c < n; c++) {
          if (qr.isDark(r, c)) ctx.fillRect(pad + c * scale, pad + r * scale, scale, scale);
        }
      }
      return true;
    } catch (e) { return false; }
  }

  function openQr(text, title, desc, copyMsg) {
    if (!text) return;
    state.qrText = text;
    state.qrCopyMsg = copyMsg || T('copyDone');
    state.lastFocus = document.activeElement;
    var qt = $('qrTitle'); if (qt) qt.textContent = title || T('qrSubTitle');
    var qd = $('qrDesc'); if (qd) qd.textContent = desc || T('qrScan');
    var qu = $('qrUrl'); if (qu) qu.textContent = text;
    if (!drawQr(text)) showToast(T('qrFail'));
    var modal = $('qrModal');
    if (modal) modal.hidden = false;
    document.body.classList.add('modal-open');
    setTimeout(function () { var b = $('qrClose'); if (b) { try { b.focus(); } catch (e) {} } }, 40);
  }
  function closeQr() {
    var modal = $('qrModal');
    if (modal) modal.hidden = true;
    document.body.classList.remove('modal-open');
    state.qrText = '';
    if (state.lastFocus && state.lastFocus.focus) { try { state.lastFocus.focus(); } catch (e) {} }
  }

  function init() {
    state.theme = html.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    state.lang = html.getAttribute('data-lang') === 'en' ? 'en' : 'fa';

    var themeBtn = $('themeBtn');
    if (themeBtn) themeBtn.addEventListener('click', function () { applyTheme(state.theme === 'dark' ? 'light' : 'dark', true); });
    var langBtn = $('langBtn');
    if (langBtn) langBtn.addEventListener('click', function () { applyLang(state.lang === 'fa' ? 'en' : 'fa', true); });

    qs('.tab').forEach(function (tab) { tab.addEventListener('click', function () { setView(tab.getAttribute('data-view')); }); });

    var cs = $('copySubBtn'); if (cs) cs.addEventListener('click', function () { copyText(D.subUrl, T('copyDone')); });
    var cs2 = $('copySubBtn2'); if (cs2) cs2.addEventListener('click', function () { copyText(D.subUrl, T('copyDone')); });
    var qsub = $('qrSubBtn'); if (qsub) qsub.addEventListener('click', function () { openQr(D.subUrl, T('qrSubTitle'), T('qrScan'), T('copyDone')); });
    var qsub2 = $('qrSubBtn2'); if (qsub2) qsub2.addEventListener('click', function () { openQr(D.subUrl, T('qrSubTitle'), T('qrScan'), T('copyDone')); });

    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var copyBtn = t.closest('[data-copy-cfg]');
      if (copyBtn) {
        var i = Number(copyBtn.getAttribute('data-copy-cfg'));
        var cfg = (D.configs || [])[i];
        if (cfg) copyText(cfg.uri, T('configCopied'));
        return;
      }
      var qrBtn = t.closest('[data-qr-cfg]');
      if (qrBtn) {
        var j = Number(qrBtn.getAttribute('data-qr-cfg'));
        var c = (D.configs || [])[j];
        if (c) openQr(c.uri, c.name || ('Config ' + (j + 1)), T('qrScan'), T('configCopied'));
        return;
      }
      var uuidBtn = t.closest('[data-copy-uuid]');
      if (uuidBtn && D.user && D.user.uuid) { copyText(D.user.uuid, T('uuidCopied')); return; }
      var fmtBtn = t.closest('[data-fmt]');
      if (fmtBtn) {
        var fk = fmtBtn.getAttribute('data-fmt');
        var url = D.formats && D.formats[fk];
        if (url) {
          var label = fmtBtn.querySelector('.fmt-kicker');
          copyText(url, T('fmtCopied').replace('{fmt}', label ? label.textContent : fk));
        }
      }
    });

    var qc = $('qrClose'); if (qc) qc.addEventListener('click', closeQr);
    var qcb = $('qrCloseBtn'); if (qcb) qcb.addEventListener('click', closeQr);
    var qbk = $('qrBackdrop'); if (qbk) qbk.addEventListener('click', closeQr);
    var qcp = $('qrCopyBtn'); if (qcp) qcp.addEventListener('click', function () { if (state.qrText) copyText(state.qrText, state.qrCopyMsg || T('copyDone')); });
    document.addEventListener('keydown', function (e) {
      if ((e.key === 'Escape' || e.keyCode === 27)) { var m = $('qrModal'); if (m && !m.hidden) closeQr(); }
    });

    applyTheme(state.theme, false);
    applyLang(state.lang, false);
    setView('account');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
