/* Личный кабинет покупателя: профиль, заказы, обращения */
(function () {
  'use strict';
  const PM = window.PM;
  const content = document.getElementById('accContent');
  const tabs = document.getElementById('accTabs');

  const T_STATUS = {
    open: { label: 'Открыто', cls: 'badge-amber' },
    progress: { label: 'В работе', cls: 'badge-blue' },
    closed: { label: 'Закрыто', cls: 'badge-green' }
  };

  function currentTab() {
    const h = (location.hash || '#profile').replace('#', '');
    return ['profile', 'orders', 'support'].indexOf(h) !== -1 ? h : 'profile';
  }

  function myOrders() {
    return PM.db.orders.filter(function (o) { return o.userId === 'u0'; })
      .sort(function (a, b) { return String(b.id).localeCompare(String(a.id)); });
  }
  function myTickets() {
    const prof = PM.db.profile;
    return PM.db.tickets.filter(function (t) { return t.email === prof.email || t.user === prof.name; });
  }

  /* ---------- Профиль ---------- */
  function renderProfile() {
    const p = PM.db.profile;
    const orders = myOrders();
    const spent = orders.filter(function (o) { return o.status !== 'cancelled'; }).reduce(function (s, o) { return s + o.total; }, 0);
    const bonus = Math.floor(spent * 0.05);

    content.innerHTML =
      '<div class="acc-grid">' +
        '<div class="card acc-card">' +
          '<div class="acc-profile-top"><span class="avatar lg">' + PM.esc(PM.initials(p.name)) + '</span><div><h3>' + PM.esc(p.name) + '</h3><small>Покупатель · с 04.02.2025</small></div></div>' +
          '<form id="profForm" class="form-grid">' +
            '<div class="field"><label for="pfName">Имя и фамилия</label><input class="input" id="pfName" type="text" value="' + PM.esc(p.name) + '"></div>' +
            '<div class="field"><label for="pfPhone">Телефон</label><input class="input" id="pfPhone" type="tel" value="' + PM.esc(p.phone) + '"></div>' +
            '<div class="field full"><label for="pfEmail">Электронная почта</label><input class="input" id="pfEmail" type="email" value="' + PM.esc(p.email) + '"></div>' +
            '<div class="field full"><label for="pfAddress">Адрес доставки по умолчанию</label><input class="input" id="pfAddress" type="text" value="' + PM.esc(p.address) + '"><span class="hint">Используется при оформлении заказа курьером</span></div>' +
            '<div class="full"><button class="btn btn-primary btn-lg" type="submit">' + PM.icon('save') + ' Сохранить изменения</button></div>' +
          '</form>' +
        '</div>' +
        '<div class="acc-section">' +
          '<div class="card acc-card">' +
            '<h2>Ваша статистика</h2>' +
            '<div class="cs-row" style="margin-bottom:10px"><span>Заказов оформлено</span><b>' + orders.length + '</b></div>' +
            '<div class="cs-row" style="margin-bottom:10px"><span>Сумма покупок</span><b>' + PM.fmt(spent) + '</b></div>' +
            '<div class="cs-row" style="margin-bottom:14px"><span>Бонусный баланс</span><b style="color:var(--g-700)">' + bonus.toLocaleString('ru-RU') + ' бонусов</b></div>' +
            '<hr class="divider" style="margin-bottom:14px">' +
            '<p class="small muted" style="margin-bottom:12px">Начисляем 5% бонусами с каждой покупки. 1 бонус = 1 ₽ скидки при следующем заказе.</p>' +
            '<a class="btn btn-outline btn-block" href="#support">' + PM.icon('lifebuoy') + ' Обратиться в поддержку</a>' +
          '</div>' +
          '<div class="card acc-card">' +
            '<h2>Другие роли платформы</h2>' +
            '<p class="small muted" style="margin-bottom:12px">Это демо-версия маркетплейса. Посмотрите, как выглядят кабинеты партнёров:</p>' +
            '<div class="row wrap"><a class="btn btn-outline" href="pharmacy.html">' + PM.icon('store') + ' Кабинет аптеки</a><a class="btn btn-outline" href="admin.html">' + PM.icon('settings') + ' Админ-панель</a></div>' +
          '</div>' +
        '</div>' +
      '</div>';

    const form = document.getElementById('profForm');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const name = form.querySelector('#pfName').value.trim();
      const phone = form.querySelector('#pfPhone').value.trim();
      const email = form.querySelector('#pfEmail').value.trim();
      const address = form.querySelector('#pfAddress').value.trim();
      if (name.length < 2) { PM.toast('Укажите имя', 'error'); return; }
      if (!/^\S+@\S+\.\S+$/.test(email)) { PM.toast('Укажите корректный email', 'error'); return; }
      PM.updateProfile({ name: name, phone: phone, email: email, address: address });
      PM.toast('Профиль обновлён');
      renderProfile();
    });
  }

  /* ---------- Заказы ---------- */
  function renderOrders() {
    const orders = myOrders();
    let html = '<div class="page-head" style="margin-bottom:14px"><div><h2 class="section-title" style="font-size:22px">Мои заказы</h2><p class="page-sub">' + orders.length + ' ' + PM.plural(orders.length, ['заказ', 'заказа', 'заказов']) + ' в истории</p></div><a class="link-more" href="catalog.html">' + PM.icon('plus') + ' Новый заказ</a></div>';

    if (!orders.length) {
      html += '<div class="card"><div class="empty"><span class="empty-ic">' + PM.icon('box') + '</span><h3>Заказов пока нет</h3><p>Оформите первый заказ — и он появится здесь со статусом доставки.</p><a class="btn btn-primary" href="catalog.html">Перейти в каталог</a></div></div>';
    } else {
      html += orders.map(function (o) {
        const ph = PM.pharmacy(o.pharmacyId);
        return '<div class="card order-card">' +
          '<div class="order-head">' +
            '<div><b>Заказ №' + PM.esc(o.id) + '</b> <small>от ' + PM.formatDate(o.date) + '</small></div>' +
            PM.statusBadge(o.status) +
          '</div>' +
          '<div class="order-items">' + o.items.map(function (it) {
            return '<div class="oi"><span>' + PM.esc(it.name) + ' × ' + it.qty + '</span><b>' + PM.fmt(it.price * it.qty) + '</b></div>';
          }).join('') + '</div>' +
          '<div class="order-foot">' +
            '<span class="small muted">' + (o.deliveryType === 'pickup' ? 'Самовывоз' : 'Доставка курьером') + ' · ' + PM.esc(ph ? ph.name : 'Аптека') + ' · ' + (o.payment === 'cash' ? 'наличными' : 'картой') + '</span>' +
            '<div class="row wrap"><span class="total">' + PM.fmt(o.total) + '</span><button class="btn btn-outline btn-sm" type="button" data-repeat="' + PM.esc(o.id) + '">' + PM.icon('refresh') + ' Повторить заказ</button></div>' +
          '</div>' +
        '</div>';
      }).join('');
    }
    content.innerHTML = html;

    content.querySelectorAll('[data-repeat]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const o = PM.order(btn.getAttribute('data-repeat'));
        if (!o) return;
        let added = 0;
        o.items.forEach(function (it) {
          const p = PM.product(it.productId);
          if (p && p.stock > 0) { PM.addToCart(p.id, it.qty); added++; }
        });
        if (!added) { PM.toast('Товары из этого заказа сейчас недоступны', 'error'); return; }
        document.dispatchEvent(new CustomEvent('pm:cart'));
        PM.toast('Товары добавлены в корзину');
        setTimeout(function () { location.href = 'cart.html'; }, 550);
      });
    });
  }

  /* ---------- Поддержка ---------- */
  function renderSupport() {
    const tickets = myTickets();
    content.innerHTML =
      '<div class="acc-grid">' +
        '<div class="card acc-card">' +
          '<h2>Новое обращение</h2>' +
          '<form id="ticketForm" class="form-grid">' +
            '<div class="field full"><label for="tkSubject">Тема</label><input class="input" id="tkSubject" type="text" maxlength="90" placeholder="Например: вопрос по заказу №104867"></div>' +
            '<div class="field full"><label for="tkMessage">Сообщение</label><textarea class="textarea" id="tkMessage" maxlength="1000" placeholder="Опишите ситуацию — оператор ответит в течение 15 минут"></textarea></div>' +
            '<div class="full row wrap" style="justify-content:space-between"><span class="small muted">Отвечаем на ' + PM.esc(PM.db.profile.email) + '</span><button class="btn btn-primary btn-lg" type="submit">' + PM.icon('send') + ' Отправить обращение</button></div>' +
          '</form>' +
        '</div>' +
        '<div class="card acc-card">' +
          '<h2>Как мы можем помочь?</h2>' +
          '<div class="pd-perks">' +
            '<div class="pd-perk">' + PM.icon('clock') + '<div><b>Круглосуточно 24/7</b><span>Среднее время ответа — 4 минуты</span></div></div>' +
            '<div class="pd-perk">' + PM.icon('phone') + '<div><b>8 800 555-35-35</b><span>Бесплатно по России</span></div></div>' +
            '<div class="pd-perk">' + PM.icon('mail') + '<div><b>help@aptekamarket.ru</b><span>Почта для вопросов и предложений</span></div></div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="section" style="padding-top:22px"><div class="section-head" style="margin-bottom:12px"><div><h2 class="section-title" style="font-size:22px">Мои обращения</h2><p class="section-sub">История переписки с поддержкой</p></div></div>' +
        (tickets.length ? tickets.map(function (t) {
          const st = T_STATUS[t.status] || T_STATUS.open;
          return '<div class="card ticket">' +
            '<div class="row-between wrap"><div><b>' + PM.esc(t.subject) + '</b><div class="small muted">' + PM.esc(t.id) + ' · ' + PM.formatDate(t.date) + '</div></div><span class="badge ' + st.cls + '"><i class="dot"></i>' + st.label + '</span></div>' +
            '<div class="ticket-msg">' + PM.esc(t.message) + '</div>' +
            t.replies.map(function (r) {
              return '<div class="ticket-reply"><div class="small muted" style="margin-bottom:3px"><b style="color:var(--g-800)">' + PM.esc(r.author) + '</b> · ' + PM.formatDate(r.date) + '</div>' + PM.esc(r.text) + '</div>';
            }).join('') +
          '</div>';
        }).join('') : '<div class="card"><div class="empty" style="padding:34px 20px"><span class="empty-ic">' + PM.icon('lifebuoy') + '</span><h3>Обращений пока нет</h3><p>Если что-то пошло не так с заказом — напишите нам, мы обязательно поможем.</p></div></div>') +
      '</div>';

    const form = document.getElementById('ticketForm');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const subject = form.querySelector('#tkSubject').value.trim();
      const message = form.querySelector('#tkMessage').value.trim();
      if (subject.length < 3) { PM.toast('Укажите тему обращения', 'error'); return; }
      if (message.length < 10) { PM.toast('Опишите вопрос подробнее (минимум 10 символов)', 'error'); return; }
      const t = PM.addTicket({ subject: subject, message: message });
      PM.toast('Обращение ' + t.id + ' отправлено. Ответ появится здесь.');
      renderSupport();
    });
  }

  function render() {
    const tab = currentTab();
    tabs.querySelectorAll('[data-acc]').forEach(function (a) {
      a.classList.toggle('active', a.getAttribute('data-acc') === tab);
    });
    if (tab === 'orders') renderOrders();
    else if (tab === 'support') renderSupport();
    else renderProfile();
  }

  document.addEventListener('DOMContentLoaded', render);
  window.addEventListener('hashchange', function () { render(); window.scrollTo({ top: 0, behavior: 'smooth' }); });
})();
