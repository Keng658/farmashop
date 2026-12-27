/* Админ-панель платформы «АптекаМаркет» */
(function () {
  'use strict';
  const PM = window.PM;
  const $ = function (sel, root) { return (root || document).querySelector(sel); };

  const TABS = ['dashboard', 'users', 'pharmacies', 'products', 'orders', 'payments', 'analytics', 'promotions', 'support', 'settings'];
  const TITLES = {
    dashboard: 'Дашборд', users: 'Пользователи', pharmacies: 'Аптеки', products: 'Товары', orders: 'Заказы',
    payments: 'Платежи', analytics: 'Аналитика', promotions: 'Продвижение', support: 'Поддержка', settings: 'Настройки'
  };
  const PERIODS = [['7', '7 дней'], ['30', '30 дней'], ['90', '90 дней'], ['year', 'Год']];
  const PLACEMENTS = ['Главная — баннер', 'Главная — карточка', 'Каталог', 'Корзина', 'Корзина / Главная'];

  const T_STATUS = {
    open: { label: 'Открыто', cls: 'badge-amber' },
    progress: { label: 'В работе', cls: 'badge-blue' },
    closed: { label: 'Закрыто', cls: 'badge-green' }
  };
  const PH_STATUS = {
    active: { label: 'Активна', cls: 'badge-green' },
    pending: { label: 'На проверке', cls: 'badge-amber' },
    blocked: { label: 'Заблокирована', cls: 'badge-red' }
  };

  const state = {
    period: '30',
    userQuery: '', userRole: 'all', userStatus: 'all',
    phQuery: '', phStatus: 'all',
    prodQuery: '', prodCat: 'all',
    orderStatus: 'all', orderQuery: '',
    payFilter: 'all',
    ticketFilter: 'all'
  };

  /* ======================= Общие хелперы ======================= */
  function kpiCard(o) {
    return '<div class="kpi"><div class="kpi-top"><span class="kpi-ic ' + o.color + '">' + PM.icon(o.icon) + '</span>' +
      (o.trend ? '<span class="kpi-trend' + (o.trendDown ? ' down' : '') + '">' + PM.icon('trendUp') + PM.esc(o.trend) + '</span>' : '') +
      '</div><div class="kpi-label">' + PM.esc(o.label) + '</div><div class="kpi-value">' + o.value + '</div>' +
      (o.sub ? '<div class="kpi-sub">' + PM.esc(o.sub) + '</div>' : '') + '</div>';
  }

  function hbars(items, fmt) {
    if (!items.length) return emptyBox('chart', 'Нет данных', 'Пока нечего отобразить.');
    const max = Math.max.apply(null, items.map(function (i) { return i.value; })) || 1;
    return '<div class="hbars">' + items.map(function (it, i) {
      return '<div class="hbar"><div class="hbar-top"><span>' + PM.esc(it.label) + '</span><b>' + fmt(it.value) + '</b></div>' +
        '<div class="hbar-track"><div class="hbar-fill c' + ((i % 5) + 1) + '" style="width:' + Math.max(3, Math.round(it.value / max * 100)) + '%"></div></div></div>';
    }).join('') + '</div>';
  }

  function emptyBox(icon, title, text) {
    return '<div class="empty"><span class="empty-ic">' + PM.icon(icon) + '</span><h3>' + PM.esc(title) + '</h3><p>' + PM.esc(text) + '</p></div>';
  }

  function sortedLocalOrders() {
    return PM.db.orders.slice().sort(function (a, b) {
      return String(b.id).localeCompare(String(a.id), undefined, { numeric: true });
    });
  }

  /* ======================= ДАШБОРД ======================= */
  function latestOrdersTable(list) {
    if (!list.length) return emptyBox('cart', 'Заказов пока нет', 'Как только покупатели оформят заказы, они появятся здесь.');
    return '<table class="table"><thead><tr><th>Заказ</th><th>Покупатель</th><th>Аптека</th><th>Сумма</th><th>Статус</th></tr></thead><tbody>' +
      list.map(function (o) {
        return '<tr>' +
          '<td><button class="panel-foot-link" type="button" style="padding:0;font-size:14px" data-goto="orders">№' + PM.esc(o.id) + '</button><div class="muted" style="font-size:12px;margin-top:2px">' + PM.formatDate(o.date) + '</div></td>' +
          '<td><div class="strong">' + PM.esc(o.customer) + '</div><div class="muted">' + PM.esc(o.phone) + '</div></td>' +
          '<td class="muted">' + PM.esc(PM.pharmacyName(o.pharmacyId)) + '</td>' +
          '<td class="num strong">' + PM.fmt(o.total) + '</td>' +
          '<td>' + PM.statusBadge(o.status) + '</td></tr>';
      }).join('') + '</tbody></table>';
  }

  function renderDashboard() {
    const p = PM.db.platform.periods[state.period];
    const chart = PM.db.platform.charts[state.period];
    const regions = PM.db.platform.regions.map(function (r) {
      return { label: r.name + ' · ' + r.share + '%', value: Math.round(p.orders * r.share / 100) };
    });
    const ticketsActive = PM.db.tickets.filter(function (t) { return t.status !== 'closed'; }).length;
    const moderation = [
      { icon: 'shield', title: 'Лицензии аптек', text: 'Проверено и подтверждено', count: 3860, suffix: 'действуют', goto: 'pharmacies' },
      { icon: 'megaphone', title: 'Акции и промокоды', text: 'Кампании на модерации и в работе', count: 242 + PM.db.promotions.length, suffix: 'всего', goto: 'promotions' },
      { icon: 'lifebuoy', title: 'Обращения в поддержку', text: 'Открытые и в работе', count: 124 + ticketsActive, suffix: 'в работе', goto: 'support' }
    ];
    const latest = sortedLocalOrders().slice(0, 6);

    $('#tab-dashboard').innerHTML =
      '<div class="greet"><div><h1>Общая аналитика</h1><p>Ключевые показатели платформы «' + PM.esc(PM.db.settings.platformName) + '» за период: ' + PM.esc(p.label) + '</p></div>' +
        '<div class="greet-actions"><div class="seg" id="periodSeg" role="tablist" aria-label="Период отчёта">' +
          PERIODS.map(function (x) { return '<button type="button" role="tab" data-period="' + x[0] + '"' + (state.period === x[0] ? ' class="active" aria-selected="true"' : ' aria-selected="false"') + '>' + x[1] + '</button>'; }).join('') +
        '</div></div></div>' +

      '<div class="kpi-grid">' +
        kpiCard({ icon: 'cart', color: 'c-green', label: 'Заказов за период', value: PM.fmtNum(p.orders), trend: p.ordersGrowth, trendDown: !p.ordersGrowthUp, sub: 'оформлено на платформе' }) +
        kpiCard({ icon: 'wallet', color: 'c-amber', label: 'Оборот платформы', value: PM.esc(p.turnover), trend: p.turnoverGrowth, trendDown: !p.turnoverGrowthUp, sub: 'сумма неотменённых заказов' }) +
        kpiCard({ icon: 'store', color: 'c-blue', label: 'Аптек-партнёров', value: PM.fmtNum(p.pharmacies), trend: p.pharmaciesGrowth, trendDown: !p.pharmaciesGrowthUp, sub: 'лицензированные аптеки России' }) +
        kpiCard({ icon: 'users', color: 'c-violet', label: 'Пользователей', value: PM.esc(p.users), trend: p.usersGrowth, trendDown: !p.usersGrowthUp, sub: 'зарегистрировано на платформе' }) +
      '</div>' +

      '<div class="grid-2-1">' +
        '<div class="panel"><div class="panel-head"><div><div class="panel-title">Динамика заказов</div><div class="panel-sub">' + PM.esc(chart.unit) + ' · ' + PM.esc(p.label) + '</div></div>' +
          '<span class="kpi-trend">' + PM.icon('trendUp') + PM.esc(p.ordersGrowth) + ' к прошлому периоду</span></div>' +
          '<div class="panel-body">' + PM.chartLine({ labels: chart.labels, values: chart.values, unit: chart.unit, title: 'Динамика заказов' }) + '</div></div>' +
        '<div class="panel"><div class="panel-head"><div><div class="panel-title">Контроль и модерация</div><div class="panel-sub">Разделы, требующие внимания</div></div></div>' +
          '<div class="panel-body"><div class="mod-list">' +
          moderation.map(function (m) {
            return '<div class="mod-row mod-link" data-goto="' + m.goto + '" role="button" tabindex="0">' +
              '<span class="mod-ic">' + PM.icon(m.icon) + '</span>' +
              '<div class="mod-txt"><b>' + PM.esc(m.title) + '</b><small>' + PM.esc(m.text) + '</small></div>' +
              '<span class="mod-count">' + PM.fmtNum(m.count) + '<small>' + PM.esc(m.suffix) + '</small></span>' +
              '<span class="muted">' + PM.icon('chevronRight') + '</span></div>';
          }).join('') +
          '</div></div></div>' +
      '</div>' +

      '<div class="grid-2-1">' +
        '<div class="panel"><div class="panel-head"><div><div class="panel-title">Последние заказы</div><div class="panel-sub">Свежие заказы покупателей</div></div>' +
          '<button class="panel-foot-link" type="button" data-goto="orders">Все заказы ' + PM.icon('arrowRight') + '</button></div>' +
          '<div class="table-wrap">' + latestOrdersTable(latest) + '</div></div>' +
        '<div class="panel"><div class="panel-head"><div><div class="panel-title">География заказов</div><div class="panel-sub">Распределение заказов по регионам</div></div></div>' +
          '<div class="panel-body">' + hbars(regions, function (v) { return PM.fmtNum(v); }) + '</div></div>' +
      '</div>';

    const seg = $('#periodSeg');
    if (seg) seg.addEventListener('click', function (e) {
      const b = e.target.closest('[data-period]');
      if (!b) return;
      state.period = b.getAttribute('data-period');
      renderDashboard();
    });
  }

  /* ======================= ПОЛЬЗОВАТЕЛИ ======================= */
  function userOrdersCount(u) {
    if (u.role === 'pharmacy') {
      const ph = PM.db.pharmacies.find(function (p) { return p.email === u.email; });
      return ph ? PM.db.orders.filter(function (o) { return o.pharmacyId === ph.id; }).length : 0;
    }
    return PM.db.orders.filter(function (o) { return o.userId === u.id; }).length;
  }

  function filteredUsers() {
    const q = state.userQuery.trim().toLowerCase();
    return PM.db.users.filter(function (u) {
      if (state.userRole !== 'all' && u.role !== state.userRole) return false;
      if (state.userStatus !== 'all' && u.status !== state.userStatus) return false;
      if (q && (u.name + ' ' + u.email + ' ' + u.phone).toLowerCase().indexOf(q) === -1) return false;
      return true;
    });
  }

  function updateUsersTable() {
    const wrap = $('#usersTableWrap');
    if (!wrap) return;
    const list = filteredUsers();
    if (!list.length) {
      wrap.innerHTML = emptyBox('users', 'Пользователи не найдены', 'Измените поисковый запрос или выберите другой фильтр.');
      return;
    }
    wrap.innerHTML = '<table class="table"><thead><tr><th>Пользователь</th><th>Роль</th><th>Телефон</th><th>Заказов</th><th>Регистрация</th><th>Статус</th><th style="text-align:right">Действия</th></tr></thead><tbody>' +
      list.map(function (u) {
        const blocked = u.status === 'blocked';
        const role = u.role === 'pharmacy' ? { label: 'Аптека', cls: 'badge-blue' } : { label: 'Покупатель', cls: 'badge-green' };
        return '<tr>' +
          '<td><div class="cell-user"><span class="avatar">' + PM.esc(PM.initials(u.name)) + '</span><div style="min-width:0"><b title="' + PM.esc(u.name) + '">' + PM.esc(u.name) + '</b><small>' + PM.esc(u.email) + '</small></div></div></td>' +
          '<td><span class="badge ' + role.cls + '">' + role.label + '</span></td>' +
          '<td class="num muted">' + PM.esc(u.phone || '—') + '</td>' +
          '<td class="num strong">' + userOrdersCount(u) + '</td>' +
          '<td class="num muted">' + PM.formatDate(u.joined) + '</td>' +
          '<td>' + (blocked ? '<span class="badge badge-red"><i class="dot"></i>Заблокирован</span>' : '<span class="badge badge-green"><i class="dot"></i>Активен</span>') + '</td>' +
          '<td><div class="row-actions" style="justify-content:flex-end">' +
            (blocked
              ? '<button class="btn btn-xs btn-outline" type="button" data-user-unblock="' + u.id + '">' + PM.icon('check') + ' Разблокировать</button>'
              : '<button class="btn btn-xs btn-danger" type="button" data-user-block="' + u.id + '">' + PM.icon('x') + ' Заблокировать</button>') +
          '</div></td></tr>';
      }).join('') + '</tbody></table>';
  }

  function renderUsers() {
    const all = PM.db.users;
    const buyers = all.filter(function (u) { return u.role === 'buyer'; }).length;
    const pharmacyAcc = all.filter(function (u) { return u.role === 'pharmacy'; }).length;
    const blocked = all.filter(function (u) { return u.status === 'blocked'; }).length;
    const roleChips = [['all', 'Все роли'], ['buyer', 'Покупатели'], ['pharmacy', 'Аптеки']];
    const statusChips = [['all', 'Все статусы'], ['active', 'Активные'], ['blocked', 'Заблокированные']];

    $('#tab-users').innerHTML =
      '<div class="greet"><div><h1>Пользователи</h1><p>Аккаунты покупателей и аптек-партнёров</p></div></div>' +
      '<div class="kpi-grid" style="margin-bottom:14px">' +
        kpiCard({ icon: 'users', color: 'c-green', label: 'Всего пользователей', value: all.length, sub: 'аккаунтов в демо-базе' }) +
        kpiCard({ icon: 'user', color: 'c-blue', label: 'Покупатели', value: buyers, sub: 'оформляют заказы' }) +
        kpiCard({ icon: 'store', color: 'c-violet', label: 'Аккаунты аптек', value: pharmacyAcc, sub: 'партнёры платформы' }) +
        kpiCard({ icon: 'shield', color: 'c-rose', label: 'Заблокировано', value: blocked, sub: 'ограничен доступ к заказам' }) +
      '</div>' +
      '<div class="panel"><div class="panel-body" style="padding-bottom:8px">' +
        '<div class="toolbar">' +
          '<div class="search-box">' + PM.icon('search') + '<input class="input" id="userSearch" type="search" placeholder="Поиск по имени, email или телефону" value="' + PM.esc(state.userQuery) + '"></div>' +
          '<div class="chips-row" id="userRoleChips">' + roleChips.map(function (c) {
            return '<button class="chip' + (state.userRole === c[0] ? ' active' : '') + '" type="button" data-urole="' + c[0] + '">' + c[1] + '</button>';
          }).join('') + '</div>' +
          '<div class="chips-row" id="userStatusChips">' + statusChips.map(function (c) {
            return '<button class="chip' + (state.userStatus === c[0] ? ' active' : '') + '" type="button" data-ustatus="' + c[0] + '">' + c[1] + '</button>';
          }).join('') + '</div>' +
        '</div>' +
      '</div><div id="usersTableWrap" class="table-wrap"></div></div>';

    updateUsersTable();

    const search = $('#userSearch');
    search.addEventListener('input', function () { state.userQuery = search.value; updateUsersTable(); });
    $('#userRoleChips').addEventListener('click', function (e) {
      const chip = e.target.closest('[data-urole]');
      if (!chip) return;
      state.userRole = chip.getAttribute('data-urole');
      $('#userRoleChips').querySelectorAll('[data-urole]').forEach(function (c) { c.classList.toggle('active', c === chip); });
      updateUsersTable();
    });
    $('#userStatusChips').addEventListener('click', function (e) {
      const chip = e.target.closest('[data-ustatus]');
      if (!chip) return;
      state.userStatus = chip.getAttribute('data-ustatus');
      $('#userStatusChips').querySelectorAll('[data-ustatus]').forEach(function (c) { c.classList.toggle('active', c === chip); });
      updateUsersTable();
    });
  }

  /* ======================= АПТЕКИ ======================= */
  function filteredPharmacies() {
    const q = state.phQuery.trim().toLowerCase();
    return PM.db.pharmacies.filter(function (p) {
      if (state.phStatus !== 'all' && p.status !== state.phStatus) return false;
      if (q && [p.name, p.city, p.address, p.license, p.email].join(' ').toLowerCase().indexOf(q) === -1) return false;
      return true;
    });
  }

  function updatePhTable() {
    const wrap = $('#phTableWrap');
    if (!wrap) return;
    const list = filteredPharmacies();
    if (!list.length) {
      wrap.innerHTML = emptyBox('store', 'Аптеки не найдены', 'Измените запрос или добавьте нового партнёра.');
      return;
    }
    wrap.innerHTML = '<table class="table"><thead><tr><th>Аптека</th><th>Лицензия</th><th>Рейтинг</th><th>Заказы</th><th>Выручка</th><th>Статус</th><th style="text-align:right">Действия</th></tr></thead><tbody>' +
      list.map(function (ph) {
        const st = PH_STATUS[ph.status] || PH_STATUS.pending;
        const stats = PM.pharmacyStats(ph.id);
        let actions;
        if (ph.status === 'pending') actions = '<button class="btn btn-xs btn-primary" type="button" data-ph-confirm="' + ph.id + '">' + PM.icon('check') + ' Подтвердить</button>';
        else if (ph.status === 'active') actions = '<button class="btn btn-xs btn-danger" type="button" data-ph-block="' + ph.id + '">' + PM.icon('x') + ' Заблокировать</button>';
        else actions = '<button class="btn btn-xs btn-outline" type="button" data-ph-unblock="' + ph.id + '">' + PM.icon('check') + ' Разблокировать</button>';
        return '<tr>' +
          '<td><div class="cell-user"><span class="avatar">' + PM.esc(PM.initials(ph.name)) + '</span><div style="min-width:0"><b title="' + PM.esc(ph.name) + '">' + PM.esc(ph.name) + '</b><small>' + PM.esc(ph.city) + ', ' + PM.esc(ph.address || '—') + '</small></div></div></td>' +
          '<td class="num muted">' + PM.esc(ph.license || '—') + '</td>' +
          '<td class="num"><b style="color:#e08a00">★</b> ' + Number(ph.rating || 0).toFixed(1) + '</td>' +
          '<td class="num">' + stats.orders.length + '</td>' +
          '<td class="num strong">' + PM.fmt(stats.revenue) + '</td>' +
          '<td><span class="badge ' + st.cls + '"><i class="dot"></i>' + st.label + '</span></td>' +
          '<td><div class="row-actions" style="justify-content:flex-end">' + actions + '</div></td></tr>';
      }).join('') + '</tbody></table>';
  }

  function openPharmacyModal() {
    const body =
      '<div class="form-grid">' +
        '<div class="field full"><label for="npName">Название аптеки *</label><input class="input" id="npName" type="text" maxlength="70" placeholder="Например, Аптека «Здоровье»"></div>' +
        '<div class="field"><label for="npCity">Город *</label><input class="input" id="npCity" type="text" maxlength="50" placeholder="Москва"></div>' +
        '<div class="field"><label for="npPhone">Телефон</label><input class="input" id="npPhone" type="tel" placeholder="+7 (___) ___-__-__"></div>' +
        '<div class="field full"><label for="npAddress">Адрес</label><input class="input" id="npAddress" type="text" maxlength="120" placeholder="ул. Тверская, 12"></div>' +
        '<div class="field"><label for="npLicense">Номер лицензии *</label><input class="input" id="npLicense" type="text" maxlength="40" placeholder="ЛО-77-01-000000"></div>' +
        '<div class="field"><label for="npEmail">Email</label><input class="input" id="npEmail" type="email" placeholder="partner@apteka.ru"></div>' +
        '<div class="field"><label for="npHours">Часы работы</label><input class="input" id="npHours" type="text" maxlength="40" value="09:00 – 21:00"></div>' +
        '<div class="field full"><label for="npAbout">О аптеке</label><textarea class="textarea" id="npAbout" maxlength="400" placeholder="Краткое описание для покупателей"></textarea></div>' +
      '</div>' +
      '<div class="small muted">Новая аптека получит статус «На проверке». После проверки лицензии подтвердите её в списке — и она сможет принимать заказы.</div>';

    PM.openModal({
      title: 'Новая аптека-партнёр',
      body: body,
      wide: true,
      footer: '<button class="btn btn-outline" type="button" data-modal-close>Отмена</button><button class="btn btn-primary" type="button" id="npSave">' + PM.icon('save') + ' Добавить аптеку</button>',
      onOpen: function (wrap) {
        wrap.querySelector('#npSave').addEventListener('click', function () {
          const name = wrap.querySelector('#npName').value.trim();
          const city = wrap.querySelector('#npCity').value.trim();
          const license = wrap.querySelector('#npLicense').value.trim();
          if (name.length < 2) { PM.toast('Укажите название аптеки', 'error'); return; }
          if (city.length < 2) { PM.toast('Укажите город', 'error'); return; }
          if (license.length < 4) { PM.toast('Укажите номер лицензии', 'error'); return; }
          PM.addPharmacy({
            name: name, city: city,
            address: wrap.querySelector('#npAddress').value.trim(),
            phone: wrap.querySelector('#npPhone').value.trim(),
            email: wrap.querySelector('#npEmail').value.trim(),
            license: license,
            hours: wrap.querySelector('#npHours').value.trim() || '09:00 – 21:00',
            about: wrap.querySelector('#npAbout').value.trim()
          });
          PM.closeModal();
          state.phStatus = 'all'; state.phQuery = '';
          PM.toast('Аптека «' + name + '» добавлена и отправлена на проверку');
          renderPharmacies();
          updateChrome();
        });
      }
    });
  }

  function renderPharmacies() {
    const all = PM.db.pharmacies;
    const active = all.filter(function (p) { return p.status === 'active'; });
    const pending = all.filter(function (p) { return p.status === 'pending'; }).length;
    const avg = active.length ? active.reduce(function (s, p) { return s + Number(p.rating || 0); }, 0) / active.length : 0;
    const chips = [['all', 'Все'], ['active', 'Активные'], ['pending', 'На проверке'], ['blocked', 'Заблокированные']];

    $('#tab-pharmacies').innerHTML =
      '<div class="greet"><div><h1>Аптеки</h1><p>Лицензированные аптеки-партнёры платформы</p></div>' +
        '<div class="greet-actions"><button class="btn btn-primary" type="button" id="phAdd">' + PM.icon('plus') + ' Добавить аптеку</button></div></div>' +
      '<div class="kpi-grid" style="margin-bottom:14px">' +
        kpiCard({ icon: 'store', color: 'c-green', label: 'Всего аптек', value: all.length, sub: 'в демо-базе платформы' }) +
        kpiCard({ icon: 'shield', color: 'c-blue', label: 'Активных', value: active.length, sub: 'принимают заказы' }) +
        kpiCard({ icon: 'clock', color: 'c-amber', label: 'На проверке', value: pending, sub: 'ожидают подтверждения лицензии' }) +
        kpiCard({ icon: 'star', color: 'c-violet', label: 'Средний рейтинг', value: avg ? avg.toFixed(1) : '—', sub: 'среди активных аптек' }) +
      '</div>' +
      '<div class="panel"><div class="panel-body" style="padding-bottom:8px">' +
        '<div class="toolbar">' +
          '<div class="search-box">' + PM.icon('search') + '<input class="input" id="phSearch" type="search" placeholder="Поиск по названию, городу или лицензии" value="' + PM.esc(state.phQuery) + '"></div>' +
          '<div class="chips-row" id="phChips">' + chips.map(function (c) {
            return '<button class="chip' + (state.phStatus === c[0] ? ' active' : '') + '" type="button" data-phfilter="' + c[0] + '">' + c[1] + '</button>';
          }).join('') + '</div>' +
        '</div>' +
      '</div><div id="phTableWrap" class="table-wrap"></div></div>';

    updatePhTable();
    const search = $('#phSearch');
    search.addEventListener('input', function () { state.phQuery = search.value; updatePhTable(); });
    $('#phChips').addEventListener('click', function (e) {
      const chip = e.target.closest('[data-phfilter]');
      if (!chip) return;
      state.phStatus = chip.getAttribute('data-phfilter');
      $('#phChips').querySelectorAll('[data-phfilter]').forEach(function (c) { c.classList.toggle('active', c === chip); });
      updatePhTable();
    });
    $('#phAdd').addEventListener('click', openPharmacyModal);
  }

  /* ======================= ТОВАРЫ ======================= */
  function filteredAdminProducts() {
    const q = state.prodQuery.trim().toLowerCase();
    return PM.db.products.filter(function (p) {
      if (state.prodCat !== 'all' && p.category !== state.prodCat) return false;
      if (q) {
        const hay = [p.name, p.subtitle, p.category, PM.pharmacyName(p.pharmacyId)].join(' ').toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
  }

  function updateAdminProducts() {
    const wrap = $('#apTableWrap');
    if (!wrap) return;
    const list = filteredAdminProducts();
    if (!list.length) {
      wrap.innerHTML = emptyBox('box', 'Товары не найдены', 'Измените поисковый запрос или выберите другую категорию.');
      return;
    }
    wrap.innerHTML = '<table class="table"><thead><tr><th>Товар</th><th>Аптека</th><th>Категория</th><th>Цена</th><th>Остаток</th><th style="text-align:right">Действия</th></tr></thead><tbody>' +
      list.map(function (p) {
        return '<tr>' +
          '<td><div class="cell-prod"><span class="mini-art">' + PM.art(p) + '</span><div style="min-width:0"><b>' + PM.esc(p.name) + '</b><small>' + PM.esc(p.subtitle) + '</small></div></div></td>' +
          '<td class="muted">' + PM.esc(PM.pharmacyName(p.pharmacyId)) + '</td>' +
          '<td><span class="badge badge-gray">' + PM.esc(p.category) + '</span></td>' +
          '<td class="num"><b>' + PM.fmt(p.price) + '</b>' + (p.oldPrice > p.price ? '<div class="muted" style="font-size:12px;text-decoration:line-through">' + PM.fmt(p.oldPrice) + '</div>' : '') + '</td>' +
          '<td>' + (p.stock <= 0 ? '<span class="badge badge-red"><i class="dot"></i>Нет в наличии</span>' : '<span class="num">' + p.stock + ' шт.</span>') + '</td>' +
          '<td><div class="row-actions" style="justify-content:flex-end">' +
            '<a class="icon-btn" href="product.html?id=' + encodeURIComponent(p.id) + '" target="_blank" rel="noopener" title="Открыть в магазине" aria-label="Открыть ' + PM.esc(p.name) + ' в магазине">' + PM.icon('eye') + '</a>' +
            '<button class="icon-btn danger" type="button" data-ap-del="' + p.id + '" title="Удалить товар" aria-label="Удалить ' + PM.esc(p.name) + '">' + PM.icon('trash') + '</button>' +
          '</div></td></tr>';
      }).join('') + '</tbody></table>';
  }

  function renderProducts() {
    const all = PM.db.products;
    const cats = {};
    all.forEach(function (p) { cats[p.category] = 1; });
    const sale = all.filter(function (p) { return p.oldPrice > p.price; }).length;
    const avg = all.length ? all.reduce(function (s, p) { return s + p.price; }, 0) / all.length : 0;

    $('#tab-products').innerHTML =
      '<div class="greet"><div><h1>Товары</h1><p>Каталог всех аптек платформы: цены, остатки и наличие</p></div></div>' +
      '<div class="kpi-grid" style="margin-bottom:14px">' +
        kpiCard({ icon: 'box', color: 'c-green', label: 'Всего товаров', value: all.length, sub: 'в каталоге маркетплейса' }) +
        kpiCard({ icon: 'grid', color: 'c-blue', label: 'Категорий', value: Object.keys(cats).length, sub: 'от обезболивающих до витаминов' }) +
        kpiCard({ icon: 'tag', color: 'c-amber', label: 'Со скидкой', value: sale, sub: 'старая цена выше текущей' }) +
        kpiCard({ icon: 'wallet', color: 'c-violet', label: 'Средняя цена', value: PM.fmt(avg), sub: 'по всем товарам каталога' }) +
      '</div>' +
      '<div class="panel"><div class="panel-body" style="padding-bottom:8px">' +
        '<div class="toolbar">' +
          '<div class="search-box">' + PM.icon('search') + '<input class="input" id="apSearch" type="search" placeholder="Поиск по названию, категории или аптеке" value="' + PM.esc(state.prodQuery) + '"></div>' +
          '<select class="select" id="apCat" style="max-width:240px" aria-label="Категория"><option value="all">Все категории</option>' +
            PM.CATEGORIES.map(function (c) { return '<option value="' + PM.esc(c) + '"' + (state.prodCat === c ? ' selected' : '') + '>' + PM.esc(c) + '</option>'; }).join('') +
          '</select>' +
        '</div>' +
      '</div><div id="apTableWrap" class="table-wrap"></div></div>';

    updateAdminProducts();
    const search = $('#apSearch');
    search.addEventListener('input', function () { state.prodQuery = search.value; updateAdminProducts(); });
    const cat = $('#apCat');
    cat.addEventListener('change', function () { state.prodCat = cat.value; updateAdminProducts(); });
  }

  /* ======================= ЗАКАЗЫ ======================= */
  function filteredAdminOrders() {
    const q = state.orderQuery.trim().toLowerCase();
    return sortedLocalOrders().filter(function (o) {
      if (state.orderStatus !== 'all' && o.status !== state.orderStatus) return false;
      if (q) {
        const hay = [o.id, o.customer, o.phone, PM.pharmacyName(o.pharmacyId)].join(' ').toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
  }

  function updateAdminOrders() {
    const wrap = $('#aoTableWrap');
    if (!wrap) return;
    const list = filteredAdminOrders();
    if (!list.length) {
      wrap.innerHTML = emptyBox('cart', 'Заказы не найдены', 'Попробуйте изменить фильтр или поисковый запрос.');
      return;
    }
    wrap.innerHTML = '<table class="table"><thead><tr><th>Заказ</th><th>Покупатель</th><th>Аптека</th><th>Получение</th><th>Сумма</th><th>Статус</th></tr></thead><tbody>' +
      list.map(function (o) {
        return '<tr>' +
          '<td><div class="strong">№' + PM.esc(o.id) + '</div><div class="muted" style="font-size:12px">' + PM.formatDate(o.date) + '</div></td>' +
          '<td><div class="strong">' + PM.esc(o.customer) + '</div><div class="muted">' + PM.esc(o.phone) + '</div></td>' +
          '<td class="muted">' + PM.esc(PM.pharmacyName(o.pharmacyId)) + '</td>' +
          '<td class="muted">' + (o.deliveryType === 'pickup' ? 'Самовывоз' : 'Курьер') + '<div style="font-size:12px">' + (o.payment === 'cash' ? 'наличные' : 'карта') + '</div></td>' +
          '<td class="num strong">' + PM.fmt(o.total) + '</td>' +
          '<td><select class="select" data-order-status="' + PM.esc(o.id) + '" aria-label="Статус заказа ' + PM.esc(o.id) + '" style="min-width:160px;padding:7px 32px 7px 11px;font-size:12.5px;font-weight:700">' +
            Object.keys(PM.STATUSES).map(function (k) { return '<option value="' + k + '"' + (o.status === k ? ' selected' : '') + '>' + PM.STATUSES[k].label + '</option>'; }).join('') +
          '</select></td></tr>';
      }).join('') + '</tbody></table>';
  }

  function renderOrders() {
    const all = sortedLocalOrders();
    const counts = { all: all.length };
    Object.keys(PM.STATUSES).forEach(function (k) { counts[k] = all.filter(function (o) { return o.status === k; }).length; });
    const inWork = (counts.confirmed || 0) + (counts.assembling || 0) + (counts.delivering || 0);
    const chips = [{ key: 'all', label: 'Все' }].concat(Object.keys(PM.STATUSES).map(function (k) { return { key: k, label: PM.STATUSES[k].label }; }));

    $('#tab-orders').innerHTML =
      '<div class="greet"><div><h1>Заказы</h1><p>Все заказы покупателей на платформе и управление их статусами</p></div></div>' +
      '<div class="kpi-grid" style="margin-bottom:14px">' +
        kpiCard({ icon: 'cart', color: 'c-green', label: 'Всего заказов', value: all.length, sub: 'в локальной базе платформы' }) +
        kpiCard({ icon: 'clock', color: 'c-amber', label: 'Новые', value: counts.new || 0, sub: 'ожидают подтверждения аптекой' }) +
        kpiCard({ icon: 'truck', color: 'c-blue', label: 'В работе', value: inWork, sub: 'подтверждены, собираются или в пути' }) +
        kpiCard({ icon: 'check', color: 'c-teal', label: 'Доставлено', value: counts.delivered || 0, sub: 'успешно выполненные заказы' }) +
      '</div>' +
      '<div class="panel"><div class="panel-body" style="padding-bottom:8px">' +
        '<div class="toolbar">' +
          '<div class="search-box">' + PM.icon('search') + '<input class="input" id="aoSearch" type="search" placeholder="Поиск по номеру, покупателю или аптеке" value="' + PM.esc(state.orderQuery) + '"></div>' +
          '<div class="chips-row" id="aoChips">' + chips.map(function (c) {
            return '<button class="chip' + (state.orderStatus === c.key ? ' active' : '') + '" type="button" data-aofilter="' + c.key + '">' + PM.esc(c.label) + '<span class="n">' + (counts[c.key] || 0) + '</span></button>';
          }).join('') + '</div>' +
        '</div>' +
      '</div><div id="aoTableWrap" class="table-wrap"></div></div>';

    updateAdminOrders();
    const search = $('#aoSearch');
    search.addEventListener('input', function () { state.orderQuery = search.value; updateAdminOrders(); });
    $('#aoChips').addEventListener('click', function (e) {
      const chip = e.target.closest('[data-aofilter]');
      if (!chip) return;
      state.orderStatus = chip.getAttribute('data-aofilter');
      $('#aoChips').querySelectorAll('[data-aofilter]').forEach(function (c) { c.classList.toggle('active', c === chip); });
      updateAdminOrders();
    });
  }

  /* ======================= ПЛАТЕЖИ ======================= */
  function txnState(o) {
    if (o.status === 'cancelled') return { key: 'refund', label: 'Возврат', cls: 'badge-red' };
    if (o.payment === 'cash') return { key: 'pending', label: 'Ожидает оплаты', cls: 'badge-amber' };
    return { key: 'paid', label: 'Оплачен', cls: 'badge-green' };
  }

  function updatePaymentsTable() {
    const wrap = $('#payTableWrap');
    if (!wrap) return;
    const commission = Number(PM.db.settings.commission) || 0;
    let list = sortedLocalOrders();
    if (state.payFilter !== 'all') list = list.filter(function (o) { return txnState(o).key === state.payFilter; });
    if (!list.length) {
      wrap.innerHTML = emptyBox('card', 'Операций не найдено', 'По выбранному фильтру платежей пока нет.');
      return;
    }
    wrap.innerHTML = '<table class="table"><thead><tr><th>Операция</th><th>Плательщик</th><th>Аптека</th><th>Способ</th><th>Сумма</th><th>Комиссия</th><th>Статус</th></tr></thead><tbody>' +
      list.map(function (o) {
        const st = txnState(o);
        const isRefund = st.key === 'refund';
        return '<tr>' +
          '<td><div class="strong">TXN-' + PM.esc(o.id) + '</div><div class="muted" style="font-size:12px">Заказ №' + PM.esc(o.id) + ' · ' + PM.formatDate(o.date) + '</div></td>' +
          '<td>' + PM.esc(o.customer) + '</td>' +
          '<td class="muted">' + PM.esc(PM.pharmacyName(o.pharmacyId)) + '</td>' +
          '<td class="muted">' + (o.payment === 'cash' ? 'Наличные' : 'Карта онлайн') + '</td>' +
          '<td class="num strong"' + (isRefund ? ' style="color:var(--muted);text-decoration:line-through"' : '') + '>' + PM.fmt(o.total) + '</td>' +
          '<td class="num">' + (isRefund ? '—' : PM.fmt(Math.round(o.total * commission / 100))) + '</td>' +
          '<td><span class="badge ' + st.cls + '"><i class="dot"></i>' + st.label + '</span></td></tr>';
      }).join('') + '</tbody></table>';
  }

  function renderPayments() {
    const all = sortedLocalOrders();
    const commission = Number(PM.db.settings.commission) || 0;
    const active = all.filter(function (o) { return o.status !== 'cancelled'; });
    const turnover = active.reduce(function (s, o) { return s + o.total; }, 0);
    const fee = Math.round(turnover * commission / 100);
    const refundList = all.filter(function (o) { return o.status === 'cancelled'; });
    const refunds = refundList.reduce(function (s, o) { return s + o.total; }, 0);
    const paid = all.filter(function (o) { return txnState(o).key === 'paid'; }).length;
    const pending = all.filter(function (o) { return txnState(o).key === 'pending'; }).length;
    const chips = [['all', 'Все операции', all.length], ['paid', 'Оплачено', paid], ['pending', 'Ожидают оплаты', pending], ['refund', 'Возвраты', refundList.length]];

    $('#tab-payments').innerHTML =
      '<div class="greet"><div><h1>Платежи</h1><p>Оборот, комиссия платформы и взаиморасчёты с аптеками</p></div></div>' +
      '<div class="kpi-grid" style="margin-bottom:14px">' +
        kpiCard({ icon: 'wallet', color: 'c-green', label: 'Оборот', value: PM.fmt(turnover), sub: active.length + ' ' + PM.plural(active.length, ['оплачиваемый заказ', 'оплачиваемых заказа', 'оплачиваемых заказов']) }) +
        kpiCard({ icon: 'chart', color: 'c-blue', label: 'Комиссия платформы', value: PM.fmt(fee), sub: 'ставка ' + commission + '% с заказов аптек' }) +
        kpiCard({ icon: 'store', color: 'c-violet', label: 'Выплаты аптекам', value: PM.fmt(turnover - fee), sub: 'к перечислению партнёрам' }) +
        kpiCard({ icon: 'refresh', color: 'c-rose', label: 'Возвраты', value: PM.fmt(refunds), sub: refundList.length + ' ' + PM.plural(refundList.length, ['отменённый заказ', 'отменённых заказа', 'отменённых заказов']) }) +
      '</div>' +
      '<div class="panel"><div class="panel-head"><div><div class="panel-title">Транзакции</div><div class="panel-sub">Операции по заказам покупателей · комиссия ' + commission + '%</div></div>' +
        '<div class="chips-row" id="payChips">' + chips.map(function (c) {
          return '<button class="chip' + (state.payFilter === c[0] ? ' active' : '') + '" type="button" data-payfilter="' + c[0] + '">' + c[1] + '<span class="n">' + c[2] + '</span></button>';
        }).join('') + '</div></div>' +
        '<div id="payTableWrap" class="table-wrap" style="margin-top:12px"></div></div>';

    updatePaymentsTable();
    $('#payChips').addEventListener('click', function (e) {
      const chip = e.target.closest('[data-payfilter]');
      if (!chip) return;
      state.payFilter = chip.getAttribute('data-payfilter');
      $('#payChips').querySelectorAll('[data-payfilter]').forEach(function (c) { c.classList.toggle('active', c === chip); });
      updatePaymentsTable();
    });
  }

  /* ======================= АНАЛИТИКА ======================= */
  function renderAnalytics() {
    const all = PM.db.orders;
    const active = all.filter(function (o) { return o.status !== 'cancelled'; });
    const turnover = active.reduce(function (s, o) { return s + o.total; }, 0);
    const avg = active.length ? Math.round(turnover / active.length) : 0;
    const delivered = all.filter(function (o) { return o.status === 'delivered'; }).length;
    const deliveredPct = all.length ? Math.round(delivered / all.length * 100) : 0;

    const days = [];
    for (let i = 13; i >= 0; i--) {
      const iso = PM.isoOffset(i);
      const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - i);
      days.push({
        label: String(d.getDate()).padStart(2, '0') + '.' + String(d.getMonth() + 1).padStart(2, '0'),
        value: all.filter(function (o) { return o.date === iso && o.status !== 'cancelled'; }).length
      });
    }

    const cats = PM.ordersByCategory(all);
    const catTotal = cats.reduce(function (s, c) { return s + c.value; }, 0) || 1;
    const statusItems = Object.keys(PM.STATUSES).map(function (k) {
      return { label: PM.STATUSES[k].label, value: all.filter(function (o) { return o.status === k; }).length };
    }).filter(function (x) { return x.value > 0; });
    const topPh = PM.db.pharmacies.map(function (ph) {
      const st = PM.pharmacyStats(ph.id);
      return { ph: ph, orders: st.orders.length, revenue: st.revenue };
    }).sort(function (a, b) { return b.revenue - a.revenue; }).slice(0, 5);

    $('#tab-analytics').innerHTML =
      '<div class="greet"><div><h1>Аналитика</h1><p>Продажи, категории и лидеры среди аптек по локальным данным платформы</p></div>' +
        '<div class="greet-actions"><button class="btn btn-outline" type="button" data-goto="dashboard">' + PM.icon('chart') + ' Сводка по платформе</button></div></div>' +
      '<div class="kpi-grid">' +
        kpiCard({ icon: 'wallet', color: 'c-amber', label: 'Оборот', value: PM.fmt(turnover), sub: 'без отменённых заказов' }) +
        kpiCard({ icon: 'cart', color: 'c-green', label: 'Заказов', value: all.length, sub: 'оформлено покупателями' }) +
        kpiCard({ icon: 'card', color: 'c-blue', label: 'Средний чек', value: PM.fmt(avg), sub: 'на один оплачиваемый заказ' }) +
        kpiCard({ icon: 'check', color: 'c-teal', label: 'Доставлено', value: delivered, sub: deliveredPct + '% от всех заказов' }) +
      '</div>' +
      '<div class="panel mt-14"><div class="panel-head"><div><div class="panel-title">Заказы за последние 14 дней</div><div class="panel-sub">Количество заказов в день без учёта отменённых</div></div></div>' +
        '<div class="panel-body">' + PM.chartLine({ labels: days.map(function (d) { return d.label; }), values: days.map(function (d) { return d.value; }), unit: 'заказов в день', title: 'Заказы за 14 дней' }) + '</div></div>' +
      '<div class="grid-2">' +
        '<div class="panel"><div class="panel-head"><div><div class="panel-title">Выручка по категориям</div><div class="panel-sub">Доля категорий в общем обороте</div></div></div>' +
          '<div class="panel-body">' + (cats.length ? hbars(cats.map(function (c) { return { label: c.name + ' · ' + Math.round(c.value / catTotal * 100) + '%', value: c.value }; }), function (v) { return PM.fmt(v); }) : emptyBox('chart', 'Нет данных', 'Пока нет продаж для построения отчёта.')) + '</div></div>' +
        '<div class="panel"><div class="panel-head"><div><div class="panel-title">Заказы по статусам</div><div class="panel-sub">Распределение заказов платформы</div></div></div>' +
          '<div class="panel-body">' + hbars(statusItems, function (v) { return v + ' ' + PM.plural(v, ['заказ', 'заказа', 'заказов']); }) + '</div></div>' +
      '</div>' +
      '<div class="panel mt-14"><div class="panel-head"><div><div class="panel-title">Топ аптек по выручке</div><div class="panel-sub">Лидеры продаж среди партнёров</div></div></div>' +
        '<div class="table-wrap"><table class="table"><thead><tr><th>#</th><th>Аптека</th><th>Город</th><th>Рейтинг</th><th>Заказов</th><th>Выручка</th><th>Доля</th></tr></thead><tbody>' +
          (topPh.length ? topPh.map(function (t, i) {
            return '<tr><td class="num strong">' + (i + 1) + '</td>' +
              '<td><div class="cell-user"><span class="avatar">' + PM.esc(PM.initials(t.ph.name)) + '</span><div><b>' + PM.esc(t.ph.name) + '</b><small>' + PM.esc(t.ph.address || '') + '</small></div></div></td>' +
              '<td>' + PM.esc(t.ph.city) + '</td>' +
              '<td class="num"><b style="color:#e08a00">★</b> ' + Number(t.ph.rating || 0).toFixed(1) + '</td>' +
              '<td class="num">' + t.orders + '</td>' +
              '<td class="num strong">' + PM.fmt(t.revenue) + '</td>' +
              '<td class="num muted">' + (turnover ? Math.round(t.revenue / turnover * 100) : 0) + '%</td></tr>';
          }).join('') : '<tr><td colspan="7">' + emptyBox('store', 'Аптек пока нет', 'Добавьте партнёров в разделе «Аптеки».') + '</td></tr>') +
        '</tbody></table></div></div>';
  }

  /* ======================= ПРОДВИЖЕНИЕ ======================= */
  function openPromoModal() {
    const body =
      '<div class="form-grid">' +
        '<div class="field full"><label for="prTitle">Название акции *</label><input class="input" id="prTitle" type="text" maxlength="70" placeholder="Например, −20% на витамины"></div>' +
        '<div class="field full"><label for="prSubtitle">Подзаголовок</label><input class="input" id="prSubtitle" type="text" maxlength="110" placeholder="Короткое описание для карточки акции"></div>' +
        '<div class="field"><label for="prCode">Промокод</label><input class="input" id="prCode" type="text" maxlength="24" placeholder="VITAMIN20" autocomplete="off"><span class="hint">Необязательно. Покупатель вводит его в корзине</span></div>' +
        '<div class="field"><label for="prDiscount">Скидка по промокоду, %</label><input class="input" id="prDiscount" type="number" min="0" max="90" value="0"><span class="hint">От 1 до 90%, если указан промокод</span></div>' +
        '<div class="field full"><label for="prPlacement">Размещение</label><select class="select" id="prPlacement">' + PLACEMENTS.map(function (p) { return '<option>' + PM.esc(p) + '</option>'; }).join('') + '</select><span class="hint">Акции с размещением «Главная…» и «Корзина / Главная» показываются на главной странице (до 3 карточек)</span></div>' +
      '</div>';

    PM.openModal({
      title: 'Новая акция',
      body: body,
      wide: true,
      footer: '<button class="btn btn-outline" type="button" data-modal-close>Отмена</button><button class="btn btn-primary" type="button" id="prSave">' + PM.icon('save') + ' Сохранить акцию</button>',
      onOpen: function (wrap) {
        wrap.querySelector('#prSave').addEventListener('click', function () {
          const title = wrap.querySelector('#prTitle').value.trim();
          const subtitle = wrap.querySelector('#prSubtitle').value.trim();
          const code = wrap.querySelector('#prCode').value.trim().toUpperCase().replace(/\s+/g, '');
          const discount = Math.round(Number(wrap.querySelector('#prDiscount').value) || 0);
          const placement = wrap.querySelector('#prPlacement').value;
          if (title.length < 2) { PM.toast('Укажите название акции', 'error'); return; }
          if (discount < 0 || discount > 90) { PM.toast('Скидка должна быть от 0 до 90%', 'error'); return; }
          if (code && discount <= 0) { PM.toast('Для промокода укажите скидку от 1 до 90%', 'error'); return; }
          if (code && PM.db.promotions.some(function (p) { return p.code && String(p.code).toUpperCase() === code; })) { PM.toast('Такой промокод уже есть', 'error'); return; }
          PM.addPromo({ title: title, subtitle: subtitle, code: code, discount: discount, placement: placement, active: true });
          PM.closeModal();
          PM.toast('Акция «' + title + '» создана');
          renderPromotions();
        });
      }
    });
  }

  function renderPromotions() {
    const all = PM.db.promotions;
    const active = all.filter(function (p) { return p.active; }).length;
    const clicks = all.reduce(function (s, p) { return s + (p.clicks || 0); }, 0);
    const conv = all.reduce(function (s, p) { return s + (p.conversions || 0); }, 0);
    const cr = clicks ? Math.round(conv / clicks * 1000) / 10 : 0;

    $('#tab-promotions').innerHTML =
      '<div class="greet"><div><h1>Продвижение</h1><p>Акции, баннеры и промокоды платформы — изменения сразу видны в магазине</p></div>' +
        '<div class="greet-actions"><button class="btn btn-primary" type="button" id="promoAdd">' + PM.icon('plus') + ' Новая акция</button></div></div>' +
      '<div class="kpi-grid" style="margin-bottom:14px">' +
        kpiCard({ icon: 'megaphone', color: 'c-green', label: 'Всего акций', value: all.length, sub: 'кампаний в промо-разделе' }) +
        kpiCard({ icon: 'check', color: 'c-blue', label: 'Активных', value: active, sub: 'показываются покупателям' }) +
        kpiCard({ icon: 'eye', color: 'c-amber', label: 'Кликов', value: PM.fmtNum(clicks), sub: 'переходов по акциям' }) +
        kpiCard({ icon: 'trendUp', color: 'c-violet', label: 'Конверсия', value: cr.toLocaleString('ru-RU') + '%', sub: conv + ' ' + PM.plural(conv, ['заказ по акции', 'заказа по акции', 'заказов по акции']) }) +
      '</div>' +
      '<div class="panel"><div class="panel-head"><div><div class="panel-title">Акции и промокоды</div><div class="panel-sub">Выключайте и включайте кампании переключателем</div></div></div>' +
        '<div class="table-wrap" style="margin-top:10px">' +
        (all.length ? '<table class="table"><thead><tr><th>Акция</th><th>Промокод / скидка</th><th>Размещение</th><th>Клики</th><th>Конверсии</th><th>Активна</th><th style="text-align:right">Удалить</th></tr></thead><tbody>' +
          all.map(function (p) {
            const convRate = p.clicks ? Math.round(p.conversions / p.clicks * 100) : 0;
            return '<tr>' +
              '<td style="min-width:220px"><div class="strong">' + PM.esc(p.title) + '</div><div class="muted" style="font-size:12.5px">' + PM.esc(p.subtitle || '') + '</div></td>' +
              '<td>' + (p.code ? '<span class="promo-code">' + PM.icon('tag') + ' ' + PM.esc(p.code) + '</span>' : '<span class="muted">—</span>') +
                (p.discount > 0 ? ' <span class="discount-pill">−' + p.discount + '%</span>' : '') + '</td>' +
              '<td class="muted">' + PM.esc(p.placement) + '</td>' +
              '<td class="num">' + PM.fmtNum(p.clicks || 0) + '</td>' +
              '<td class="num"><b>' + PM.fmtNum(p.conversions || 0) + '</b> <span class="muted" style="font-size:12px">' + convRate + '%</span></td>' +
              '<td><label class="switch"><input type="checkbox" data-promo-toggle="' + p.id + '"' + (p.active ? ' checked' : '') + ' aria-label="Акция ' + PM.esc(p.title) + '"><span></span></label></td>' +
              '<td><div class="row-actions" style="justify-content:flex-end"><button class="icon-btn danger" type="button" data-promo-del="' + p.id + '" title="Удалить акцию" aria-label="Удалить акцию ' + PM.esc(p.title) + '">' + PM.icon('trash') + '</button></div></td></tr>';
          }).join('') + '</tbody></table>'
          : emptyBox('megaphone', 'Акций пока нет', 'Создайте первую акцию или промокод для покупателей.')) +
        '</div></div>';

    $('#promoAdd').addEventListener('click', openPromoModal);
  }

  /* ======================= ПОДДЕРЖКА ======================= */
  function ticketCard(t) {
    const st = T_STATUS[t.status] || T_STATUS.open;
    return '<div class="tk-card">' +
      '<div class="tk-head"><div><b>' + PM.esc(t.subject) + '</b><small>' + PM.esc(t.id) + ' · ' + PM.formatDate(t.date) + ' · ' + PM.esc(t.user) + ' (' + PM.esc(t.email) + ')</small></div>' +
        '<span class="badge ' + st.cls + '"><i class="dot"></i>' + st.label + '</span></div>' +
      '<div class="tk-msg">' + PM.esc(t.message) + '</div>' +
      (t.replies.length ? '<div class="tk-replies">' + t.replies.map(function (r) {
        const isUser = r.author !== 'Поддержка';
        return '<div class="tk-reply' + (isUser ? ' user' : '') + '"><small><b>' + PM.esc(r.author) + '</b> · ' + PM.formatDate(r.date) + '</small>' + PM.esc(r.text) + '</div>';
      }).join('') + '</div>' : '') +
      (t.status !== 'closed' ? '<div class="tk-form"><input class="input" type="text" maxlength="600" placeholder="Напишите ответ покупателю…" data-ticket-input="' + PM.esc(t.id) + '" aria-label="Ответ на обращение ' + PM.esc(t.id) + '"><button class="btn btn-primary btn-sm" type="button" data-ticket-reply="' + PM.esc(t.id) + '">' + PM.icon('send') + ' Ответить</button></div>' : '') +
      '<div class="row wrap">' +
        (t.status === 'open' ? '<button class="btn btn-outline btn-sm" type="button" data-ticket-progress="' + PM.esc(t.id) + '">Взять в работу</button>' : '') +
        (t.status !== 'closed'
          ? '<button class="btn btn-outline btn-sm" type="button" data-ticket-close="' + PM.esc(t.id) + '">' + PM.icon('check') + ' Закрыть обращение</button>'
          : '<button class="btn btn-outline btn-sm" type="button" data-ticket-reopen="' + PM.esc(t.id) + '">' + PM.icon('refresh') + ' Переоткрыть</button>') +
      '</div></div>';
  }

  function renderSupport() {
    const all = PM.db.tickets;
    const counts = {
      all: all.length,
      open: all.filter(function (t) { return t.status === 'open'; }).length,
      progress: all.filter(function (t) { return t.status === 'progress'; }).length,
      closed: all.filter(function (t) { return t.status === 'closed'; }).length
    };
    const chips = [['all', 'Все'], ['open', 'Открытые'], ['progress', 'В работе'], ['closed', 'Закрытые']];
    const list = state.ticketFilter === 'all' ? all : all.filter(function (t) { return t.status === state.ticketFilter; });

    $('#tab-support').innerHTML =
      '<div class="greet"><div><h1>Поддержка</h1><p>Обращения покупателей: отвечайте, берите в работу и закрывайте тикеты</p></div></div>' +
      '<div class="kpi-grid" style="margin-bottom:14px">' +
        kpiCard({ icon: 'lifebuoy', color: 'c-blue', label: 'Всего обращений', value: counts.all, sub: 'за всё время работы' }) +
        kpiCard({ icon: 'bell', color: 'c-amber', label: 'Открытые', value: counts.open, sub: 'ожидают первого ответа' }) +
        kpiCard({ icon: 'clock', color: 'c-violet', label: 'В работе', value: counts.progress, sub: 'ответ дан, вопрос решается' }) +
        kpiCard({ icon: 'check', color: 'c-green', label: 'Закрытые', value: counts.closed, sub: 'решённые обращения' }) +
      '</div>' +
      '<div class="panel"><div class="panel-head"><div><div class="panel-title">Обращения покупателей</div><div class="panel-sub">Новые обращения из личного кабинета покупателя сразу попадают сюда</div></div>' +
        '<div class="chips-row" id="tkChips">' + chips.map(function (c) {
          return '<button class="chip' + (state.ticketFilter === c[0] ? ' active' : '') + '" type="button" data-tkfilter="' + c[0] + '">' + c[1] + '<span class="n">' + counts[c[0]] + '</span></button>';
        }).join('') + '</div></div>' +
        '<div id="tkList" style="margin-top:8px">' + (list.length ? list.map(ticketCard).join('') : emptyBox('lifebuoy', 'Обращений нет', 'В этой категории пока нет тикетов.')) + '</div></div>';

    $('#tkChips').addEventListener('click', function (e) {
      const chip = e.target.closest('[data-tkfilter]');
      if (!chip) return;
      state.ticketFilter = chip.getAttribute('data-tkfilter');
      renderSupport();
    });
    const tab = $('#tab-support');
    tab.querySelectorAll('[data-ticket-input]').forEach(function (inp) {
      inp.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); sendTicketReply(inp.getAttribute('data-ticket-input')); }
      });
    });
  }

  function sendTicketReply(id) {
    const input = document.querySelector('[data-ticket-input="' + id + '"]');
    if (!input) return;
    const text = input.value.trim();
    if (text.length < 2) { PM.toast('Напишите текст ответа', 'error'); input.focus(); return; }
    PM.replyTicket(id, text, 'Поддержка');
    PM.toast('Ответ отправлен покупателю');
    updateChrome();
    renderSupport();
  }

  /* ======================= НАСТРОЙКИ ======================= */
  function renderSettings() {
    const s = PM.db.settings;
    const sw = function (id, checked) {
      return '<label class="switch"><input type="checkbox" id="' + id + '"' + (checked ? ' checked' : '') + '><span></span></label>';
    };

    $('#tab-settings').innerHTML =
      '<div class="greet"><div><h1>Настройки платформы</h1><p>Параметры комиссии, доставки и уведомлений</p></div></div>' +
      '<div class="grid-2">' +
        '<div class="panel"><div class="panel-head"><div><div class="panel-title">Основные параметры</div><div class="panel-sub">Действуют для всех аптек и покупателей</div></div></div>' +
          '<div class="panel-body"><div class="form-grid">' +
            '<div class="field full"><label for="setName">Название платформы</label><input class="input" id="setName" type="text" maxlength="40" value="' + PM.esc(s.platformName) + '"></div>' +
            '<div class="field"><label for="setCommission">Комиссия платформы, %</label><input class="input" id="setCommission" type="number" min="0" max="50" step="0.5" value="' + s.commission + '"><span class="hint">Удерживается с каждого заказа аптеки</span></div>' +
            '<div class="field"><label for="setFreeFrom">Бесплатная доставка от, ₽</label><input class="input" id="setFreeFrom" type="number" min="0" step="50" value="' + s.freeDeliveryFrom + '"><span class="hint">Порог суммы товаров для бесплатной доставки</span></div>' +
            '<div class="field"><label for="setDeliveryFee">Стоимость доставки, ₽</label><input class="input" id="setDeliveryFee" type="number" min="0" step="10" value="' + s.deliveryFee + '"><span class="hint">Если заказ дешевле порога</span></div>' +
          '</div></div></div>' +
        '<div class="stack" style="margin-top:0">' +
          '<div class="panel"><div class="panel-head"><div><div class="panel-title">Автоматизация и уведомления</div></div></div><div class="panel-body">' +
            '<div class="settings-row"><div><b>Автоподтверждение заказов</b><small>Новые заказы покупателей автоматически получают статус «Подтверждён»</small></div>' + sw('setAutoConfirm', s.autoConfirm) + '</div>' +
            '<div class="settings-row"><div><b>Email-уведомления</b><small>Отправлять служебные письма администраторам платформы</small></div>' + sw('setNotifyEmail', s.notifyEmail) + '</div>' +
            '<div class="settings-row"><div><b>Push-уведомления</b><small>Оповещать о новых заказах, обращениях и отзывах</small></div>' + sw('setNotifyPush', s.notifyPush) + '</div>' +
          '</div></div>' +
          '<div class="panel"><div class="panel-head"><div><div class="panel-title">Демо-данные</div></div></div><div class="panel-body">' +
            '<p class="small muted" style="line-height:1.6;margin-bottom:14px">Все данные хранятся локально в браузере. Сброс вернёт исходные демонстрационные данные платформы: товары, аптеки, заказы, акции и обращения.</p>' +
            '<button class="btn btn-danger" type="button" id="adminReset">' + PM.icon('refresh') + ' Сбросить демо-данные</button>' +
          '</div></div>' +
        '</div>' +
      '</div>' +
      '<div class="panel mt-14"><div class="panel-body" style="display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap">' +
        '<div class="row" style="gap:12px"><span class="mod-ic">' + PM.icon('shield') + '</span><div><b>Изменения вступают в силу сразу после сохранения</b><div class="small muted">Комиссия влияет на расчёты в разделе «Платежи», порог доставки — на корзину покупателя.</div></div></div>' +
        '<button class="btn btn-primary btn-lg" type="button" id="setSave">' + PM.icon('save') + ' Сохранить настройки</button>' +
      '</div></div>';

    $('#setSave').addEventListener('click', function () {
      const name = $('#setName').value.trim();
      const commission = Number($('#setCommission').value);
      const freeFrom = Number($('#setFreeFrom').value);
      const fee = Number($('#setDeliveryFee').value);
      if (name.length < 2) { PM.toast('Укажите название платформы', 'error'); return; }
      if (!(commission >= 0 && commission <= 50)) { PM.toast('Комиссия должна быть от 0 до 50%', 'error'); return; }
      if (!(freeFrom >= 0) || !(fee >= 0)) { PM.toast('Суммы доставки не могут быть отрицательными', 'error'); return; }
      PM.updateSettings({
        platformName: name,
        commission: commission,
        freeDeliveryFrom: Math.round(freeFrom),
        deliveryFee: Math.round(fee),
        autoConfirm: $('#setAutoConfirm').checked,
        notifyEmail: $('#setNotifyEmail').checked,
        notifyPush: $('#setNotifyPush').checked
      });
      PM.toast('Настройки платформы сохранены');
      renderSettings();
    });

    $('#adminReset').addEventListener('click', function () {
      PM.confirm({
        title: 'Сбросить демо-данные?',
        text: 'Все изменения (заказы, товары, аптеки, акции, обращения и настройки) будут заменены исходными демонстрационными данными.',
        confirmText: 'Сбросить',
        danger: true
      }).then(function (ok) {
        if (!ok) return;
        PM.reset();
        location.reload();
      });
    });
  }

  /* ======================= ОБЩЕЕ ======================= */
  function updateChrome() {
    const newOrders = PM.db.orders.filter(function (o) { return o.status === 'new'; }).length;
    document.querySelectorAll('[data-nav-count="orders"]').forEach(function (el) {
      el.textContent = newOrders;
      el.hidden = newOrders <= 0;
    });
    const openTickets = PM.db.tickets.filter(function (t) { return t.status !== 'closed'; }).length;
    document.querySelectorAll('[data-nav-count="support"]').forEach(function (el) {
      el.textContent = openTickets;
      el.hidden = openTickets <= 0;
    });
    const bell = $('#bellRed');
    if (bell) bell.style.display = openTickets > 0 ? '' : 'none';
  }

  const renderers = {
    dashboard: renderDashboard, users: renderUsers, pharmacies: renderPharmacies, products: renderProducts,
    orders: renderOrders, payments: renderPayments, analytics: renderAnalytics, promotions: renderPromotions,
    support: renderSupport, settings: renderSettings
  };
  let tabsApi = null;

  function refreshCurrent() {
    const tab = tabsApi ? tabsApi.current() : 'dashboard';
    if (renderers[tab]) renderers[tab]();
  }

  /* ======================= ДЕЛЕГИРОВАННЫЕ СОБЫТИЯ ======================= */
  const content = $('#content');

  content.addEventListener('click', function (e) {
    let btn;

    if ((btn = e.target.closest('[data-user-block]'))) {
      const id = btn.getAttribute('data-user-block');
      const u = PM.db.users.find(function (x) { return x.id === id; });
      if (!u) return;
      PM.confirm({
        title: 'Заблокировать пользователя?',
        text: '«' + u.name + '» потеряет доступ к личному кабинету и не сможет оформлять заказы.',
        confirmText: 'Заблокировать', danger: true
      }).then(function (ok) {
        if (!ok) return;
        PM.setUserStatus(id, 'blocked');
        PM.toast('Пользователь «' + u.name + '» заблокирован');
        renderUsers();
      });
      return;
    }

    if ((btn = e.target.closest('[data-user-unblock]'))) {
      const id = btn.getAttribute('data-user-unblock');
      PM.setUserStatus(id, 'active');
      PM.toast('Доступ пользователя восстановлен');
      renderUsers();
      return;
    }

    if ((btn = e.target.closest('[data-ph-confirm]'))) {
      const id = btn.getAttribute('data-ph-confirm');
      const ph = PM.pharmacy(id);
      if (!ph) return;
      PM.setPharmacyStatus(id, 'active');
      PM.toast('Аптека «' + ph.name + '» подтверждена и допущена к продажам');
      renderPharmacies();
      return;
    }

    if ((btn = e.target.closest('[data-ph-block]'))) {
      const id = btn.getAttribute('data-ph-block');
      const ph = PM.pharmacy(id);
      if (!ph) return;
      PM.confirm({
        title: 'Заблокировать аптеку?',
        text: '«' + ph.name + '» перестанет принимать заказы и будет скрыта с платформы до разблокировки.',
        confirmText: 'Заблокировать', danger: true
      }).then(function (ok) {
        if (!ok) return;
        PM.setPharmacyStatus(id, 'blocked');
        PM.toast('Аптека «' + ph.name + '» заблокирована');
        renderPharmacies();
      });
      return;
    }

    if ((btn = e.target.closest('[data-ph-unblock]'))) {
      const id = btn.getAttribute('data-ph-unblock');
      const ph = PM.pharmacy(id);
      PM.setPharmacyStatus(id, 'active');
      PM.toast('Аптека «' + (ph ? ph.name : '') + '» разблокирована');
      renderPharmacies();
      return;
    }

    if ((btn = e.target.closest('[data-ap-del]'))) {
      const id = btn.getAttribute('data-ap-del');
      const p = PM.product(id);
      if (!p) return;
      PM.confirm({
        title: 'Удалить товар с платформы?',
        text: '«' + p.name + '» будет удалён из каталога, корзин и избранного покупателей. Это действие нельзя отменить.',
        confirmText: 'Удалить товар', danger: true
      }).then(function (ok) {
        if (!ok) return;
        PM.deleteProduct(id);
        PM.toast('Товар «' + p.name + '» удалён с платформы');
        renderProducts();
      });
      return;
    }

    if ((btn = e.target.closest('[data-promo-del]'))) {
      const id = btn.getAttribute('data-promo-del');
      const pr = PM.db.promotions.find(function (x) { return x.id === id; });
      if (!pr) return;
      PM.confirm({
        title: 'Удалить акцию?',
        text: '«' + pr.title + '» будет удалена из промо-раздела' + (pr.code ? ', а промокод ' + pr.code + ' перестанет действовать в корзине.' : '.'),
        confirmText: 'Удалить акцию', danger: true
      }).then(function (ok) {
        if (!ok) return;
        PM.deletePromo(id);
        PM.toast('Акция «' + pr.title + '» удалена');
        renderPromotions();
        updateChrome();
      });
      return;
    }

    if ((btn = e.target.closest('[data-ticket-reply]'))) {
      sendTicketReply(btn.getAttribute('data-ticket-reply'));
      return;
    }

    if ((btn = e.target.closest('[data-ticket-progress]'))) {
      const id = btn.getAttribute('data-ticket-progress');
      PM.setTicketStatus(id, 'progress');
      PM.toast('Обращение ' + id + ' взято в работу');
      updateChrome();
      renderSupport();
      return;
    }

    if ((btn = e.target.closest('[data-ticket-close]'))) {
      const id = btn.getAttribute('data-ticket-close');
      PM.setTicketStatus(id, 'closed');
      PM.toast('Обращение ' + id + ' закрыто');
      updateChrome();
      renderSupport();
      return;
    }

    if ((btn = e.target.closest('[data-ticket-reopen]'))) {
      const id = btn.getAttribute('data-ticket-reopen');
      PM.setTicketStatus(id, 'open');
      PM.toast('Обращение ' + id + ' переоткрыто');
      updateChrome();
      renderSupport();
      return;
    }
  });

  content.addEventListener('change', function (e) {
    const sel = e.target.closest('[data-order-status]');
    if (sel) {
      const id = sel.getAttribute('data-order-status');
      const status = sel.value;
      if (!PM.STATUSES[status]) return;
      PM.updateOrderStatus(id, status);
      PM.toast('Заказ №' + id + ': статус «' + PM.STATUSES[status].label + '»');
      updateChrome();
      refreshCurrent();
      return;
    }

    const toggle = e.target.closest('[data-promo-toggle]');
    if (toggle) {
      const pr = PM.togglePromo(toggle.getAttribute('data-promo-toggle'));
      if (!pr) return;
      PM.toast(pr.active ? 'Акция «' + pr.title + '» включена' : 'Акция «' + pr.title + '» выключена');
      renderPromotions();
      updateChrome();
    }
  });

  document.addEventListener('DOMContentLoaded', function () {
    updateChrome();
    tabsApi = PM.dashTabs({
      tabs: TABS,
      defaultTab: 'dashboard',
      titles: TITLES,
      onShow: function (tab) { if (renderers[tab]) renderers[tab](); }
    });
  });
})();
