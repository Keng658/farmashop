/* Личный кабинет аптеки */
(function () {
  'use strict';
  const PM = window.PM;
  const PH_ID = PM.db.pharmacyId || 'ph1';
  const $ = function (sel, root) { return (root || document).querySelector(sel); };
  const TABS = ['home', 'orders', 'products', 'prices', 'analytics', 'reviews', 'profile', 'settings'];
  const TITLES = { home: 'Главная', orders: 'Заказы', products: 'Товары', prices: 'Цены', analytics: 'Аналитика', reviews: 'Отзывы', profile: 'Профиль аптеки', settings: 'Настройки' };

  const state = { orderFilter: 'all', orderQuery: '', prodQuery: '', prodCat: 'all', revFilter: 'all' };

  function ph() { return PM.pharmacy(PH_ID) || { name: 'Аптека', license: '—', rating: 0, city: '', address: '', phone: '', email: '', hours: '', about: '', joined: '' }; }
  function phProducts() { return PM.db.products.filter(function (p) { return p.pharmacyId === PH_ID; }); }
  function phOrderIds() { return phProducts().map(function (p) { return p.id; }); }
  function phReviews() {
    const ids = phOrderIds();
    return PM.db.reviews.filter(function (r) { return ids.indexOf(r.productId) !== -1; }).sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
  }
  function sortedOrders() {
    return PM.pharmacyOrders(PH_ID).slice().sort(function (a, b) { return String(b.id).localeCompare(String(a.id)); });
  }
  function todayLabel() {
    return new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
  }

  function kpiCard(o) {
    return '<div class="kpi"><div class="kpi-top"><span class="kpi-ic ' + o.color + '">' + PM.icon(o.icon) + '</span>' +
      (o.trend ? '<span class="kpi-trend' + (o.trendDown ? ' down' : '') + '">' + (o.trendDown ? '' : '') + PM.esc(o.trend) + '</span>' : '') +
      '</div><div class="kpi-label">' + PM.esc(o.label) + '</div><div class="kpi-value">' + o.value + '</div>' +
      (o.sub ? '<div class="kpi-sub">' + PM.esc(o.sub) + '</div>' : '') + '</div>';
  }

  function hbars(items, fmt) {
    if (!items.length) return '<div class="empty" style="padding:24px 10px"><p>Пока нет данных для отображения</p></div>';
    const max = Math.max.apply(null, items.map(function (i) { return i.value; })) || 1;
    return '<div class="hbars">' + items.map(function (it, i) {
      return '<div class="hbar"><div class="hbar-top"><span>' + PM.esc(it.label) + '</span><b>' + fmt(it.value) + '</b></div>' +
        '<div class="hbar-track"><div class="hbar-fill c' + ((i % 5) + 1) + '" style="width:' + Math.max(3, Math.round(it.value / max * 100)) + '%"></div></div></div>';
    }).join('') + '</div>';
  }

  /* ======================= ГЛАВНАЯ ======================= */
  function renderHome() {
    const p = ph(), st = PM.pharmacyStats(PH_ID);
    const orders = sortedOrders();
    const recent = orders.slice(0, 5);
    const week = PM.weeklyOrders(PH_ID).map(function (d) { return { label: d.label, value: d.value }; });
    const top = PM.topProducts(st.orders, 5);
    const revs = phReviews();
    const unanswered = revs.filter(function (r) { return !r.reply; }).length;
    const newToday = orders.filter(function (o) { return o.status === 'new'; }).length;

    $('#tab-home').innerHTML =
      '<div class="greet"><div><h1>Добро пожаловать, ' + PM.esc(p.name) + '!</h1><p>Вот что происходит в вашей аптеке сегодня, ' + todayLabel() + '</p></div>' +
        '<div class="greet-actions"><button class="btn btn-outline" type="button" data-goto="products">' + PM.icon('plus') + ' Добавить товар</button><button class="btn btn-primary" type="button" data-goto="orders">' + PM.icon('cart') + ' Перейти к заказам</button></div></div>' +

      '<div class="kpi-grid">' +
        kpiCard({ icon: 'cart', color: 'c-green', label: 'Новые заказы', value: st.newCount, sub: 'Ожидают подтверждения', trend: newToday ? 'требуют внимания' : '' }) +
        kpiCard({ icon: 'box', color: 'c-blue', label: 'Продано товаров', value: PM.fmtNum(st.sold), sub: 'за всё время работы' }) +
        kpiCard({ icon: 'wallet', color: 'c-amber', label: 'Выручка', value: PM.fmt(st.revenue), sub: 'без учёта отменённых заказов' }) +
        kpiCard({ icon: 'star', color: 'c-violet', label: 'Рейтинг аптеки', value: Number(st.rating).toFixed(1), sub: revs.length + ' ' + PM.plural(revs.length, ['отзыв', 'отзыва', 'отзывов']) + ' покупателей' }) +
      '</div>' +

      '<div class="grid-2-1">' +
        '<div class="panel">' +
          '<div class="panel-head"><div><div class="panel-title">Последние заказы</div><div class="panel-sub">Всего заказов в кабинете: ' + orders.length + '</div></div>' +
          '<button class="panel-foot-link" type="button" data-goto="orders">Все заказы ' + PM.icon('arrowRight') + '</button></div>' +
          '<div class="table-wrap">' + ordersTable(recent, false) + '</div>' +
        '</div>' +
        '<div class="stack" style="margin-top:0">' +
          '<div class="panel"><div class="panel-body">' +
            '<div class="row" style="align-items:flex-start;gap:13px">' +
              '<span class="mod-ic" style="width:46px;height:46px;border-radius:14px">' + PM.icon('shield') + '</span>' +
              '<div class="grow"><div class="panel-title" style="font-size:15.5px">Ваша аптека проверена и лицензирована</div>' +
              '<div class="panel-sub">Лицензия № ' + PM.esc(p.license) + '</div></div>' +
            '</div>' +
            '<p class="small muted" style="margin-top:12px;line-height:1.55">Документы подтверждены модератором платформы. Покупатели видят отметку «Проверена» в карточках ваших товаров.</p>' +
            '<div class="row wrap" style="margin-top:12px"><span class="badge badge-green">' + PM.icon('check') + ' Действующая лицензия</span><span class="badge badge-green">' + PM.icon('award') + ' Проверенный партнёр</span></div>' +
            '<button class="btn btn-outline btn-sm" type="button" data-goto="profile" style="margin-top:14px">Подробнее о профиле ' + PM.icon('arrowRight') + '</button>' +
          '</div></div>' +
          '<div class="compliance" style="margin-top:0;padding:18px 18px">' +
            '<div class="mod-ic" style="background:rgba(255,255,255,.14);color:#b9f5cc;width:42px;height:42px;border-radius:12px">' + PM.icon('award') + '</div>' +
            '<div><b style="font-size:13.5px;display:block">Соответствие требованиям законодательства РФ</b><small style="color:#bfe9cf;font-size:12px">Регулярно проверяем ассортимент и условия хранения</small></div>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="grid-2">' +
        '<div class="panel">' +
          '<div class="panel-head"><div><div class="panel-title">Заказы за последние 7 дней</div><div class="panel-sub">Количество заказов по дням недели</div></div>' +
            '<button class="panel-foot-link" type="button" data-goto="analytics">Аналитика ' + PM.icon('arrowRight') + '</button></div>' +
          '<div class="panel-body">' + PM.colChart(week) + '</div>' +
        '</div>' +
        '<div class="panel">' +
          '<div class="panel-head"><div><div class="panel-title">Топ товаров по выручке</div><div class="panel-sub">Лидеры продаж вашей аптеки</div></div>' +
            '<button class="panel-foot-link" type="button" data-goto="products">Товары ' + PM.icon('arrowRight') + '</button></div>' +
          '<div class="panel-body">' + topProductsList(top) + '</div>' +
        '</div>' +
      '</div>' +
      (unanswered ? '<div class="panel mt-14" style="display:flex;align-items:center;gap:12px;padding:14px 18px;background:#fffaf0;border-color:#f6e3bd"><span class="mod-ic" style="background:#fef3d7;color:#c98a00">' + PM.icon('star') + '</span><div class="grow small"><b>Есть отзывы без ответа: ' + unanswered + '</b><div class="muted">Покупатели ценят быструю обратную связь — ответьте на отзывы.</div></div><button class="btn btn-outline btn-sm" type="button" data-goto="reviews">К отзывам</button></div>' : '');
  }

  function topProductsList(top) {
    if (!top.length) return '<div class="empty" style="padding:24px 10px"><p>Продаж пока нет</p></div>';
    const max = Math.max.apply(null, top.map(function (t) { return t.revenue; })) || 1;
    return '<div style="display:grid;gap:14px">' + top.map(function (t) {
      return '<div class="row" style="gap:11px">' +
        '<span class="mini-art">' + PM.art(t) + '</span>' +
        '<div class="grow" style="min-width:0"><div class="row-between" style="gap:8px"><b style="font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + PM.esc(t.name) + '</b><b style="font-size:13.5px;white-space:nowrap">' + PM.fmt(t.revenue) + '</b></div>' +
        '<div class="hbar-track" style="margin-top:6px;height:6px"><div class="hbar-fill" style="width:' + Math.max(6, Math.round(t.revenue / max * 100)) + '%"></div></div>' +
        '<div class="small muted" style="margin-top:4px">Продано: ' + t.qty + ' шт.</div></div>' +
      '</div>';
    }).join('') + '</div>';
  }

  function orderActions(o) {
    const next = PM.NEXT_STATUS[o.status] || [];
    const view = '<button class="icon-btn" type="button" data-order-view="' + o.id + '" title="Подробнее о заказе" aria-label="Подробнее о заказе ' + o.id + '">' + PM.icon('eye') + '</button>';
    if (!next.length) {
      return '<span class="muted small">' + (o.status === 'delivered' ? 'Выполнен' : 'Закрыт') + '</span>' + view;
    }
    return next.map(function (st) {
      return '<button class="btn btn-xs ' + (st === 'cancelled' ? 'btn-outline' : 'btn-primary') + '" type="button" data-order-action="' + o.id + '|' + st + '">' + PM.STATUS_ACTION[st] + '</button>';
    }).join('') + view;
  }

  function ordersTable(list, withActions) {
    if (!list.length) {
      return '<div class="empty"><span class="empty-ic">' + PM.icon('cart') + '</span><h3>Заказов не найдено</h3><p>Попробуйте изменить фильтр или поисковый запрос.</p></div>';
    }
    return '<table class="table"><thead><tr><th>Заказ</th><th>Покупатель</th><th>Сумма</th><th>Статус</th><th style="text-align:right">Действия</th></tr></thead><tbody>' +
      list.map(function (o) {
        const act = withActions ? orderActions(o) : '<button class="icon-btn" type="button" data-order-view="' + o.id + '" title="Подробнее о заказе" aria-label="Подробнее о заказе ' + o.id + '">' + PM.icon('eye') + '</button>';
        return '<tr>' +
          '<td><button type="button" class="panel-foot-link" style="padding:0;font-size:14px" data-order-view="' + o.id + '">№' + PM.esc(o.id) + '</button><div class="muted" style="font-size:12px;margin-top:2px">' + PM.formatDate(o.date) + '</div></td>' +
          '<td><div class="strong">' + PM.esc(o.customer) + '</div><div class="muted">' + PM.esc(o.phone) + '</div></td>' +
          '<td class="num strong">' + PM.fmt(o.total) + '</td>' +
          '<td>' + PM.statusBadge(o.status) + '</td>' +
          '<td><div class="row-actions" style="justify-content:flex-end">' + act + '</div></td>' +
        '</tr>';
      }).join('') + '</tbody></table>';
  }

  /* ======================= ЗАКАЗЫ ======================= */
  function filteredOrders() {
    const q = state.orderQuery.trim().toLowerCase();
    let list = sortedOrders();
    if (state.orderFilter !== 'all') list = list.filter(function (o) { return o.status === state.orderFilter; });
    if (q) list = list.filter(function (o) {
      return (o.id + ' ' + o.customer + ' ' + o.phone).toLowerCase().indexOf(q) !== -1;
    });
    return list;
  }

  function renderOrders() {
    const all = sortedOrders();
    const counts = { all: all.length };
    Object.keys(PM.STATUSES).forEach(function (k) { counts[k] = all.filter(function (o) { return o.status === k; }).length; });
    const chips = [{ key: 'all', label: 'Все' }].concat(Object.keys(PM.STATUSES).map(function (k) { return { key: k, label: PM.STATUSES[k].label }; }));

    $('#tab-orders').innerHTML =
      '<div class="greet"><div><h1>Заказы</h1><p>Подтверждайте, собирайте и передавайте заказы в доставку</p></div></div>' +
      '<div class="panel"><div class="panel-body" style="padding-bottom:8px">' +
        '<div class="toolbar">' +
          '<div class="search-box">' + PM.icon('search') + '<input class="input" id="ordSearch" type="search" placeholder="Поиск по номеру, покупателю или телефону" value="' + PM.esc(state.orderQuery) + '"></div>' +
          '<div class="chips-row" id="ordChips">' + chips.map(function (c) {
            return '<button class="chip' + (state.orderFilter === c.key ? ' active' : '') + '" type="button" data-ofilter="' + c.key + '">' + PM.esc(c.label) + '<span class="n">' + (counts[c.key] || 0) + '</span></button>';
          }).join('') + '</div>' +
        '</div>' +
      '</div><div id="ordersTableWrap" class="table-wrap"></div></div>';

    updateOrdersView();

    const search = $('#ordSearch');
    search.addEventListener('input', function () { state.orderQuery = search.value; updateOrdersView(); });
    $('#ordChips').addEventListener('click', function (e) {
      const chip = e.target.closest('[data-ofilter]');
      if (!chip) return;
      state.orderFilter = chip.getAttribute('data-ofilter');
      $('#ordChips').querySelectorAll('[data-ofilter]').forEach(function (c) { c.classList.toggle('active', c === chip); });
      updateOrdersView();
    });
  }

  function updateOrdersView() {
    const wrap = $('#ordersTableWrap');
    if (!wrap) return;
    wrap.innerHTML = ordersTable(filteredOrders(), true);
  }

  /* ======================= ТОВАРЫ ======================= */
  function renderProducts() {
    const all = phProducts();
    $('#tab-products').innerHTML =
      '<div class="greet"><div><h1>Товары</h1><p>' + all.length + ' ' + PM.plural(all.length, ['товар', 'товара', 'товаров']) + ' в ассортименте вашей аптеки</p></div>' +
        '<div class="greet-actions"><button class="btn btn-primary" type="button" id="prodAdd">' + PM.icon('plus') + ' Добавить товар</button></div></div>' +
      '<div class="panel"><div class="panel-body" style="padding-bottom:6px">' +
        '<div class="toolbar" style="margin-bottom:0">' +
          '<div class="search-box">' + PM.icon('search') + '<input class="input" id="prodSearch" type="search" placeholder="Поиск по названию или категории" value="' + PM.esc(state.prodQuery) + '"></div>' +
          '<select class="select" id="prodCat" style="max-width:240px"><option value="all">Все категории</option>' +
            PM.CATEGORIES.map(function (c) { return '<option value="' + PM.esc(c) + '"' + (state.prodCat === c ? ' selected' : '') + '>' + PM.esc(c) + '</option>'; }).join('') +
          '</select>' +
        '</div>' +
      '</div><div id="prodTableWrap" class="table-wrap"></div></div>';

    updateProdTable();
    const search = $('#prodSearch');
    search.addEventListener('input', function () { state.prodQuery = search.value; updateProdTable(); });
    const cat = $('#prodCat');
    cat.addEventListener('change', function () { state.prodCat = cat.value; updateProdTable(); });
    $('#prodAdd').addEventListener('click', function () { openProductModal(null); });
  }

  function filteredProducts() {
    const q = state.prodQuery.trim().toLowerCase();
    return phProducts().filter(function (p) {
      if (state.prodCat !== 'all' && p.category !== state.prodCat) return false;
      if (q && (p.name + ' ' + p.subtitle + ' ' + p.category).toLowerCase().indexOf(q) === -1) return false;
      return true;
    });
  }

  function updateProdTable() {
    const wrap = $('#prodTableWrap');
    if (!wrap) return;
    const list = filteredProducts();
    if (!list.length) {
      wrap.innerHTML = '<div class="empty"><span class="empty-ic">' + PM.icon('box') + '</span><h3>Товары не найдены</h3><p>Измените запрос или добавьте новый товар в ассортимент.</p><button class="btn btn-primary" type="button" onclick="document.getElementById(\'prodAdd\').click()">' + PM.icon('plus') + ' Добавить товар</button></div>';
      return;
    }
    wrap.innerHTML = '<table class="table"><thead><tr><th>Товар</th><th>Категория</th><th>Цена</th><th>Остаток</th><th>Статус</th><th style="text-align:right">Действия</th></tr></thead><tbody>' +
      list.map(function (p) {
        const stockBadge = p.stock <= 0 ? '<span class="badge badge-red"><i class="dot"></i>Нет в наличии</span>'
          : (p.stock < 25 ? '<span class="badge badge-amber"><i class="dot"></i>Заканчивается</span>' : '<span class="badge badge-green"><i class="dot"></i>В наличии</span>');
        return '<tr>' +
          '<td><div class="cell-prod"><span class="mini-art">' + PM.art(p) + '</span><div style="min-width:0"><b>' + PM.esc(p.name) + '</b><small>' + PM.esc(p.subtitle) + '</small></div></div></td>' +
          '<td><span class="badge badge-gray">' + PM.esc(p.category) + '</span></td>' +
          '<td class="num strong">' + PM.fmt(p.price) + '</td>' +
          '<td class="num">' + p.stock + ' шт.</td>' +
          '<td>' + stockBadge + '</td>' +
          '<td><div class="row-actions" style="justify-content:flex-end">' +
            '<button class="icon-btn" type="button" data-prod-edit="' + p.id + '" title="Редактировать" aria-label="Редактировать ' + PM.esc(p.name) + '">' + PM.icon('edit') + '</button>' +
            '<button class="icon-btn danger" type="button" data-prod-del="' + p.id + '" title="Удалить" aria-label="Удалить ' + PM.esc(p.name) + '">' + PM.icon('trash') + '</button>' +
          '</div></td>' +
        '</tr>';
      }).join('') + '</tbody></table>';
  }

  function openProductModal(p) {
    const isEdit = !!p;
    const arts = [['blister', 'Блистер'], ['bottle', 'Флакон'], ['box', 'Коробка'], ['capsule', 'Капсула'], ['spray', 'Спрей'], ['tube', 'Тюбик'], ['jar', 'Баночка']];
    const tints = [['mint', 'Мятный'], ['blue', 'Голубой'], ['amber', 'Янтарный'], ['violet', 'Сиреневый'], ['rose', 'Розовый'], ['teal', 'Бирюзовый'], ['sky', 'Небесный'], ['lime', 'Лаймовый'], ['slate', 'Серый']];
    const body =
      '<div class="form-grid">' +
        '<div class="field full"><label for="mpName">Название товара *</label><input class="input" id="mpName" type="text" maxlength="60" value="' + PM.esc(isEdit ? p.name : '') + '" placeholder="Например, Витамин D3"></div>' +
        '<div class="field"><label for="mpSub">Фасовка / форма</label><input class="input" id="mpSub" type="text" maxlength="60" value="' + PM.esc(isEdit ? p.subtitle : '') + '" placeholder="2000 МЕ, 60 капсул"></div>' +
        '<div class="field"><label for="mpCat">Категория</label><select class="select" id="mpCat">' + PM.CATEGORIES.map(function (c) { return '<option' + (isEdit && p.category === c ? ' selected' : '') + '>' + PM.esc(c) + '</option>'; }).join('') + '</select></div>' +
        '<div class="field"><label for="mpPrice">Цена, ₽ *</label><input class="input" id="mpPrice" type="number" min="1" value="' + (isEdit ? p.price : '') + '" placeholder="299"></div>' +
        '<div class="field"><label for="mpOld">Цена до скидки, ₽</label><input class="input" id="mpOld" type="number" min="0" value="' + (isEdit && p.oldPrice ? p.oldPrice : '') + '" placeholder="399"><span class="hint">Если больше цены — скидка посчитается автоматически</span></div>' +
        '<div class="field"><label for="mpStock">Остаток, шт.</label><input class="input" id="mpStock" type="number" min="0" value="' + (isEdit ? p.stock : '50') + '"></div>' +
        '<div class="field"><label for="mpBadge">Метка</label><input class="input" id="mpBadge" type="text" maxlength="12" value="' + PM.esc(isEdit ? p.badge : '') + '" placeholder="Хит"></div>' +
        '<div class="field"><label for="mpArt">Иллюстрация</label><select class="select" id="mpArt">' + arts.map(function (a) { return '<option value="' + a[0] + '"' + (isEdit && p.art === a[0] ? ' selected' : '') + '>' + a[1] + '</option>'; }).join('') + '</select></div>' +
        '<div class="field"><label for="mpTint">Цвет упаковки</label><select class="select" id="mpTint">' + tints.map(function (t) { return '<option value="' + t[0] + '"' + (isEdit && p.tint === t[0] ? ' selected' : '') + '>' + t[1] + '</option>'; }).join('') + '</select></div>' +
        '<div class="field full"><label for="mpDesc">Описание</label><textarea class="textarea" id="mpDesc" maxlength="600" placeholder="Кратко опишите действие и особенности товара">' + PM.esc(isEdit ? p.description : '') + '</textarea></div>' +
      '</div>';

    PM.openModal({
      title: isEdit ? 'Редактировать товар' : 'Новый товар',
      body: body,
      wide: true,
      footer: '<button class="btn btn-outline" type="button" data-modal-close>Отмена</button><button class="btn btn-primary" type="button" id="mpSave">' + PM.icon('save') + ' ' + (isEdit ? 'Сохранить' : 'Добавить товар') + '</button>',
      onOpen: function (wrap) {
        wrap.querySelector('#mpSave').addEventListener('click', function () {
          const name = wrap.querySelector('#mpName').value.trim();
          const price = Number(wrap.querySelector('#mpPrice').value);
          const oldPrice = Number(wrap.querySelector('#mpOld').value) || 0;
          const stock = Number(wrap.querySelector('#mpStock').value) || 0;
          if (name.length < 2) { PM.toast('Укажите название товара', 'error'); return; }
          if (!(price > 0)) { PM.toast('Цена должна быть больше нуля', 'error'); return; }
          if (oldPrice && oldPrice <= price) { PM.toast('Цена до скидки должна быть больше текущей цены', 'error'); return; }
          const data = {
            name: name,
            subtitle: wrap.querySelector('#mpSub').value.trim(),
            category: wrap.querySelector('#mpCat').value,
            price: price, oldPrice: oldPrice, stock: stock,
            badge: wrap.querySelector('#mpBadge').value.trim(),
            art: wrap.querySelector('#mpArt').value,
            tint: wrap.querySelector('#mpTint').value,
            description: wrap.querySelector('#mpDesc').value.trim()
          };
          if (isEdit) PM.updateProduct(p.id, data); else PM.addProduct(data);
          PM.closeModal();
          PM.toast(isEdit ? 'Товар обновлён' : 'Товар добавлен в каталог');
          state.prodQuery = ''; state.prodCat = 'all';
          renderProducts();
        });
      }
    });
  }

  /* ======================= ЦЕНЫ ======================= */
  function renderPrices() {
    const list = phProducts();
    const withDiscount = list.filter(function (p) { return p.oldPrice > p.price; }).length;
    $('#tab-prices').innerHTML =
      '<div class="greet"><div><h1>Цены</h1><p>Управляйте стоимостью товаров и скидками — изменения сразу видны покупателям</p></div></div>' +
      '<div class="kpi-grid" style="margin-bottom:14px">' +
        kpiCard({ icon: 'tag', color: 'c-green', label: 'Товаров в продаже', value: list.length, sub: 'в вашем ассортименте' }) +
        kpiCard({ icon: 'trendUp', color: 'c-amber', label: 'Со скидкой', value: withDiscount, sub: 'скидка считается от цены «до»' }) +
        kpiCard({ icon: 'wallet', color: 'c-blue', label: 'Средняя цена', value: list.length ? PM.fmt(list.reduce(function (s, p) { return s + p.price; }, 0) / list.length) : '—', sub: 'по всем товарам' }) +
        kpiCard({ icon: 'info', color: 'c-violet', label: 'Комиссия платформы', value: PM.db.settings.commission + '%', sub: 'удерживается с каждого заказа' }) +
      '</div>' +
      '<div class="panel"><div class="panel-head"><div><div class="panel-title">Прайс-лист</div><div class="panel-sub">Измените цену и нажмите «Сохранить»</div></div></div>' +
      '<div class="table-wrap"><table class="table"><thead><tr><th>Товар</th><th>Цена, ₽</th><th>Цена до скидки, ₽</th><th>Скидка</th><th style="text-align:right">Действие</th></tr></thead><tbody>' +
      list.map(function (p) {
        const d = PM.discountPercent(p);
        return '<tr data-price-row="' + p.id + '">' +
          '<td><div class="cell-prod"><span class="mini-art">' + PM.art(p) + '</span><div><b>' + PM.esc(p.name) + '</b><small>' + PM.esc(p.subtitle) + '</small></div></div></td>' +
          '<td><input class="input price-input" type="number" min="1" data-price-field="price" value="' + p.price + '" aria-label="Цена ' + PM.esc(p.name) + '"></td>' +
          '<td><input class="input price-input old" type="number" min="0" data-price-field="oldPrice" value="' + (p.oldPrice || '') + '" placeholder="—" aria-label="Цена до скидки ' + PM.esc(p.name) + '"></td>' +
          '<td><span class="discount-pill"' + (d ? '' : ' style="background:#eef2ef;color:var(--muted)"') + '>' + (d ? '−' + d + '%' : 'Без скидки') + '</span></td>' +
          '<td><div class="row-actions" style="justify-content:flex-end"><button class="btn btn-primary btn-xs" type="button" data-price-save="' + p.id + '">' + PM.icon('save') + ' Сохранить</button></div></td>' +
        '</tr>';
      }).join('') + '</tbody></table></div></div>';

    const tab = $('#tab-prices');
    tab.querySelectorAll('[data-price-row]').forEach(function (row) {
      const priceEl = row.querySelector('[data-price-field="price"]');
      const oldEl = row.querySelector('[data-price-field="oldPrice"]');
      const pill = row.querySelector('.discount-pill');
      const update = function () {
        const pr = Number(priceEl.value), old = Number(oldEl.value);
        const d = old > pr && pr > 0 ? Math.round((1 - pr / old) * 100) : 0;
        pill.textContent = d ? '−' + d + '%' : 'Без скидки';
        pill.style.background = d ? '#ffece8' : '#eef2ef';
        pill.style.color = d ? '#d14328' : 'var(--muted)';
      };
      priceEl.addEventListener('input', update);
      oldEl.addEventListener('input', update);
    });
  }

  /* ======================= АНАЛИТИКА ======================= */
  function renderAnalytics() {
    const st = PM.pharmacyStats(PH_ID);
    const orders = st.orders;
    const cats = PM.ordersByCategory(orders);
    const totalCat = cats.reduce(function (s, c) { return s + c.value; }, 0) || 1;
    const week = PM.weeklyOrders(PH_ID).map(function (d) { return { label: d.label, value: d.value }; });
    const top = PM.topProducts(orders, 6);
    const statusItems = Object.keys(PM.STATUSES).map(function (k) {
      return { label: PM.STATUSES[k].label, value: orders.filter(function (o) { return o.status === k; }).length };
    }).filter(function (x) { return x.value > 0; });

    $('#tab-analytics').innerHTML =
      '<div class="greet"><div><h1>Аналитика</h1><p>Продажи, выручка и структура заказов вашей аптеки</p></div>' +
        '<div class="greet-actions"><button class="btn btn-outline" type="button" id="exportCsv">' + PM.icon('download') + ' Экспорт заказов (CSV)</button></div></div>' +
      '<div class="kpi-grid">' +
        kpiCard({ icon: 'wallet', color: 'c-amber', label: 'Выручка', value: PM.fmt(st.revenue), sub: 'по всем неотменённым заказам' }) +
        kpiCard({ icon: 'card', color: 'c-blue', label: 'Средний чек', value: PM.fmt(st.avgCheck), sub: 'на один заказ' }) +
        kpiCard({ icon: 'cart', color: 'c-green', label: 'Заказов', value: orders.length, sub: 'из них доставлено: ' + st.deliveredCount }) +
        kpiCard({ icon: 'box', color: 'c-teal', label: 'Продано товаров', value: PM.fmtNum(st.sold), sub: 'штук в заказах' }) +
      '</div>' +
      '<div class="grid-2-1">' +
        '<div class="panel"><div class="panel-head"><div><div class="panel-title">Динамика заказов</div><div class="panel-sub">Заказы за последние 7 дней (без отменённых)</div></div></div>' +
          '<div class="panel-body">' + PM.colChart(week) + '</div></div>' +
        '<div class="panel"><div class="panel-head"><div><div class="panel-title">Выручка по категориям</div><div class="panel-sub">Доля категорий в общей выручке</div></div></div>' +
          '<div class="panel-body">' + hbars(cats.map(function (c) { return { label: c.name + ' · ' + Math.round(c.value / totalCat * 100) + '%', value: c.value }; }), function (v) { return PM.fmt(v); }) + '</div></div>' +
      '</div>' +
      '<div class="grid-2">' +
        '<div class="panel"><div class="panel-head"><div><div class="panel-title">Топ товаров</div><div class="panel-sub">По количеству проданных штук и выручке</div></div></div>' +
          '<div class="table-wrap"><table class="table"><thead><tr><th>Товар</th><th>Продано</th><th>Выручка</th></tr></thead><tbody>' +
            (top.length ? top.map(function (t) {
              return '<tr><td><div class="cell-prod"><span class="mini-art">' + PM.art(t) + '</span><div><b>' + PM.esc(t.name) + '</b><small>' + PM.esc(t.subtitle) + '</small></div></div></td><td class="num">' + t.qty + ' шт.</td><td class="num strong">' + PM.fmt(t.revenue) + '</td></tr>';
            }).join('') : '<tr><td colspan="3"><div class="empty" style="padding:24px"><p>Продаж пока нет</p></div></td></tr>') +
          '</tbody></table></div></div>' +
        '<div class="panel"><div class="panel-head"><div><div class="panel-title">Заказы по статусам</div><div class="panel-sub">Распределение всех заказов аптеки</div></div></div>' +
          '<div class="panel-body">' + hbars(statusItems, function (v) { return v + ' ' + PM.plural(v, ['заказ', 'заказа', 'заказов']); }) + '</div></div>' +
      '</div>';

    const exp = $('#exportCsv');
    if (exp) exp.addEventListener('click', exportOrdersCSV);
  }

  function exportOrdersCSV() {
    const rows = [['Номер', 'Дата', 'Покупатель', 'Телефон', 'Статус', 'Сумма, ₽']];
    sortedOrders().forEach(function (o) {
      rows.push([o.id, PM.formatDate(o.date), o.customer, o.phone, PM.STATUSES[o.status].label, String(o.total)]);
    });
    const csv = '\uFEFF' + rows.map(function (r) {
      return r.map(function (c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(';');
    }).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'zakazy-apteki-' + PM.todayISO() + '.csv';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    PM.toast('Файл CSV сформирован и скачан');
  }

  /* ======================= ОТЗЫВЫ ======================= */
  function renderReviews() {
    const all = phReviews();
    const unanswered = all.filter(function (r) { return !r.reply; }).length;
    const avg = all.length ? all.reduce(function (s, r) { return s + Number(r.rating); }, 0) / all.length : Number(ph().rating || 0);
    let list = all;
    if (state.revFilter === 'unanswered') list = all.filter(function (r) { return !r.reply; });
    if (state.revFilter === 'answered') list = all.filter(function (r) { return !!r.reply; });

    const filters = [['all', 'Все отзывы', all.length], ['unanswered', 'Без ответа', unanswered], ['answered', 'С ответом', all.length - unanswered]];

    $('#tab-reviews').innerHTML =
      '<div class="greet"><div><h1>Отзывы</h1><p>Отвечайте покупателям — это повышает доверие и рейтинг аптеки</p></div></div>' +
      '<div class="kpi-grid" style="margin-bottom:14px">' +
        kpiCard({ icon: 'star', color: 'c-amber', label: 'Средний рейтинг', value: avg.toFixed(1), sub: 'по отзывам ваших покупателей' }) +
        kpiCard({ icon: 'list', color: 'c-blue', label: 'Всего отзывов', value: all.length, sub: 'по товарам аптеки' }) +
        kpiCard({ icon: 'bell', color: 'c-rose', label: 'Ждут ответа', value: unanswered, sub: 'ответьте в течение дня' }) +
        kpiCard({ icon: 'check', color: 'c-green', label: 'Отвечено', value: all.length - unanswered, sub: 'отзывов с ответом аптеки' }) +
      '</div>' +
      '<div class="panel"><div class="panel-head"><div class="panel-title">Отзывы покупателей</div>' +
        '<div class="chips-row">' + filters.map(function (f) {
          return '<button class="chip' + (state.revFilter === f[0] ? ' active' : '') + '" type="button" data-rfilter="' + f[0] + '">' + f[1] + '<span class="n">' + f[2] + '</span></button>';
        }).join('') + '</div></div>' +
        '<div style="margin-top:8px">' + (list.length ? list.map(reviewRow).join('') : '<div class="empty"><span class="empty-ic">' + PM.icon('star') + '</span><h3>Здесь пока пусто</h3><p>Отзывы появятся, когда покупатели оценят ваши товары.</p></div>') + '</div>' +
      '</div>';

    const tab = $('#tab-reviews');
    tab.querySelectorAll('[data-rfilter]').forEach(function (b) {
      b.addEventListener('click', function () { state.revFilter = b.getAttribute('data-rfilter'); renderReviews(); });
    });
    tab.querySelectorAll('[data-reply-input]').forEach(function (inp) {
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); sendReply(inp.getAttribute('data-reply-input')); } });
    });
  }

  function reviewRow(r) {
    const prod = PM.product(r.productId);
    return '<div class="dash-review">' +
      '<div class="dr-head"><span class="avatar">' + PM.esc(PM.initials(r.author)) + '</span>' +
        '<div class="grow"><b>' + PM.esc(r.author) + '</b><div class="dr-product">' + PM.formatDate(r.date) + ' · ' + PM.esc(prod ? prod.name + ', ' + prod.subtitle : 'Товар') + '</div></div>' +
        PM.stars(r.rating) +
      '</div>' +
      '<p>' + PM.esc(r.text) + '</p>' +
      (r.reply
        ? '<div class="dr-reply"><b>Ваш ответ:</b> ' + PM.esc(r.reply) + '</div>'
        : '<div class="dr-form"><input class="input" type="text" maxlength="300" placeholder="Напишите ответ покупателю…" data-reply-input="' + r.id + '"><button class="btn btn-primary btn-sm" type="button" data-reply-send="' + r.id + '">Ответить</button></div>') +
    '</div>';
  }

  function sendReply(reviewId) {
    const input = document.querySelector('[data-reply-input="' + reviewId + '"]');
    if (!input) return;
    const text = input.value.trim();
    if (text.length < 2) { PM.toast('Напишите текст ответа', 'error'); input.focus(); return; }
    PM.replyReview(reviewId, text);
    PM.toast('Ответ опубликован');
    state.revFilter = 'all';
    renderReviews();
    updateChrome();
  }

  /* ======================= ПРОФИЛЬ АПТЕКИ ======================= */
  function renderProfile() {
    const p = ph();
    const st = PM.pharmacyStats(PH_ID);
    $('#tab-profile').innerHTML =
      '<div class="greet"><div><h1>Профиль аптеки</h1><p>Данные, которые покупатели видят в карточках ваших товаров</p></div></div>' +
      '<div class="grid-2-1">' +
        '<div class="panel"><div class="panel-head"><div class="panel-title">Основная информация</div></div>' +
          '<div class="panel-body"><form id="phProfileForm" class="form-grid">' +
            '<div class="field"><label for="phName">Название аптеки</label><input class="input" id="phName" type="text" value="' + PM.esc(p.name) + '"></div>' +
            '<div class="field"><label for="phPhone">Телефон</label><input class="input" id="phPhone" type="tel" value="' + PM.esc(p.phone) + '"></div>' +
            '<div class="field"><label for="phCity">Город</label><input class="input" id="phCity" type="text" value="' + PM.esc(p.city) + '"></div>' +
            '<div class="field"><label for="phEmail">Email</label><input class="input" id="phEmail" type="email" value="' + PM.esc(p.email) + '"></div>' +
            '<div class="field full"><label for="phAddress">Адрес</label><input class="input" id="phAddress" type="text" value="' + PM.esc(p.address) + '"></div>' +
            '<div class="field"><label for="phLicense">Номер лицензии</label><input class="input" id="phLicense" type="text" value="' + PM.esc(p.license) + '"></div>' +
            '<div class="field"><label for="phHours">Часы работы</label><input class="input" id="phHours" type="text" value="' + PM.esc(p.hours) + '"></div>' +
            '<div class="field full"><label for="phAbout">О аптеке</label><textarea class="textarea" id="phAbout" maxlength="500">' + PM.esc(p.about) + '</textarea></div>' +
            '<div class="full"><button class="btn btn-primary btn-lg" type="submit">' + PM.icon('save') + ' Сохранить профиль</button></div>' +
          '</form></div></div>' +
        '<div class="stack" style="margin-top:0">' +
          '<div class="panel"><div class="panel-body">' +
            '<div class="row" style="gap:12px"><span class="mod-ic" style="width:46px;height:46px;border-radius:14px">' + PM.icon('shield') + '</span><div><div class="panel-title" style="font-size:15.5px">' + (p.verified ? 'Аптека проверена' : 'На проверке') + '</div><div class="panel-sub">Лицензия № ' + PM.esc(p.license) + '</div></div></div>' +
            '<hr class="divider" style="margin:14px 0">' +
            '<div class="cs-row" style="margin-bottom:9px"><span>Рейтинг</span><b>' + Number(p.rating).toFixed(1) + ' / 5.0</b></div>' +
            '<div class="cs-row" style="margin-bottom:9px"><span>Заказов выполнено</span><b>' + st.deliveredCount + '</b></div>' +
            '<div class="cs-row" style="margin-bottom:9px"><span>На платформе с</span><b>' + PM.formatDate(p.joined) + '</b></div>' +
            '<div class="cs-row"><span>Статус</span><span class="badge ' + (p.status === 'active' ? 'badge-green' : p.status === 'pending' ? 'badge-amber' : 'badge-red') + '"><i class="dot"></i>' + (p.status === 'active' ? 'Активна' : p.status === 'pending' ? 'На проверке' : 'Заблокирована') + '</span></div>' +
          '</div></div>' +
          '<div class="verify-card"><span class="v-ic">' + PM.icon('award') + '</span><b>Соответствие требованиям законодательства РФ</b><small>Аптека обязуется соблюдать правила отпуска лекарственных препаратов и хранения товаров.</small></div>' +
        '</div>' +
      '</div>';

    const form = $('#phProfileForm');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const name = form.querySelector('#phName').value.trim();
      if (name.length < 2) { PM.toast('Укажите название аптеки', 'error'); return; }
      PM.updatePharmacyProfile({
        name: name,
        phone: form.querySelector('#phPhone').value.trim(),
        city: form.querySelector('#phCity').value.trim(),
        email: form.querySelector('#phEmail').value.trim(),
        address: form.querySelector('#phAddress').value.trim(),
        license: form.querySelector('#phLicense').value.trim(),
        hours: form.querySelector('#phHours').value.trim(),
        about: form.querySelector('#phAbout').value.trim()
      });
      updateChrome();
      PM.toast('Профиль аптеки обновлён');
      renderProfile();
    });
  }

  /* ======================= НАСТРОЙКИ ======================= */
  function renderSettings() {
    const s = PM.db.pharmacySettings;
    const sw = function (id, checked) {
      return '<label class="switch"><input type="checkbox" id="' + id + '"' + (checked ? ' checked' : '') + '><span></span></label>';
    };
    $('#tab-settings').innerHTML =
      '<div class="greet"><div><h1>Настройки</h1><p>Уведомления, автоматизация и управление демо-данными</p></div></div>' +
      '<div class="grid-2">' +
        '<div class="panel"><div class="panel-head"><div class="panel-title">Заказы и уведомления</div></div><div class="panel-body">' +
          '<div class="settings-row"><div><b>Автоподтверждение новых заказов</b><small>Новые заказы сразу получают статус «Подтверждён» без ручного действия</small></div>' + sw('stAuto', s.autoConfirm) + '</div>' +
          '<div class="settings-row"><div><b>Уведомления о новых заказах</b><small>Push и письмо на email при поступлении заказа</small></div>' + sw('stOrders', s.notifyNewOrders) + '</div>' +
          '<div class="settings-row"><div><b>Уведомления об отзывах</b><small>Сообщать, когда покупатель оставил отзыв</small></div>' + sw('stReviews', s.notifyReviews) + '</div>' +
          '<div class="settings-row"><div><b>SMS-уведомления</b><small>Дублировать важные события на телефон владельца</small></div>' + sw('stSms', s.notifySms) + '</div>' +
          '<div style="margin-top:16px"><button class="btn btn-primary" type="button" id="phSetSave">' + PM.icon('save') + ' Сохранить настройки</button></div>' +
        '</div></div>' +
        '<div class="stack" style="margin-top:0">' +
          '<div class="panel"><div class="panel-head"><div class="panel-title">Данные демо-версии</div></div><div class="panel-body">' +
            '<p class="small muted" style="line-height:1.6;margin-bottom:14px">Все заказы, товары, отзывы и настройки хранятся локально в вашем браузере. Сброс вернёт исходные демонстрационные данные — ваши изменения будут потеряны.</p>' +
            '<button class="btn btn-danger" type="button" id="phReset">' + PM.icon('refresh') + ' Сбросить демо-данные</button>' +
          '</div></div>' +
          '<div class="panel"><div class="panel-head"><div class="panel-title">Работа с платформой</div></div><div class="panel-body">' +
            '<div class="pd-perks">' +
              '<div class="pd-perk">' + PM.icon('shield') + '<div><b>Лицензия и документы</b><span>Актуальность данных проверяет модератор платформы</span></div></div>' +
              '<div class="pd-perk">' + PM.icon('wallet') + '<div><b>Выплаты</b><span>Комиссия платформы — ' + PM.db.settings.commission + '%, выплаты раз в неделю</span></div></div>' +
              '<div class="pd-perk">' + PM.icon('headset') + '<div><b>Поддержка партнёров</b><span>partner@aptekamarket.ru · 24/7</span></div></div>' +
            '</div>' +
          '</div></div>' +
        '</div>' +
      '</div>';

    $('#phSetSave').addEventListener('click', function () {
      PM.updatePharmacySettings({
        autoConfirm: $('#stAuto').checked,
        notifyNewOrders: $('#stOrders').checked,
        notifyReviews: $('#stReviews').checked,
        notifySms: $('#stSms').checked
      });
      PM.toast('Настройки сохранены');
    });
    $('#phReset').addEventListener('click', function () {
      PM.confirm({ title: 'Сбросить демо-данные?', text: 'Все изменения (заказы, товары, цены, отзывы) будут заменены исходными демонстрационными данными.', confirmText: 'Сбросить', danger: true }).then(function (ok) {
        if (!ok) return;
        PM.reset();
        location.hash = '';
        location.reload();
      });
    });
  }

  /* ======================= ОБЩЕЕ ======================= */
  function updateChrome() {
    const p = ph();
    const nameEl = $('#topUserName'); if (nameEl) nameEl.textContent = p.name;
    const avEl = $('#topAvatar'); if (avEl) avEl.textContent = PM.initials(p.name);
    const licEl = $('#sideLicense'); if (licEl) licEl.textContent = 'Лицензия № ' + p.license;
    const st = PM.pharmacyStats(PH_ID);
    document.querySelectorAll('[data-nav-count="orders"]').forEach(function (el) {
      el.textContent = st.newCount; el.hidden = st.newCount <= 0;
    });
    const unanswered = phReviews().filter(function (r) { return !r.reply; }).length;
    document.querySelectorAll('[data-nav-count="reviews"]').forEach(function (el) {
      el.textContent = unanswered; el.hidden = unanswered <= 0;
    });
    const bell = $('#bellRed'); if (bell) bell.style.display = st.newCount > 0 ? '' : 'none';
  }

  function openOrderView(id) {
    const o = PM.order(id);
    if (!o) return;
    const next = PM.NEXT_STATUS[o.status] || [];
    const actions = next.map(function (st) {
      return '<button class="btn ' + (st === 'cancelled' ? 'btn-outline' : 'btn-primary') + '" type="button" data-order-action="' + o.id + '|' + st + '">' + PM.STATUS_ACTION[st] + '</button>';
    }).join('');
    const body =
      '<div class="row-between wrap">' + PM.statusBadge(o.status) + '<span class="muted small">' + PM.formatDate(o.date) + ' · ' + (o.deliveryType === 'pickup' ? 'Самовывоз' : 'Курьером') + ' · ' + (o.payment === 'cash' ? 'наличными' : 'картой') + '</span></div>' +
      '<div class="order-recap">' +
        '<div class="cs-row"><span>Покупатель</span><b>' + PM.esc(o.customer) + '</b></div>' +
        '<div class="cs-row"><span>Телефон</span><b>' + PM.esc(o.phone) + '</b></div>' +
        '<div class="cs-row"><span>Адрес</span><b style="text-align:right;max-width:70%">' + PM.esc(o.address) + '</b></div>' +
        (o.comment ? '<div class="cs-row"><span>Комментарий</span><b style="text-align:right;max-width:70%">' + PM.esc(o.comment) + '</b></div>' : '') +
      '</div>' +
      '<div class="table-wrap" style="border:1px solid var(--line);border-radius:12px"><table class="table" style="min-width:0"><thead><tr><th>Товар</th><th>Кол-во</th><th style="text-align:right">Сумма</th></tr></thead><tbody>' +
        o.items.map(function (it) {
          return '<tr><td>' + PM.esc(it.name) + '</td><td class="num">' + it.qty + ' шт.</td><td class="num strong" style="text-align:right">' + PM.fmt(it.price * it.qty) + '</td></tr>';
        }).join('') +
      '</tbody></table></div>' +
      '<div style="display:grid;gap:7px">' +
        '<div class="cs-row"><span>Товары</span><b>' + PM.fmt(o.subtotal) + '</b></div>' +
        (o.discount ? '<div class="cs-row"><span>Скидка' + (o.promo ? ' «' + PM.esc(o.promo) + '»' : '') + '</span><b class="minus">−' + PM.fmt(o.discount) + '</b></div>' : '') +
        '<div class="cs-row"><span>Доставка</span><b>' + (o.delivery ? PM.fmt(o.delivery) : 'Бесплатно') + '</b></div>' +
        '<div class="cs-row total"><span>Итого</span><span>' + PM.fmt(o.total) + '</span></div>' +
      '</div>';

    PM.openModal({
      title: 'Заказ №' + o.id,
      body: body,
      wide: true,
      footer: '<button class="btn btn-outline" type="button" data-modal-close>Закрыть</button>' + actions
    });
  }

  /* ======================= ДЕЛЕГИРОВАННЫЕ СОБЫТИЯ ======================= */
  /* Слушаем на document: кнопки действий также есть в модальных окнах (они монтируются в body) */
  document.addEventListener('click', function (e) {
    const viewBtn = e.target.closest('[data-order-view]');
    if (viewBtn) { openOrderView(viewBtn.getAttribute('data-order-view')); return; }

    const actBtn = e.target.closest('[data-order-action]');
    if (actBtn) {
      const parts = actBtn.getAttribute('data-order-action').split('|');
      const id = parts[0], status = parts[1];
      const inModal = !!actBtn.closest('#pmModal');
      const apply = function () {
        PM.updateOrderStatus(id, status);
        PM.toast('Заказ №' + id + ': статус «' + PM.STATUSES[status].label + '»');
        if (inModal) PM.closeModal();
        updateChrome();
        refreshCurrent();
      };
      if (status === 'cancelled') {
        PM.confirm({ title: 'Отменить заказ №' + id + '?', text: 'Заказ получит статус «Отменён». Покупатель увидит изменение в личном кабинете.', confirmText: 'Отменить заказ', danger: true }).then(function (ok) { if (ok) apply(); });
      } else apply();
      return;
    }

    const editBtn = e.target.closest('[data-prod-edit]');
    if (editBtn) { const p = PM.product(editBtn.getAttribute('data-prod-edit')); if (p) openProductModal(p); return; }

    const delBtn = e.target.closest('[data-prod-del]');
    if (delBtn) {
      const id = delBtn.getAttribute('data-prod-del');
      const p = PM.product(id);
      if (!p) return;
      PM.confirm({ title: 'Удалить товар?', text: '«' + p.name + '» будет удалён из каталога, корзины и избранного покупателей. Это действие нельзя отменить.', confirmText: 'Удалить товар', danger: true }).then(function (ok) {
        if (!ok) return;
        PM.deleteProduct(id);
        PM.toast('Товар удалён из каталога');
        renderProducts();
      });
      return;
    }

    const savePrice = e.target.closest('[data-price-save]');
    if (savePrice) {
      const id = savePrice.getAttribute('data-price-save');
      const row = savePrice.closest('[data-price-row]');
      const p = PM.product(id);
      if (!p || !row) return;
      const price = Number(row.querySelector('[data-price-field="price"]').value);
      const oldPrice = Number(row.querySelector('[data-price-field="oldPrice"]').value) || 0;
      if (!(price > 0)) { PM.toast('Цена должна быть больше нуля', 'error'); return; }
      if (oldPrice && oldPrice <= price) { PM.toast('Цена до скидки должна быть больше текущей', 'error'); return; }
      PM.updateProduct(id, { price: price, oldPrice: oldPrice });
      PM.toast('Цена на «' + p.name + '» обновлена');
      renderPrices();
      return;
    }

    const replyBtn = e.target.closest('[data-reply-send]');
    if (replyBtn) { sendReply(replyBtn.getAttribute('data-reply-send')); return; }
  });

  const renderers = { home: renderHome, orders: renderOrders, products: renderProducts, prices: renderPrices, analytics: renderAnalytics, reviews: renderReviews, profile: renderProfile, settings: renderSettings };
  let tabsApi = null;

  function refreshCurrent() {
    const tab = tabsApi ? tabsApi.current() : 'home';
    if (renderers[tab]) renderers[tab]();
  }

  document.addEventListener('DOMContentLoaded', function () {
    updateChrome();
    tabsApi = PM.dashTabs({
      tabs: TABS,
      defaultTab: 'home',
      titles: TITLES,
      onShow: function (tab) { if (renderers[tab]) renderers[tab](); }
    });
  });
})();
