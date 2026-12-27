/* АптекаМаркет — общие UI-хелперы: иконки, логотип, иллюстрации, тосты, модалки, графики, шапка магазина */
(function () {
  'use strict';
  const PM = window.PM;

  /* ================= Icons ================= */
  const ICONS = {
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/>',
    cart: '<circle cx="9" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/><path d="M3 4h2.2l2.3 11.2a1.5 1.5 0 0 0 1.5 1.2h7.9a1.5 1.5 0 0 0 1.5-1.2L20 8H6.1"/>',
    heart: '<path d="M12 20.3S4.8 16 4.8 10.2A4.2 4.2 0 0 1 12 7.4a4.2 4.2 0 0 1 7.2 2.8c0 5.8-7.2 10.1-7.2 10.1Z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.8a3.6 3.6 0 0 1 0 7"/><path d="M18.2 14.4a6 6 0 0 1 3.3 5.6"/>',
    pill: '<rect x="2.2" y="8" width="19.6" height="8" rx="4" transform="rotate(-45 12 12)"/><path d="M9.2 9.2 14.8 14.8"/>',
    truck: '<path d="M2.5 6.5h10.5v9.5H2.5z"/><path d="M13 10h3.6l3 3v3H13z"/><circle cx="6.2" cy="17.6" r="1.7"/><circle cx="16.6" cy="17.6" r="1.7"/>',
    shield: '<path d="M12 3 5 6v5.5c0 4.4 2.9 7.6 7 9.5 4.1-1.9 7-5.1 7-9.5V6Z"/><path d="m9 12 2.2 2.2L15.2 10"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    mapPin: '<path d="M12 21s6.5-5.7 6.5-11a6.5 6.5 0 1 0-13 0c0 5.3 6.5 11 6.5 11Z"/><circle cx="12" cy="10" r="2.3"/>',
    headset: '<path d="M4 13v-1a8 8 0 0 1 16 0v1"/><rect x="3" y="13" width="4" height="6" rx="2"/><rect x="17" y="13" width="4" height="6" rx="2"/><path d="M19 19a3 3 0 0 1-3 3h-3"/>',
    home: '<path d="m3 11 9-7.5L21 11"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-5.5h4V20"/>',
    box: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9Z"/><path d="m4 7.5 8 4.5 8-4.5"/><path d="M12 12v9"/>',
    tag: '<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8Z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
    chart: '<path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M21 20H3"/>',
    trendUp: '<path d="m3 17 6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
    star: '<path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9Z"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3h.1a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9v.1a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/>',
    store: '<path d="M3 9.5 4.5 4h15L21 9.5"/><path d="M4 9.5h16V20H4z"/><path d="M4 9.5a3 3 0 0 0 5.3 2 3 3 0 0 0 5.4 0 3 3 0 0 0 5.3-2"/><path d="M9.5 20v-5h5v5"/>',
    card: '<rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="M2.5 10h19"/><path d="M6 15h4"/>',
    megaphone: '<path d="m3 11 14-6v14L3 13Z"/><path d="M3 11v2a1.5 1.5 0 0 0 1.5 1.5H6L7.5 19h3L9 14.5"/><path d="M20 9.5a3 3 0 0 1 0 5"/>',
    lifebuoy: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="m5.6 5.6 3.6 3.6"/><path d="m14.8 14.8 3.6 3.6"/><path d="m18.4 5.6-3.6 3.6"/><path d="m9.2 14.8-3.6 3.6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    trash: '<path d="M4 7h16"/><path d="M9 7V4.5h6V7"/><path d="M6.5 7 7.5 20h9l1-13"/><path d="M10 11v5.5M14 11v5.5"/>',
    arrowRight: '<path d="M4 12h15"/><path d="m13 6 6 6-6 6"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    chevronDown: '<path d="m6 9 6 6 6-6"/>',
    chevronLeft: '<path d="m14 6-6 6 6 6"/>',
    chevronRight: '<path d="m9 6 6 6-6 6"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16Z"/><path d="m13.5 6.5 4 4"/>',
    bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15Z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
    filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
    phone: '<path d="M5.5 3.5h3l1.5 4-2 1.5a12 12 0 0 0 6.5 6.5l1.5-2 4 1.5v3a2 2 0 0 1-2 2A16 16 0 0 1 3.5 5.5a2 2 0 0 1 2-2Z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/>',
    grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>',
    wallet: '<path d="M3.5 7.5A2.5 2.5 0 0 1 6 5h11v3"/><rect x="3.5" y="8" width="17" height="12" rx="3"/><path d="M16.5 14h1.5"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    refresh: '<path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 4v4h-4"/>',
    send: '<path d="m21 3-9.5 18-2.5-7.5L2 11Z"/><path d="M21 3 9 13.5"/>',
    award: '<circle cx="12" cy="9" r="5.5"/><path d="m8.5 13.5-1 7L12 18l4.5 2.5-1-7"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><circle cx="12" cy="7.5" r=".7" fill="currentColor"/>',
    sparkles: '<path d="m12 3 1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8Z"/><path d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8Z"/>',
    logout: '<path d="M10 4H5v16h5"/><path d="M14 8l4 4-4 4"/><path d="M18 12H9"/>',
    save: '<path d="M5 4h11l4 4v12H5Z"/><path d="M8 4v5h7V4"/><rect x="8" y="13" width="8" height="7"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/>',
    download: '<path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/>',
    thermometer: '<path d="M14 14.8V5a2 2 0 0 0-4 0v9.8a4 4 0 1 0 4 0Z"/><path d="M12 9v8"/>',
    leaf: '<path d="M20 4C10 4 4 9 4 17c0 1.5.3 2.5.8 3C7 15 11 12 15 10c-4 3-7 6-9 10 9 1 14-5 14-16Z"/>',
    moon: '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z"/>',
    drop: '<path d="M12 3s6 6.3 6 10.5a6 6 0 0 1-12 0C6 9.3 12 3 12 3Z"/>'
  };

  function icon(name, cls) {
    return '<svg class="ic ' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
  }

  function logo(size) {
    size = size || 42;
    return '<svg class="logo-mark" width="' + size + '" height="' + size + '" viewBox="0 0 48 48" aria-hidden="true">' +
      '<rect width="48" height="48" rx="14" fill="#0c9a4a"/>' +
      '<rect x="4" y="4" width="40" height="40" rx="11" fill="#00843c"/>' +
      '<circle cx="12" cy="12" r="10" fill="rgba(255,255,255,.12)"/>' +
      '<path d="M20.5 11h7v9.5H37v7h-9.5V37h-7v-9.5H11v-7h9.5Z" fill="#fff"/>' +
      '</svg>';
  }

  /* ================= Product illustrations ================= */
  const ART = {
    capsule: '<g transform="rotate(-26 100 70)"><rect x="46" y="48" width="108" height="44" rx="22" fill="var(--art)"/><path d="M100 48h32a22 22 0 0 1 0 44h-32Z" fill="rgba(255,255,255,.82)"/><rect x="62" y="57" width="32" height="7" rx="3.5" fill="rgba(255,255,255,.45)"/><rect x="108" y="57" width="26" height="7" rx="3.5" fill="rgba(255,255,255,.9)" opacity=".35"/></g><circle cx="36" cy="112" r="7" fill="rgba(255,255,255,.7)"/><circle cx="166" cy="30" r="5" fill="rgba(255,255,255,.65)"/>',
    blister: '<g transform="rotate(-8 100 70)"><rect x="42" y="32" width="116" height="76" rx="15" fill="rgba(255,255,255,.86)"/><g fill="var(--art)"><rect x="52" y="42" width="26" height="23" rx="9"/><rect x="87" y="42" width="26" height="23" rx="9"/><rect x="122" y="42" width="26" height="23" rx="9"/><rect x="52" y="75" width="26" height="23" rx="9"/><rect x="87" y="75" width="26" height="23" rx="9"/><rect x="122" y="75" width="26" height="23" rx="9"/></g><g fill="rgba(255,255,255,.45)"><rect x="57" y="46" width="10" height="4" rx="2"/><rect x="92" y="46" width="10" height="4" rx="2"/><rect x="127" y="46" width="10" height="4" rx="2"/><rect x="57" y="79" width="10" height="4" rx="2"/><rect x="92" y="79" width="10" height="4" rx="2"/><rect x="127" y="79" width="10" height="4" rx="2"/></g></g>',
    bottle: '<rect x="85" y="12" width="30" height="17" rx="5" fill="var(--art)"/><rect x="79" y="27" width="42" height="11" rx="4" fill="var(--art)" opacity=".55"/><rect x="62" y="38" width="76" height="88" rx="18" fill="var(--art)"/><rect x="74" y="62" width="52" height="40" rx="9" fill="rgba(255,255,255,.88)"/><path d="M100 70v24M88 82h24" stroke="var(--art)" stroke-width="7" stroke-linecap="round"/><rect x="70" y="46" width="8" height="30" rx="4" fill="rgba(255,255,255,.25)"/>',
    box: '<rect x="46" y="32" width="108" height="78" rx="11" fill="var(--art)"/><path d="M57 32h86a11 11 0 0 1 11 11v10H46V43a11 11 0 0 1 11-11Z" fill="rgba(255,255,255,.32)"/><rect x="56" y="66" width="50" height="9" rx="4.5" fill="rgba(255,255,255,.88)"/><rect x="56" y="81" width="34" height="7" rx="3.5" fill="rgba(255,255,255,.55)"/><circle cx="133" cy="82" r="17" fill="rgba(255,255,255,.9)"/><path d="M133 72v20M123 82h20" stroke="var(--art)" stroke-width="6.5" stroke-linecap="round"/>',
    tube: '<g transform="rotate(-16 100 70)"><rect x="66" y="34" width="68" height="76" rx="12" fill="var(--art)"/><path d="M68 100h64l-8 14H76Z" fill="var(--art)" opacity=".72"/><rect x="80" y="24" width="40" height="13" rx="6" fill="rgba(255,255,255,.9)"/><rect x="78" y="56" width="44" height="34" rx="9" fill="rgba(255,255,255,.9)"/><path d="M100 63v20M90 73h20" stroke="var(--art)" stroke-width="5.5" stroke-linecap="round"/></g>',
    spray: '<rect x="78" y="46" width="48" height="80" rx="15" fill="var(--art)"/><rect x="89" y="22" width="26" height="28" rx="7" fill="var(--art)" opacity=".62"/><rect x="96" y="13" width="30" height="11" rx="5" fill="var(--art)"/><rect x="86" y="68" width="32" height="34" rx="8" fill="rgba(255,255,255,.9)"/><path d="M102 75v20M92 85h20" stroke="var(--art)" stroke-width="5" stroke-linecap="round"/><g fill="var(--art)" opacity=".38"><circle cx="52" cy="18" r="4.5"/><circle cx="38" cy="30" r="3.5"/><circle cx="56" cy="34" r="2.8"/><circle cx="26" cy="22" r="2.2"/></g>',
    jar: '<rect x="52" y="34" width="96" height="28" rx="11" fill="var(--art)" opacity=".72"/><rect x="58" y="52" width="84" height="72" rx="20" fill="var(--art)"/><rect x="74" y="70" width="52" height="36" rx="9" fill="rgba(255,255,255,.9)"/><path d="M100 77v22M89 88h22" stroke="var(--art)" stroke-width="5.5" stroke-linecap="round"/><rect x="67" y="60" width="8" height="30" rx="4" fill="rgba(255,255,255,.25)"/>'
  };

  function art(p) {
    return '<div class="prod-art tint-' + (p.tint || 'mint') + '"><svg viewBox="0 0 200 140" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' + (ART[p.art] || ART.box) + '</svg></div>';
  }

  /* ================= Small UI helpers ================= */
  function stars(rating) {
    let html = '<span class="stars">';
    const r = Math.round(Number(rating) || 0);
    for (let i = 1; i <= 5; i++) html += icon('star', i <= r ? '' : 'off');
    return html + '</span>';
  }
  function statusBadge(status) {
    const s = PM.STATUSES[status] || { label: status, cls: 'badge-gray' };
    return '<span class="badge ' + s.cls + '"><i class="dot"></i>' + s.label + '</span>';
  }
  function initials(name) {
    const STOP = ['ООО', 'АО', 'ИП', 'ЗАО', 'ПАО'];
    const words = String(name || '').replace(/[«»"']/g, ' ').split(/\s+/).filter(Boolean);
    if (words.length > 1 && STOP.indexOf(words[0].toUpperCase()) !== -1) words.shift();
    return (words.slice(0, 2).map(function (w) { return w.charAt(0).toUpperCase(); }).join('')) || '?';
  }
  function plural(n, forms) {
    const a = Math.abs(n) % 100, b = a % 10;
    if (a > 10 && a < 20) return forms[2];
    if (b > 1 && b < 5) return forms[1];
    if (b === 1) return forms[0];
    return forms[2];
  }

  /* ================= Toasts ================= */
  function toast(message, type) {
    let wrap = document.querySelector('.toast-wrap');
    if (!wrap) { wrap = document.createElement('div'); wrap.className = 'toast-wrap'; document.body.appendChild(wrap); }
    const el = document.createElement('div');
    el.className = 'toast ' + (type || 'success');
    el.innerHTML = icon(type === 'error' ? 'info' : 'check') + '<span>' + PM.esc(message) + '</span>';
    wrap.appendChild(el);
    setTimeout(function () { el.classList.add('out'); setTimeout(function () { el.remove(); }, 260); }, 2600);
  }

  /* ================= Modal ================= */
  let escHandler = null;
  function closeModal() {
    const m = document.getElementById('pmModal');
    if (m) m.remove();
    if (escHandler) { document.removeEventListener('keydown', escHandler); escHandler = null; }
  }
  function openModal(opts) {
    closeModal();
    const wrap = document.createElement('div');
    wrap.className = 'modal-backdrop';
    wrap.id = 'pmModal';
    wrap.innerHTML = '<div class="modal' + (opts.wide ? ' wide' : '') + '" role="dialog" aria-modal="true">' +
      '<div class="modal-head"><h3 class="modal-title">' + (opts.title || '') + '</h3><button class="modal-x" type="button" data-modal-close aria-label="Закрыть">' + icon('x') + '</button></div>' +
      '<div class="modal-body">' + (opts.body || '') + (opts.footer ? '<div class="modal-foot">' + opts.footer + '</div>' : '') + '</div>' +
      '</div>';
    document.body.appendChild(wrap);
    wrap.addEventListener('mousedown', function (e) { if (e.target === wrap) closeModal(); });
    wrap.addEventListener('click', function (e) { if (e.target.closest('[data-modal-close]')) closeModal(); });
    escHandler = function (e) { if (e.key === 'Escape') closeModal(); };
    document.addEventListener('keydown', escHandler);
    if (opts.onOpen) opts.onOpen(wrap);
    return wrap;
  }
  function confirmDialog(opts) {
    return new Promise(function (resolve) {
      let done = false;
      const finish = function (v) { if (done) return; done = true; closeModal(); resolve(v); };
      openModal({
        title: opts.title || 'Подтвердите действие',
        body: '<p class="muted" style="font-size:14px;line-height:1.6">' + (opts.text || '') + '</p>',
        footer: '<button class="btn btn-outline" type="button" data-confirm-no>Отмена</button><button class="btn ' + (opts.danger ? 'btn-danger' : 'btn-primary') + '" type="button" data-confirm-yes>' + (opts.confirmText || 'Подтвердить') + '</button>',
        onOpen: function (wrap) {
          wrap.querySelector('[data-confirm-yes]').addEventListener('click', function () { finish(true); });
          wrap.querySelector('[data-confirm-no]').addEventListener('click', function () { finish(false); });
          wrap.addEventListener('mousedown', function (e) { if (e.target === wrap) finish(false); });
        }
      });
      // Если закрыли крестиком/Escape — считаем как отмену
      const origClose = closeModal;
      const obs = new MutationObserver(function () {
        if (!document.getElementById('pmModal')) { obs.disconnect(); if (!done) { done = true; resolve(false); } }
      });
      obs.observe(document.body, { childList: true });
    });
  }

  /* ================= Charts ================= */
  function fmtChartVal(v) { return Math.abs(v) >= 100 ? PM.fmtNum(v) : (Math.round(v * 10) / 10).toLocaleString('ru-RU', { maximumFractionDigits: 1 }); }

  function smoothPath(pts) {
    if (pts.length < 2) return '';
    let d = 'M' + pts[0].x.toFixed(1) + ' ' + pts[0].y.toFixed(1);
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      const c1x = p1.x + (p2.x - p0.x) / 6, c1y = p1.y + (p2.y - p0.y) / 6;
      const c2x = p2.x - (p3.x - p1.x) / 6, c2y = p2.y - (p3.y - p1.y) / 6;
      d += ' C' + c1x.toFixed(1) + ' ' + c1y.toFixed(1) + ', ' + c2x.toFixed(1) + ' ' + c2y.toFixed(1) + ', ' + p2.x.toFixed(1) + ' ' + p2.y.toFixed(1);
    }
    return d;
  }

  function chartLine(opts) {
    const labels = opts.labels, values = opts.values;
    const W = 640, H = 250, PL = 48, PR = 18, PT = 18, PB = 34;
    const max = Math.max.apply(null, values), min = Math.min.apply(null, values);
    const span = (max - min) || Math.max(1, max);
    const lo = Math.max(0, min - span * 0.45);
    const hi = max + span * 0.15;
    const X = function (i) { return PL + (i * (W - PL - PR) / Math.max(1, values.length - 1)); };
    const Y = function (v) { return PT + (hi - v) / (hi - lo || 1) * (H - PT - PB); };
    const pts = values.map(function (v, i) { return { x: X(i), y: Y(v), v: v, label: labels[i] }; });
    const line = smoothPath(pts);
    const area = line + ' L' + X(values.length - 1).toFixed(1) + ' ' + (H - PB) + ' L' + PL + ' ' + (H - PB) + ' Z';
    const gid = 'lc' + Math.random().toString(36).slice(2, 8);

    let grid = '';
    const ticks = 4;
    for (let g = 0; g <= ticks; g++) {
      const val = lo + (hi - lo) * g / ticks;
      const gy = Y(val);
      grid += '<line x1="' + PL + '" y1="' + gy.toFixed(1) + '" x2="' + (W - PR) + '" y2="' + gy.toFixed(1) + '" stroke="#e3ede7" stroke-dasharray="4 5"/>' +
        '<text x="' + (PL - 10) + '" y="' + (gy + 4).toFixed(1) + '" text-anchor="end" font-size="11" fill="#85958b">' + fmtChartVal(val) + '</text>';
    }

    const step = Math.ceil(labels.length / 7);
    let xl = '';
    pts.forEach(function (pt, i) {
      if (i % step === 0 || i === pts.length - 1) {
        if (i === pts.length - 1 && i % step === 0 && pts.length > 2) return;
        xl += '<text x="' + pt.x.toFixed(1) + '" y="' + (H - 10) + '" text-anchor="middle" font-size="11" fill="#85958b">' + PM.esc(pt.label) + '</text>';
      }
    });

    let dots = '';
    pts.forEach(function (pt) {
      dots += '<circle cx="' + pt.x.toFixed(1) + '" cy="' + pt.y.toFixed(1) + '" r="4.2" fill="#fff" stroke="#0c9a4a" stroke-width="2.6"><title>' + PM.esc(pt.label) + ': ' + fmtChartVal(pt.v) + ' ' + PM.esc(opts.unit || '') + '</title></circle>';
    });

    return '<svg class="line-chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + PM.esc(opts.title || 'График') + '">' +
      '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1cb85a" stop-opacity=".30"/><stop offset="1" stop-color="#1cb85a" stop-opacity="0"/></linearGradient></defs>' +
      grid +
      '<path d="' + area + '" fill="url(#' + gid + ')"/>' +
      '<path d="' + line + '" fill="none" stroke="#0c9a4a" stroke-width="3" stroke-linecap="round"/>' +
      dots + xl +
      '</svg>';
  }

  function colChart(items) {
    const max = Math.max.apply(null, items.map(function (i) { return i.value; }).concat([1]));
    return '<div class="cols">' + items.map(function (it) {
      const h = Math.max(4, Math.round(it.value / max * 100));
      return '<div class="col" title="' + PM.esc(it.label) + ': ' + it.value + '">' +
        '<div class="col-val">' + it.value + '</div>' +
        '<div class="col-track"><div class="col-bar" style="height:' + h + '%"></div></div>' +
        '<div class="col-lab">' + PM.esc(it.label) + '</div></div>';
    }).join('') + '</div>';
  }

  /* ================= Product card ================= */
  function productCard(p) {
    const inCart = PM.cartQty(p.id);
    const fav = PM.isFavorite(p.id);
    const disc = PM.discountPercent(p);
    const out = p.stock <= 0;
    let action;
    if (out) action = '<button class="btn btn-sm p-add" type="button" disabled>Нет в наличии</button>';
    else if (inCart) action = '<div class="qty-ctl" data-qty="' + p.id + '"><button type="button" data-dec="' + p.id + '" aria-label="Уменьшить">' + icon('minus') + '</button><span>' + inCart + '</span><button type="button" data-inc="' + p.id + '" aria-label="Увеличить">' + icon('plus') + '</button></div>';
    else action = '<button class="btn btn-primary btn-sm p-add" type="button" data-add="' + p.id + '">' + icon('cart') + '<span>В корзину</span></button>';

    return '<article class="p-card" data-pid="' + p.id + '">' +
      '<div class="p-art-wrap">' +
        '<a href="product.html?id=' + p.id + '" aria-label="' + PM.esc(p.name) + '">' + art(p) + '</a>' +
        (p.badge ? '<span class="p-badge' + (disc ? ' sale' : '') + '">' + PM.esc(p.badge) + '</span>' : '') +
        '<button class="p-fav' + (fav ? ' active' : '') + '" type="button" data-fav="' + p.id + '" aria-label="В избранное">' + icon('heart') + '</button>' +
      '</div>' +
      '<div class="p-body">' +
        '<a class="p-name" href="product.html?id=' + p.id + '">' + PM.esc(p.name) + '</a>' +
        '<div class="p-sub">' + PM.esc(p.subtitle) + '</div>' +
        '<div class="p-rating">' + icon('star', 'fill') + '<b>' + Number(p.rating || 0).toFixed(1) + '</b><span>· ' + (p.reviews || 0) + ' ' + plural(p.reviews || 0, ['отзыв', 'отзыва', 'отзывов']) + '</span></div>' +
        '<div class="p-foot">' +
          '<div class="p-prices">' + (p.oldPrice > p.price ? '<span class="p-old">' + PM.fmt(p.oldPrice) + '</span>' : '') + '<span class="p-price">' + PM.fmt(p.price) + '</span></div>' +
          action +
        '</div>' +
      '</div>' +
    '</article>';
  }

  /* ================= Storefront header / footer ================= */
  const CITIES = ['Москва', 'Санкт-Петербург', 'Казань', 'Екатеринбург', 'Новосибирск'];

  function buyerHeaderHTML() {
    return '<div class="topbar"><div class="container topbar-in">' +
        '<span class="topbar-note">' + icon('shield') + ' Маркетплейс лекарств в России · только лицензированные аптеки</span>' +
        '<nav class="topbar-links">' +
          '<a href="pharmacy.html">' + icon('store') + ' Кабинет аптеки</a>' +
          '<a href="admin.html">' + icon('settings') + ' Админ-панель</a>' +
        '</nav></div></div>' +
      '<header class="site-header"><div class="container header-in">' +
        '<a class="logo" href="index.html">' + logo(44) +
          '<span class="logo-text"><strong>Аптека<span>Маркет</span></strong><small>маркетплейс лекарств</small></span></a>' +
        '<button class="city-btn" type="button" id="cityBtn" title="Сменить город">' + icon('mapPin') +
          '<span><small>Ваш город</small><b id="cityLabel">' + PM.esc(PM.db.city) + '</b></span>' + icon('chevronDown', 'ic-sm') + '</button>' +
        '<form class="h-search" action="catalog.html" method="get">' + icon('search') +
          '<input name="q" type="search" placeholder="Найти лекарства и товары…" aria-label="Поиск по каталогу" autocomplete="off">' +
          '<button class="btn btn-primary" type="submit">Найти</button></form>' +
        '<nav class="h-actions">' +
          '<a href="favorites.html" class="h-act" title="Избранное"><span class="h-act-ic">' + icon('heart') + '<i class="cnt" data-fav-count hidden>0</i></span><span>Избранное</span></a>' +
          '<a href="cart.html" class="h-act" title="Корзина"><span class="h-act-ic">' + icon('cart') + '<i class="cnt cnt-green" data-cart-count hidden>0</i></span><span>Корзина</span></a>' +
          '<a href="account.html" class="h-act" title="Личный кабинет"><span class="h-act-ic">' + icon('user') + '</span><span>Профиль</span></a>' +
        '</nav>' +
      '</div></header>';
  }

  function bottomNavHTML() {
    const page = document.body.dataset.page || '';
    const item = function (href, key, ic, label, extra) {
      return '<a href="' + href + '" class="' + (page === key ? 'active' : '') + '"><span class="bn-ic">' + icon(ic) + (extra || '') + '</span><span>' + label + '</span></a>';
    };
    return '<nav class="bottom-nav" aria-label="Мобильная навигация">' +
      item('index.html', 'home', 'home', 'Главная') +
      item('catalog.html', 'catalog', 'grid', 'Каталог') +
      item('cart.html', 'cart', 'cart', 'Корзина', '<i class="cnt cnt-green" data-cart-count hidden>0</i>') +
      item('favorites.html', 'favorites', 'heart', 'Избранное', '<i class="cnt" data-fav-count hidden>0</i>') +
      item('account.html', 'account', 'user', 'Профиль') +
      '</nav>';
  }

  function footerHTML() {
    return '<footer class="site-footer"><div class="container">' +
      '<div class="footer-grid">' +
        '<div class="f-brand"><a class="logo" href="index.html">' + logo(42) + '<span class="logo-text"><strong>Аптека<span>Маркет</span></strong><small>маркетплейс лекарств</small></span></a>' +
          '<p>Удобный сервис для заботы о здоровье. Собираем лекарства и товары из проверенных аптек по всей России.</p>' +
          '<div class="f-badges"><span class="badge badge-green">' + icon('shield') + ' Лицензированные аптеки</span><span class="badge badge-green">' + icon('truck') + ' Доставка от 1 часа</span></div></div>' +
        '<div class="f-col"><h4>Покупателям</h4><a href="index.html">Главная</a><a href="catalog.html">Каталог</a><a href="cart.html">Корзина</a><a href="favorites.html">Избранное</a><a href="account.html">Личный кабинет</a></div>' +
        '<div class="f-col"><h4>Партнёрам</h4><a href="pharmacy.html">Кабинет аптеки</a><a href="admin.html">Админ-панель</a><a href="pharmacy.html#products">Разместить товары</a><a href="pharmacy.html#analytics">Аналитика продаж</a></div>' +
        '<div class="f-col"><h4>Поддержка</h4><a href="account.html#support">' + icon('lifebuoy') + ' Помощь покупателю</a><a href="tel:88005553535">' + icon('phone') + ' 8 800 555-35-35</a><a href="mailto:help@aptekamarket.ru">' + icon('mail') + ' help@aptekamarket.ru</a><span class="f-note">' + icon('clock') + ' Круглосуточно, 7 дней в неделю</span></div>' +
      '</div>' +
      '<div class="footer-bottom"><span>© 2026 АптекаМаркет — маркетплейс лекарств в России</span><span>Демо-проект. Не является медицинской организацией; информация о лекарствах носит справочный характер.</span></div>' +
      '</div></footer>';
  }

  function refreshCounts() {
    const c = PM.cartCount(), f = PM.favCount();
    document.querySelectorAll('[data-cart-count]').forEach(function (el) { el.textContent = c; el.hidden = c <= 0; });
    document.querySelectorAll('[data-fav-count]').forEach(function (el) { el.textContent = f; el.hidden = f <= 0; });
    document.querySelectorAll('[data-fav]').forEach(function (el) {
      const id = el.getAttribute('data-fav');
      el.classList.toggle('active', PM.isFavorite(id));
    });
  }

  function initShop() {
    const top = document.getElementById('site-top');
    if (top) top.innerHTML = buyerHeaderHTML();
    const bottom = document.getElementById('site-bottom');
    if (bottom) bottom.innerHTML = footerHTML() + bottomNavHTML();

    const cityBtn = document.getElementById('cityBtn');
    if (cityBtn) {
      cityBtn.addEventListener('click', function () {
        const cur = PM.db.city || CITIES[0];
        const next = CITIES[(CITIES.indexOf(cur) + 1) % CITIES.length];
        PM.setCity(next);
        const label = document.getElementById('cityLabel');
        if (label) label.textContent = next;
        toast('Город доставки: ' + next);
      });
    }

    const page = document.body.dataset.page;
    document.querySelectorAll('.bottom-nav a').forEach(function (a) {
      const href = a.getAttribute('href');
      if (page === 'home' && href === 'index.html') a.classList.add('active');
    });

    refreshCounts();
  }

  /* ================= Global shop events ================= */
  document.addEventListener('click', function (e) {
    const addBtn = e.target.closest('[data-add]');
    if (addBtn) {
      const p = PM.product(addBtn.getAttribute('data-add'));
      if (!p) return;
      if (p.stock <= 0) { toast('Товара нет в наличии', 'error'); return; }
      PM.addToCart(p.id, 1);
      toast(p.name + ' — добавлено в корзину');
      document.dispatchEvent(new CustomEvent('pm:cart'));
      return;
    }
    const incBtn = e.target.closest('[data-inc]');
    if (incBtn) {
      const id = incBtn.getAttribute('data-inc');
      PM.addToCart(id, 1);
      document.dispatchEvent(new CustomEvent('pm:cart'));
      return;
    }
    const decBtn = e.target.closest('[data-dec]');
    if (decBtn) {
      const id = decBtn.getAttribute('data-dec');
      PM.setQty(id, PM.cartQty(id) - 1);
      document.dispatchEvent(new CustomEvent('pm:cart'));
      return;
    }
    const favBtn = e.target.closest('[data-fav]');
    if (favBtn) {
      const id = favBtn.getAttribute('data-fav');
      const on = PM.toggleFavorite(id);
      toast(on ? 'Добавлено в избранное' : 'Удалено из избранного');
      document.dispatchEvent(new CustomEvent('pm:fav'));
      return;
    }
  });

  document.addEventListener('DOMContentLoaded', initShop);
  document.addEventListener('pm:cart', refreshCounts);
  document.addEventListener('pm:fav', refreshCounts);

  PM.icon = icon;
  PM.logo = logo;
  PM.art = art;
  PM.stars = stars;
  PM.statusBadge = statusBadge;
  PM.initials = initials;
  PM.plural = plural;
  PM.toast = toast;
  PM.openModal = openModal;
  PM.closeModal = closeModal;
  PM.confirm = confirmDialog;
  PM.chartLine = chartLine;
  PM.colChart = colChart;
  PM.productCard = productCard;
  PM.refreshCounts = refreshCounts;
})();
