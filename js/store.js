/* АптекаМаркет — слой данных (localStorage + демо-данные) */
(function () {
  'use strict';

  const KEY = 'pharmamarket_db_v3';

  const CATEGORIES = [
    'Обезболивающие', 'Витамины', 'Простуда и грипп', 'ЖКТ',
    'Аллергия', 'Сердце и сосуды', 'Успокоительные', 'Дерматология'
  ];

  const STATUSES = {
    new: { label: 'Новый', cls: 'badge-amber' },
    confirmed: { label: 'Подтверждён', cls: 'badge-blue' },
    assembling: { label: 'Собирается', cls: 'badge-violet' },
    delivering: { label: 'В доставке', cls: 'badge-teal' },
    delivered: { label: 'Доставлен', cls: 'badge-green' },
    cancelled: { label: 'Отменён', cls: 'badge-red' }
  };

  const NEXT_STATUS = {
    new: ['confirmed', 'cancelled'],
    confirmed: ['assembling', 'cancelled'],
    assembling: ['delivering', 'cancelled'],
    delivering: ['delivered'],
    delivered: [],
    cancelled: []
  };

  const STATUS_ACTION = {
    confirmed: 'Подтвердить',
    assembling: 'Собрать',
    delivering: 'В доставку',
    delivered: 'Доставлен',
    cancelled: 'Отменить'
  };

  const PRODUCTS = [
    { id: 'p1', name: 'Парацетамол', subtitle: '500 мг, 20 таблеток', category: 'Обезболивающие', price: 69, oldPrice: 99, pharmacyId: 'ph1', rating: 4.8, reviews: 324, badge: 'Хит', stock: 140, art: 'blister', tint: 'sky', description: 'Жаропонижающее и обезболивающее средство при головной боли, простуде и недомогании. Подходит для взрослых и детей старше 12 лет.' },
    { id: 'p2', name: 'Витамин D3', subtitle: '2000 МЕ, 60 капсул', category: 'Витамины', price: 299, oldPrice: 399, pharmacyId: 'ph1', rating: 4.9, reviews: 218, badge: '-25%', stock: 84, art: 'bottle', tint: 'amber', description: 'Поддерживает иммунитет, здоровье костей и хорошее настроение. Рекомендуется принимать в сезон недостатка солнца.' },
    { id: 'p3', name: 'Ибупрофен', subtitle: '200 мг, 50 таблеток', category: 'Обезболивающие', price: 129, oldPrice: 169, pharmacyId: 'ph2', rating: 4.7, reviews: 156, badge: '', stock: 95, art: 'blister', tint: 'mint', description: 'Нестероидное противовоспалительное средство для снятия боли и жара. Применяется при головной, зубной и мышечной боли.' },
    { id: 'p4', name: 'Аспирин Кардио', subtitle: '100 мг, 28 таблеток', category: 'Сердце и сосуды', price: 249, oldPrice: 319, pharmacyId: 'ph1', rating: 4.8, reviews: 92, badge: '', stock: 60, art: 'box', tint: 'rose', description: 'Применяется для профилактики сердечно-сосудистых заболеваний по назначению врача. Снижает риск тромбообразования.' },
    { id: 'p5', name: 'Омега-3', subtitle: '1000 мг, 90 капсул', category: 'Витамины', price: 549, oldPrice: 749, pharmacyId: 'ph3', rating: 4.9, reviews: 187, badge: '-27%', stock: 45, art: 'bottle', tint: 'teal', description: 'Полиненасыщенные жирные кислоты для поддержки сердца, сосудов и мозга. Высокая степень очистки и удобная форма капсул.' },
    { id: 'p6', name: 'Лоратадин', subtitle: '10 мг, 10 таблеток', category: 'Аллергия', price: 89, oldPrice: 0, pharmacyId: 'ph2', rating: 4.6, reviews: 74, badge: '', stock: 110, art: 'blister', tint: 'violet', description: 'Антигистаминное средство для снятия симптомов сезонной и пищевой аллергии. Не вызывает сонливости у большинства пациентов.' },
    { id: 'p7', name: 'Омепразол', subtitle: '20 мг, 30 капсул', category: 'ЖКТ', price: 159, oldPrice: 199, pharmacyId: 'ph1', rating: 4.7, reviews: 131, badge: '', stock: 70, art: 'blister', tint: 'lime', description: 'Снижает кислотность желудочного сока, применяется при изжоге, гастрите и язвенной болезни.' },
    { id: 'p8', name: 'Активированный уголь', subtitle: '250 мг, 20 таблеток', category: 'ЖКТ', price: 39, oldPrice: 0, pharmacyId: 'ph4', rating: 4.5, reviews: 210, badge: '', stock: 200, art: 'blister', tint: 'slate', description: 'Природный сорбент для выведения токсинов при пищевых отравлениях, метеоризме и интоксикациях.' },
    { id: 'p9', name: 'Витамин C', subtitle: '1000 мг, 60 таблеток', category: 'Витамины', price: 199, oldPrice: 259, pharmacyId: 'ph3', rating: 4.8, reviews: 143, badge: '', stock: 88, art: 'jar', tint: 'amber', description: 'Аскорбиновая кислота для укрепления иммунитета и защиты от свободных радикалов. Удобная форма шипучих таблеток.' },
    { id: 'p10', name: 'Тизин Ксило', subtitle: '0,05%, спрей 15 мл', category: 'Простуда и грипп', price: 189, oldPrice: 0, pharmacyId: 'ph2', rating: 4.6, reviews: 66, badge: '', stock: 54, art: 'spray', tint: 'teal', description: 'Сосудосуживающий спрей для быстрого облегчения заложенности носа при простуде и аллергическом рините.' },
    { id: 'p11', name: 'Магний B6', subtitle: '50 таблеток', category: 'Витамины', price: 349, oldPrice: 429, pharmacyId: 'ph1', rating: 4.9, reviews: 201, badge: 'Хит', stock: 64, art: 'bottle', tint: 'violet', description: 'Поддерживает работу нервной системы, сердца и мышц. Помогает снизить усталость и улучшить качество сна.' },
    { id: 'p12', name: 'Валериана Форте', subtitle: '20 таблеток', category: 'Успокоительные', price: 119, oldPrice: 0, pharmacyId: 'ph4', rating: 4.5, reviews: 58, badge: '', stock: 90, art: 'box', tint: 'lime', description: 'Растительное седативное средство, способствует нормализации сна и снижению нервного напряжения.' },
    { id: 'p13', name: 'Цинк + Витамин C', subtitle: '30 шипучих таблеток', category: 'Витамины', price: 259, oldPrice: 0, pharmacyId: 'ph3', rating: 4.7, reviews: 89, badge: '', stock: 72, art: 'jar', tint: 'sky', description: 'Комплекс для поддержки иммунитета в период простуд. Приятный цитрусовый вкус, растворяется в стакане воды.' },
    { id: 'p14', name: 'Бепантен', subtitle: 'крем 5%, 30 г', category: 'Дерматология', price: 419, oldPrice: 499, pharmacyId: 'ph2', rating: 4.8, reviews: 112, badge: '', stock: 38, art: 'tube', tint: 'rose', description: 'Ранозаживляющий и успокаивающий крем с декспантенолом. Подходит для сухой, раздражённой и повреждённой кожи.' },
    { id: 'p15', name: 'Гексорал', subtitle: 'спрей 0,2%, 40 мл', category: 'Простуда и грипп', price: 379, oldPrice: 0, pharmacyId: 'ph1', rating: 4.7, reviews: 97, badge: '', stock: 40, art: 'spray', tint: 'mint', description: 'Антисептический спрей для лечения и профилактики инфекционно-воспалительных заболеваний горла и полости рта.' },
    { id: 'p16', name: 'Ренни', subtitle: '24 таблетки', category: 'ЖКТ', price: 229, oldPrice: 0, pharmacyId: 'ph4', rating: 4.6, reviews: 104, badge: '', stock: 58, art: 'blister', tint: 'amber', description: 'Антацидное средство для быстрого устранения изжоги и дискомфорта, вызванного повышенной кислотностью.' },
    { id: 'p17', name: 'Компливит', subtitle: '60 таблеток', category: 'Витамины', price: 289, oldPrice: 359, pharmacyId: 'ph1', rating: 4.8, reviews: 176, badge: '', stock: 82, art: 'box', tint: 'teal', description: 'Сбалансированный витаминно-минеральный комплекс для взрослых: 11 витаминов и 8 микроэлементов.' },
    { id: 'p18', name: 'Каптоприл', subtitle: '25 мг, 40 таблеток', category: 'Сердце и сосуды', price: 99, oldPrice: 0, pharmacyId: 'ph2', rating: 4.5, reviews: 61, badge: '', stock: 77, art: 'capsule', tint: 'rose', description: 'Применяется при артериальной гипертензии и сердечной недостаточности по назначению врача.' },
    { id: 'p19', name: 'Хлоргексидин', subtitle: '0,05%, 100 мл', category: 'Дерматология', price: 79, oldPrice: 0, pharmacyId: 'ph3', rating: 4.6, reviews: 53, badge: '', stock: 130, art: 'bottle', tint: 'teal', description: 'Антисептический раствор для обработки ран, дезинфекции кожи и слизистых оболочек.' },
    { id: 'p20', name: 'Валидол', subtitle: '60 мг, 10 таблеток', category: 'Сердце и сосуды', price: 59, oldPrice: 0, pharmacyId: 'ph3', rating: 4.6, reviews: 118, badge: '', stock: 150, art: 'box', tint: 'violet', description: 'Средство для снятия приступов стенокардии и неврозов, оказывает успокаивающее и сосудорасширяющее действие.' }
  ];

  const PHARMACIES = [
    { id: 'ph1', name: 'Аптека «Здоровье+»', city: 'Москва', address: 'ул. Тверская, 12', phone: '+7 (495) 120-45-67', email: 'partner@zdorovieplus.ru', rating: 4.9, verified: true, license: 'ЛО-77-01-019482', status: 'active', joined: '2024-03-12', hours: '08:00 – 22:00', about: 'Семейная аптека в центре Москвы. Собственная служба доставки, проверенные поставщики и фармацевты с опытом более 10 лет.' },
    { id: 'ph2', name: 'Аптека «ФармЛайн»', city: 'Санкт-Петербург', address: 'Невский пр-т, 88', phone: '+7 (812) 330-11-22', email: 'hello@pharmline.ru', rating: 4.7, verified: true, license: 'ЛО-78-02-014210', status: 'active', joined: '2024-06-02', hours: '09:00 – 21:00', about: 'Аптека полного цикла с широким ассортиментом лекарств и товаров для здоровья.' },
    { id: 'ph3', name: 'Аптека №1', city: 'Казань', address: 'ул. Баумана, 31', phone: '+7 (843) 210-55-30', email: 'info@apteka1-kzn.ru', rating: 4.8, verified: true, license: 'ЛО-16-01-008732', status: 'active', joined: '2024-09-18', hours: '08:00 – 21:00', about: 'Городская аптека с собственным складом и большим выбором витаминов.' },
    { id: 'ph4', name: 'МедФарм', city: 'Екатеринбург', address: 'ул. Ленина, 45', phone: '+7 (343) 380-20-40', email: 'medfarm@mail.ru', rating: 4.6, verified: true, license: 'ЛО-66-01-011345', status: 'active', joined: '2025-01-20', hours: '08:00 – 22:00', about: 'Сеть аптек Урала: доступные цены и быстрая сборка заказов.' },
    { id: 'ph5', name: 'Аптека Плюс', city: 'Новосибирск', address: 'Красный пр-т, 20', phone: '+7 (383) 290-77-15', email: 'plus@apteka-nsk.ru', rating: 4.4, verified: false, license: 'ЛО-54-01-007601', status: 'pending', joined: '2026-12-18', hours: '09:00 – 20:00', about: 'Новый партнёр платформы, проходит проверку лицензии.' }
  ];

  const REVIEWS = [
    { id: 'r1', productId: 'p2', author: 'Анна К.', rating: 5, text: 'Отличный витамин, принимаю всей семьёй. Быстрая доставка!', date: -3, reply: '' },
    { id: 'r2', productId: 'p11', author: 'Дмитрий С.', rating: 5, text: 'Хорошо помогает при усталости, удобная упаковка.', date: -5, reply: '' },
    { id: 'r3', productId: 'p1', author: 'Мария Л.', rating: 4, text: 'Цена отличная, всё пришло в срок.', date: -2, reply: '' },
    { id: 'r4', productId: 'p15', author: 'Игорь В.', rating: 3, text: 'Упаковка помялась при доставке, но препарат в порядке.', date: -1, reply: '' },
    { id: 'r5', productId: 'p17', author: 'Елена Р.', rating: 5, text: 'Беру уже второй раз, нравится состав.', date: -7, reply: '' },
    { id: 'r6', productId: 'p4', author: 'Олег Н.', rating: 4, text: 'Всё хорошо, спасибо аптеке.', date: -9, reply: '' },
    { id: 'r7', productId: 'p5', author: 'Полина Г.', rating: 5, text: 'Качественная омега, нет рыбного привкуса.', date: -4, reply: '' }
  ];

  const PROMOS = [
    { id: 'pr1', title: 'Здоровье ближе, чем кажется!', subtitle: 'Скидки до −50% на популярные товары', code: '', discount: 0, placement: 'Главная — баннер', active: true, clicks: 1240, conversions: 312 },
    { id: 'pr2', title: '−15% на первый заказ', subtitle: 'По промокоду ЗДОРОВЬЕ15 при оформлении корзины', code: 'ЗДОРОВЬЕ15', discount: 15, placement: 'Корзина / Главная', active: true, clicks: 860, conversions: 198 },
    { id: 'pr3', title: 'Витамины для иммунитета', subtitle: 'Скидки до 27% на витаминные комплексы', code: '', discount: 0, placement: 'Каталог', active: true, clicks: 532, conversions: 121 },
    { id: 'pr4', title: 'Бесплатная доставка от 1 500 ₽', subtitle: 'Для всех заказов курьером по России', code: '', discount: 0, placement: 'Корзина', active: true, clicks: 2100, conversions: 540 },
    { id: 'pr5', title: '−10% на второй заказ', subtitle: 'Промокод ПЕРВЫЙ10 для постоянных покупателей', code: 'ПЕРВЫЙ10', discount: 10, placement: 'Корзина / Главная', active: true, clicks: 410, conversions: 96 }
  ];

  const TICKETS = [
    { id: 'TK-1024', user: 'Анна Смирнова', email: 'anna@mail.ru', subject: 'Заказ №104862 — курьер задержался', message: 'Добрый день! Заказ должен был прийти вчера до 18:00, но курьер так и не приехал. Подскажите, пожалуйста, когда ждать доставку?', status: 'open', date: 0, replies: [] },
    { id: 'TK-1023', user: 'Иван Петров', email: 'ivan@mail.ru', subject: 'Не применяется промокод', message: 'Пытаюсь применить промокод ПЕРВЫЙ10 в корзине, но скидка не появляется. Что я делаю не так?', status: 'progress', date: -1, replies: [{ author: 'Поддержка', text: 'Здравствуйте! Проверяем информацию, скоро вернёмся с ответом.', date: -1 }] },
    { id: 'TK-1022', user: 'Сергей Волков', email: 'volkov@mail.ru', subject: 'Возврат товара', message: 'Подскажите, как оформить возврат витаминов, если я передумал? Заказ ещё не получен.', status: 'closed', date: -3, replies: [{ author: 'Поддержка', text: 'Здравствуйте! Отмените заказ в личном кабинете — средства вернутся в течение 3 рабочих дней.', date: -2 }] },
    { id: 'TK-1021', user: 'Мария Кузнецова', email: 'kuznetsova@mail.ru', subject: 'Как изменить адрес доставки?', message: 'Оформила заказ, но вспомнила, что неверно указала квартиру. Можно ли поменять адрес?', status: 'open', date: -1, replies: [] }
  ];

  const USERS = [
    { id: 'u0', name: 'Александр Иванов', email: 'buyer@pharmamarket.ru', phone: '+7 (900) 555-01-01', role: 'buyer', status: 'active', joined: '2025-02-04' },
    { id: 'u1', name: 'Анна Смирнова', email: 'anna@mail.ru', phone: '+7 (916) 222-41-10', role: 'buyer', status: 'active', joined: '2025-03-11' },
    { id: 'u2', name: 'Иван Петров', email: 'ivan@mail.ru', phone: '+7 (903) 118-70-55', role: 'buyer', status: 'active', joined: '2025-01-22' },
    { id: 'u3', name: 'Мария Кузнецова', email: 'kuznetsova@mail.ru', phone: '+7 (925) 640-13-87', role: 'buyer', status: 'active', joined: '2025-05-30' },
    { id: 'u4', name: 'Сергей Волков', email: 'volkov@mail.ru', phone: '+7 (911) 305-66-21', role: 'buyer', status: 'active', joined: '2025-07-14' },
    { id: 'u5', name: 'Елена Орлова', email: 'orlova@mail.ru', phone: '+7 (926) 774-02-19', role: 'buyer', status: 'active', joined: '2025-09-03' },
    { id: 'u6', name: 'ООО «Здоровье+»', email: 'partner@zdorovieplus.ru', phone: '+7 (495) 120-45-67', role: 'pharmacy', status: 'active', joined: '2024-03-12' },
    { id: 'u7', name: 'ООО «ФармЛайн»', email: 'hello@pharmline.ru', phone: '+7 (812) 330-11-22', role: 'pharmacy', status: 'active', joined: '2024-06-02' },
    { id: 'u8', name: 'Пётр Захаров', email: 'zaharov@mail.ru', phone: '+7 (985) 400-77-02', role: 'buyer', status: 'blocked', joined: '2025-11-19' }
  ];

  const PLATFORM = {
    periods: {
      '7': { label: '7 дней', orders: 95720, ordersGrowth: '+14%', ordersGrowthUp: true, turnover: '279 млн ₽', turnoverGrowth: '+16%', turnoverGrowthUp: true, pharmacies: 3824, pharmaciesGrowth: '+6%', pharmaciesGrowthUp: true, users: '2,4 млн', usersGrowth: '+11%', usersGrowthUp: true },
      '30': { label: '30 дней', orders: 412580, ordersGrowth: '+18%', ordersGrowthUp: true, turnover: '1,2 млрд ₽', turnoverGrowth: '+20%', turnoverGrowthUp: true, pharmacies: 3850, pharmaciesGrowth: '+8%', pharmaciesGrowthUp: true, users: '2,6 млн', usersGrowth: '+15%', usersGrowthUp: true },
      '90': { label: '90 дней', orders: 1186400, ordersGrowth: '+21%', ordersGrowthUp: true, turnover: '3,5 млрд ₽', turnoverGrowth: '+24%', turnoverGrowthUp: true, pharmacies: 3912, pharmaciesGrowth: '+11%', pharmaciesGrowthUp: true, users: '3,1 млн', usersGrowth: '+22%', usersGrowthUp: true },
      'year': { label: 'Год', orders: 4742300, ordersGrowth: '+26%', ordersGrowthUp: true, turnover: '14,1 млрд ₽', turnoverGrowth: '+29%', turnoverGrowthUp: true, pharmacies: 4120, pharmaciesGrowth: '+17%', pharmaciesGrowthUp: true, users: '4,8 млн', usersGrowth: '+34%', usersGrowthUp: true }
    },
    charts: {
      '7': { unit: 'тыс. заказов в день', labels: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'], values: [12.4, 13.1, 12.8, 14.2, 15.6, 16.3, 15.2] },
      '30': { unit: 'тыс. заказов в день', labels: ['1 дек', '4 дек', '7 дек', '10 дек', '13 дек', '16 дек', '19 дек', '22 дек', '25 дек', '28 дек'], values: [12.1, 12.8, 13.4, 12.9, 14.0, 13.6, 14.8, 15.2, 14.6, 15.9] },
      '90': { unit: 'тыс. заказов в день', labels: ['1 нед', '2 нед', '3 нед', '4 нед', '5 нед', '6 нед', '7 нед', '8 нед', '9 нед', '10 нед', '11 нед', '12 нед'], values: [9.8, 10.2, 10.5, 10.1, 10.9, 11.2, 10.8, 11.5, 11.9, 11.6, 12.2, 12.6] },
      'year': { unit: 'тыс. заказов в месяц', labels: ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'], values: [352, 341, 368, 375, 389, 402, 415, 408, 421, 436, 442, 455] }
    },
    regions: [
      { name: 'Москва и Московская область', share: 28 },
      { name: 'Санкт-Петербург и ЛО', share: 14 },
      { name: 'Краснодарский край', share: 9 },
      { name: 'Республика Татарстан', share: 7 },
      { name: 'Свердловская область', share: 6 },
      { name: 'Новосибирская область', share: 5 },
      { name: 'Другие регионы', share: 31 }
    ]
  };

  const SETTINGS = {
    platformName: 'АптекаМаркет',
    commission: 7,
    autoConfirm: false,
    notifyEmail: true,
    notifyPush: true,
    freeDeliveryFrom: 1500,
    deliveryFee: 199
  };

  const PHARMACY_SETTINGS = {
    autoConfirm: false,
    notifyNewOrders: true,
    notifyReviews: true,
    notifySms: false
  };

  /* ---------- date helpers ---------- */
  function pad(n) { return String(n).padStart(2, '0'); }
  function toISO(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function isoOffset(offsetDays) {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() - offsetDays);
    return toISO(d);
  }
  function todayISO() { return isoOffset(0); }

  const HISTORY_NAMES = [
    'Громова О.И.', 'Лебедев К.А.', 'Новикова Е.С.', 'Егоров П.М.', 'Павлова Т.Н.',
    'Козлов В.Г.', 'Степанова Л.А.', 'Михайлов Р.Ю.', 'Фёдорова Ю.В.', 'Николаев А.Д.'
  ];
  const HISTORY_ADDRESSES = [
    'Москва, ул. Лесная, 7, кв. 14', 'Москва, Кутузовский пр-т, 32', 'Москва, ул. Профсоюзная, 56',
    'Москва, ул. Новый Арбат, 21', 'Химки, ул. Мира, 18', 'Москва, ул. Пятницкая, 44'
  ];

  function makeOrder(id, offset, customer, phone, address, items, status, pharmacyId, opts) {
    opts = opts || {};
    const it = items.map(function (pair) {
      const p = PRODUCTS.find(function (x) { return x.id === pair[0]; });
      return { productId: p.id, name: p.name + ', ' + p.subtitle, price: p.price, qty: pair[1] };
    });
    const subtotal = it.reduce(function (s, i) { return s + i.price * i.qty; }, 0);
    const delivery = opts.pickup ? 0 : (subtotal >= SETTINGS.freeDeliveryFrom ? 0 : SETTINGS.deliveryFee);
    return {
      id: String(id), userId: opts.userId || null, customer: customer, phone: phone, address: address,
      pharmacyId: pharmacyId, items: it, subtotal: subtotal, discount: 0, promo: null, delivery: delivery,
      total: subtotal + delivery, status: status, date: isoOffset(offset),
      deliveryType: opts.pickup ? 'pickup' : 'courier', payment: opts.payment || 'card', comment: ''
    };
  }

  function buildSeed() {
    const orders = [];
    const push = function (o) { orders.push(o); return o; };

    // Свежие заказы (сегодня / последние дни)
    push(makeOrder(104867, 0, 'Иванова Анна Алексеевна', '+7 (916) 555-12-34', 'Москва, ул. Арбат, 15, кв. 8', [['p2', 1], ['p11', 1]], 'new', 'ph1'));
    push(makeOrder(104866, 0, 'Петров Сергей Викторович', '+7 (903) 222-90-11', 'Москва, ул. Тверская, 8, кв. 42', [['p1', 2], ['p7', 1]], 'new', 'ph1'));
    push(makeOrder(104865, 1, 'Смирнов Игорь Николаевич', '+7 (925) 731-05-60', 'Москва, Ленинский пр-т, 60, кв. 3', [['p15', 1], ['p17', 1], ['p4', 1]], 'assembling', 'ph1'));
    push(makeOrder(104864, 1, 'Кузнецова Мария Дмитриевна', '+7 (916) 480-77-21', 'Москва, ул. Малая Бронная, 12', [['p11', 1], ['p1', 1]], 'delivering', 'ph1'));
    push(makeOrder(104863, 2, 'Волков Сергей Павлович', '+7 (985) 112-33-44', 'Москва, ул. Сокольнический Вал, 5', [['p2', 2], ['p7', 1]], 'confirmed', 'ph1'));
    push(makeOrder(104862, 3, 'Орлова Елена Викторовна', '+7 (903) 655-09-80', 'Москва, ул. Земляной Вал, 27', [['p4', 1], ['p17', 1], ['p15', 1]], 'delivered', 'ph1'));
    push(makeOrder(104861, 4, 'Соколов Дмитрий Андреевич', '+7 (926) 300-41-18', 'Москва, ул. Академическая, 9', [['p7', 1], ['p1', 1]], 'cancelled', 'ph1'));
    push(makeOrder(104860, 0, 'Морозова Наталья Валерьевна', '+7 (916) 700-15-27', 'Москва, ул. Пречистенка, 3, кв. 19', [['p15', 2]], 'new', 'ph1'));
    push(makeOrder(104859, 6, 'Александр Иванов', '+7 (900) 555-01-01', 'Москва, ул. Тверская, 12, кв. 5', [['p2', 1], ['p1', 1]], 'delivered', 'ph1', { userId: 'u0' }));
    push(makeOrder(104858, 12, 'Александр Иванов', '+7 (900) 555-01-01', 'Москва, ул. Тверская, 12, кв. 5', [['p11', 1]], 'delivered', 'ph1', { userId: 'u0' }));

    // Заказы других аптек
    push(makeOrder(104855, 0, 'Анна Смирнова', '+7 (916) 222-41-10', 'Санкт-Петербург, Невский пр-т, 40, кв. 7', [['p3', 2], ['p6', 1]], 'new', 'ph2', { userId: 'u1' }));
    push(makeOrder(104854, 1, 'Павел Ершов', '+7 (921) 300-55-12', 'Санкт-Петербург, ул. Рубинштейна, 15', [['p10', 1], ['p14', 1]], 'delivering', 'ph2'));
    push(makeOrder(104853, 2, 'Галина Титова', '+7 (911) 244-18-90', 'Санкт-Петербург, Богатырский пр-т, 9', [['p18', 1]], 'delivered', 'ph2'));
    push(makeOrder(104852, 0, 'Рустем Хайруллин', '+7 (917) 260-10-05', 'Казань, ул. Пушкина, 14', [['p5', 1], ['p9', 1]], 'confirmed', 'ph3'));
    push(makeOrder(104851, 2, 'Динара Сафина', '+7 (987) 290-33-71', 'Казань, ул. Профсоюзная, 22', [['p19', 2], ['p13', 1]], 'delivered', 'ph3'));
    push(makeOrder(104850, 3, 'Вячеслав Сорокин', '+7 (902) 600-70-08', 'Казань, ул. Чистопольская, 31', [['p20', 2]], 'cancelled', 'ph3'));
    push(makeOrder(104849, 0, 'Татьяна Белова', '+7 (922) 150-90-44', 'Екатеринбург, ул. Ленина, 45, кв. 60', [['p8', 2], ['p16', 1]], 'delivering', 'ph4'));
    push(makeOrder(104848, 1, 'Артём Крылов', '+7 (912) 605-21-37', 'Екатеринбург, ул. Малышева, 71', [['p12', 1]], 'delivered', 'ph4'));

    // История заказов за последние 28 дней
    for (let i = 0; i < 48; i++) {
      const phId = ['ph1', 'ph1', 'ph1', 'ph2', 'ph3', 'ph4'][i % 6];
      const pool = PRODUCTS.filter(function (p) { return p.pharmacyId === phId; });
      const items = [];
      const cnt = 1 + (i % 3);
      for (let k = 0; k < cnt; k++) {
        const p = pool[(i * 3 + k * 5 + 1) % pool.length];
        if (!items.find(function (x) { return x[0] === p.id; })) items.push([p.id, 1 + ((i + k) % 2)]);
      }
      const offset = 3 + (i % 26);
      const name = HISTORY_NAMES[i % HISTORY_NAMES.length];
      const addr = HISTORY_ADDRESSES[i % HISTORY_ADDRESSES.length];
      push(makeOrder(
        104500 + i, offset, name, '+7 (9XX) ' + (100 + i) + '-00-' + pad(10 + (i % 80)), addr, items,
        i % 17 === 0 ? 'cancelled' : 'delivered', phId,
        { pickup: i % 5 === 0, payment: i % 4 === 0 ? 'cash' : 'card' }
      ));
    }

    return {
      version: 3,
      createdAt: Date.now(),
      products: PRODUCTS.map(function (p) { return Object.assign({}, p); }),
      pharmacies: PHARMACIES.map(function (p) { return Object.assign({}, p); }),
      users: USERS.map(function (u) { return Object.assign({}, u); }),
      orders: orders,
      reviews: REVIEWS.map(function (r) { return Object.assign({}, r, { date: isoOffset(-r.date) }); }),
      promotions: PROMOS.map(function (p) { return Object.assign({}, p); }),
      tickets: TICKETS.map(function (t) { return Object.assign({}, t, { date: isoOffset(-t.date), replies: t.replies.map(function (x) { return Object.assign({}, x, { date: isoOffset(-x.date) }); }) }); }),
      cart: [],
      cartPromo: null,
      favorites: [],
      profile: { name: 'Александр Иванов', email: 'buyer@pharmamarket.ru', phone: '+7 (900) 555-01-01', address: 'Москва, ул. Тверская, 12, кв. 5' },
      city: 'Москва',
      pharmacyId: 'ph1',
      settings: Object.assign({}, SETTINGS),
      pharmacySettings: Object.assign({}, PHARMACY_SETTINGS),
      platform: JSON.parse(JSON.stringify(PLATFORM)),
      counters: { order: 104867 }
    };
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.version === 3) return parsed;
      }
    } catch (e) { /* ignore */ }
    const fresh = buildSeed();
    try { localStorage.setItem(KEY, JSON.stringify(fresh)); } catch (e) { /* ignore */ }
    return fresh;
  }

  let db = load();
  let memOnly = false;

  function save() {
    if (memOnly) return;
    try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { memOnly = true; }
  }

  function fmt(n) { return Math.round(Number(n) || 0).toLocaleString('ru-RU') + '\u00A0₽'; }
  function fmtNum(n) { return Math.round(Number(n) || 0).toLocaleString('ru-RU'); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function formatDate(iso) {
    if (!iso) return '—';
    const parts = String(iso).slice(0, 10).split('-');
    if (parts.length !== 3) return iso;
    return parts[2] + '.' + parts[1] + '.' + parts[0];
  }

  const PM = {
    KEY: KEY,
    CATEGORIES: CATEGORIES,
    STATUSES: STATUSES,
    NEXT_STATUS: NEXT_STATUS,
    STATUS_ACTION: STATUS_ACTION,
    get db() { return db; },
    fmt: fmt,
    fmtNum: fmtNum,
    esc: esc,
    formatDate: formatDate,
    todayISO: todayISO,
    isoOffset: isoOffset,
    save: save,

    reset: function () {
      try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ }
      db = buildSeed();
      memOnly = false;
      save();
    },

    /* ---------- lookups ---------- */
    product: function (id) { return db.products.find(function (p) { return p.id === id; }); },
    pharmacy: function (id) { return db.pharmacies.find(function (p) { return p.id === id; }); },
    pharmacyName: function (id) { const p = this.pharmacy(id); return p ? p.name : '—'; },
    order: function (id) { return db.orders.find(function (o) { return String(o.id) === String(id); }); },
    /* Аптека доступна покупателям, только если она активна (не на проверке и не заблокирована) */
    pharmacyActive: function (id) { const p = this.pharmacy(id); return !!p && p.status === 'active'; },
    productVisible: function (p) { return !!p && this.pharmacyActive(p.pharmacyId); },
    visibleProducts: function () {
      const self = this;
      return db.products.filter(function (p) { return self.pharmacyActive(p.pharmacyId); });
    },
    discountPercent: function (p) {
      if (!p.oldPrice || p.oldPrice <= p.price) return 0;
      return Math.round((1 - p.price / p.oldPrice) * 100);
    },

    /* ---------- cart ---------- */
    cartCount: function () {
      const self = this;
      return db.cart.reduce(function (s, i) {
        const p = self.product(i.productId);
        return s + (p && self.pharmacyActive(p.pharmacyId) ? i.qty : 0);
      }, 0);
    },
    cartQty: function (productId) { const it = db.cart.find(function (i) { return i.productId === productId; }); return it ? it.qty : 0; },
    addToCart: function (productId, qty) {
      const p = this.product(productId);
      if (!p || !this.pharmacyActive(p.pharmacyId)) return;
      qty = qty || 1;
      const it = db.cart.find(function (i) { return i.productId === productId; });
      if (it) it.qty += qty; else db.cart.push({ productId: productId, qty: qty });
      this.save();
    },
    setQty: function (productId, qty) {
      const it = db.cart.find(function (i) { return i.productId === productId; });
      if (!it) return;
      if (qty <= 0) db.cart = db.cart.filter(function (i) { return i.productId !== productId; });
      else it.qty = Math.min(qty, 99);
      this.save();
    },
    removeFromCart: function (productId) {
      db.cart = db.cart.filter(function (i) { return i.productId !== productId; });
      this.save();
    },
    clearCart: function () { db.cart = []; db.cartPromo = null; this.save(); },

    activePromo: function () {
      if (!db.cartPromo) return null;
      const code = String(db.cartPromo).trim().toUpperCase();
      return db.promotions.find(function (p) {
        return p.active && p.code && String(p.code).trim().toUpperCase() === code && p.discount > 0;
      }) || null;
    },
    applyPromo: function (code) {
      const c = String(code || '').trim();
      if (!c) return { ok: false, message: 'Введите промокод' };
      const promo = db.promotions.find(function (p) {
        return p.active && p.code && String(p.code).trim().toUpperCase() === c.toUpperCase() && p.discount > 0;
      });
      if (!promo) return { ok: false, message: 'Промокод не найден или неактивен' };
      db.cartPromo = promo.code;
      this.save();
      return { ok: true, promo: promo, message: 'Промокод применён: −' + promo.discount + '%' };
    },
    removePromo: function () { db.cartPromo = null; this.save(); },

    cartDetails: function (deliveryType) {
      const self = this;
      const items = db.cart.map(function (i) {
        const p = self.product(i.productId);
        if (!p || !self.pharmacyActive(p.pharmacyId)) return null;
        return { product: p, qty: i.qty, sum: p.price * i.qty };
      }).filter(Boolean);
      const count = items.reduce(function (s, i) { return s + i.qty; }, 0);
      const subtotal = items.reduce(function (s, i) { return s + i.sum; }, 0);
      const promo = this.activePromo();
      const discount = promo ? Math.round(subtotal * promo.discount / 100) : 0;
      const pickup = deliveryType === 'pickup';
      const freeFrom = db.settings.freeDeliveryFrom;
      const delivery = (pickup || subtotal - discount >= freeFrom) ? 0 : db.settings.deliveryFee;
      return { items: items, count: count, subtotal: subtotal, promo: promo, discount: discount, delivery: delivery, total: subtotal - discount + delivery, deliveryType: pickup ? 'pickup' : 'courier' };
    },

    createOrder: function (info) {
      info = info || {};
      const d = this.cartDetails(info.deliveryType);
      if (!d.items.length) return null;
      const phCount = {};
      d.items.forEach(function (it) { phCount[it.product.pharmacyId] = (phCount[it.product.pharmacyId] || 0) + it.qty; });
      const pharmacyId = Object.keys(phCount).sort(function (a, b) { return phCount[b] - phCount[a]; })[0] || 'ph1';
      db.counters.order += 1;
      const order = {
        id: String(db.counters.order),
        userId: 'u0',
        customer: info.customer || db.profile.name,
        phone: info.phone || db.profile.phone,
        address: info.deliveryType === 'pickup' ? (info.pickupPoint || 'Самовывоз из аптеки') : (info.address || db.profile.address),
        pharmacyId: pharmacyId,
        items: d.items.map(function (it) { return { productId: it.product.id, name: it.product.name + ', ' + it.product.subtitle, price: it.product.price, qty: it.qty }; }),
        subtotal: d.subtotal, discount: d.discount, promo: d.promo ? d.promo.code : null, delivery: d.delivery,
        total: d.total, status: db.settings.autoConfirm ? 'confirmed' : 'new', date: todayISO(),
        deliveryType: d.deliveryType, payment: info.payment || 'card', comment: info.comment || ''
      };
      db.orders.unshift(order);
      db.cart = [];
      db.cartPromo = null;
      this.save();
      return order;
    },

    /* ---------- favorites ---------- */
    isFavorite: function (id) { return db.favorites.indexOf(id) !== -1; },
    favCount: function () {
      const self = this;
      return db.favorites.filter(function (id) { return self.productVisible(self.product(id)); }).length;
    },
    toggleFavorite: function (id) {
      if (db.favorites.indexOf(id) !== -1) db.favorites = db.favorites.filter(function (x) { return x !== id; });
      else db.favorites.push(id);
      this.save();
      return this.isFavorite(id);
    },

    /* ---------- orders ---------- */
    updateOrderStatus: function (id, status) {
      const o = this.order(id);
      if (!o || !STATUSES[status]) return null;
      o.status = status;
      this.save();
      return o;
    },
    pharmacyOrders: function (pharmacyId) {
      return db.orders.filter(function (o) { return o.pharmacyId === pharmacyId; });
    },
    pharmacyStats: function (pharmacyId) {
      const ph = this.pharmacy(pharmacyId);
      const orders = this.pharmacyOrders(pharmacyId);
      const active = orders.filter(function (o) { return o.status !== 'cancelled'; });
      const revenue = active.reduce(function (s, o) { return s + o.total; }, 0);
      const sold = active.reduce(function (s, o) { return s + o.items.reduce(function (a, i) { return a + i.qty; }, 0); }, 0);
      const newCount = orders.filter(function (o) { return o.status === 'new'; }).length;
      const delivered = orders.filter(function (o) { return o.status === 'delivered'; });
      return {
        orders: orders, newCount: newCount, revenue: revenue, sold: sold,
        avgCheck: active.length ? Math.round(revenue / active.length) : 0,
        deliveredCount: delivered.length,
        rating: ph ? ph.rating : 0
      };
    },
    weeklyOrders: function (pharmacyId) {
      const self = this;
      const weekdays = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
      const out = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setHours(12, 0, 0, 0);
        d.setDate(d.getDate() - i);
        const iso = toISO(d);
        const cnt = self.pharmacyOrders(pharmacyId).filter(function (o) { return o.date === iso && o.status !== 'cancelled'; }).length;
        out.push({ label: weekdays[d.getDay()], date: iso, value: cnt });
      }
      return out;
    },

    /* ---------- products ---------- */
    addProduct: function (data) {
      const p = Object.assign({
        id: 'p' + (Date.now() % 1000000),
        name: 'Новый товар', subtitle: '', category: CATEGORIES[0], price: 0, oldPrice: 0,
        pharmacyId: db.pharmacyId, rating: 0, reviews: 0, badge: '', stock: 0,
        art: 'box', tint: 'mint', description: ''
      }, data);
      p.price = Math.max(0, Math.round(Number(p.price) || 0));
      p.oldPrice = Math.max(0, Math.round(Number(p.oldPrice) || 0));
      p.stock = Math.max(0, Math.round(Number(p.stock) || 0));
      this.recalcBadge(p);
      db.products.push(p);
      this.save();
      return p;
    },
    updateProduct: function (id, data) {
      const p = this.product(id);
      if (!p) return null;
      Object.assign(p, data);
      p.price = Math.max(0, Math.round(Number(p.price) || 0));
      p.oldPrice = Math.max(0, Math.round(Number(p.oldPrice) || 0));
      p.stock = Math.max(0, Math.round(Number(p.stock) || 0));
      this.recalcBadge(p);
      this.save();
      return p;
    },
    recalcBadge: function (p) {
      const d = this.discountPercent(p);
      if (d > 0) p.badge = '-' + d + '%';
      else if (p.badge && /^-\d+%$/.test(p.badge)) p.badge = '';
    },
    deleteProduct: function (id) {
      db.products = db.products.filter(function (p) { return p.id !== id; });
      db.cart = db.cart.filter(function (i) { return i.productId !== id; });
      db.favorites = db.favorites.filter(function (x) { return x !== id; });
      this.save();
    },

    /* ---------- reviews ---------- */
    productReviews: function (productId) {
      return db.reviews.filter(function (r) { return r.productId === productId; }).sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    },
    addReview: function (productId, data) {
      const r = {
        id: 'r' + Date.now(), productId: productId, author: (data.author || 'Покупатель').trim() || 'Покупатель',
        rating: Math.min(5, Math.max(1, Number(data.rating) || 5)), text: (data.text || '').trim(),
        date: todayISO(), reply: ''
      };
      db.reviews.unshift(r);
      const p = this.product(productId);
      if (p) {
        const all = db.reviews.filter(function (x) { return x.productId === productId; });
        const sum = all.reduce(function (s, x) { return s + Number(x.rating); }, 0);
        p.rating = Math.round((sum / all.length) * 10) / 10;
        p.reviews = Math.max(1, Number(p.reviews) || 0) + 1;
      }
      this.save();
      return r;
    },
    replyReview: function (id, text) {
      const r = db.reviews.find(function (x) { return x.id === id; });
      if (!r) return null;
      r.reply = String(text || '').trim();
      this.save();
      return r;
    },

    /* ---------- tickets ---------- */
    addTicket: function (data) {
      const seq = 1024 + db.tickets.length;
      const t = {
        id: 'TK-' + seq, user: data.user || db.profile.name, email: data.email || db.profile.email,
        subject: String(data.subject || '').trim(), message: String(data.message || '').trim(),
        status: 'open', date: todayISO(), replies: []
      };
      db.tickets.unshift(t);
      this.save();
      return t;
    },
    replyTicket: function (id, text, author) {
      const t = db.tickets.find(function (x) { return x.id === id; });
      if (!t) return null;
      t.replies.push({ author: author || 'Поддержка', text: String(text || '').trim(), date: todayISO() });
      if (t.status === 'open') t.status = 'progress';
      this.save();
      return t;
    },
    setTicketStatus: function (id, status) {
      const t = db.tickets.find(function (x) { return x.id === id; });
      if (!t) return null;
      t.status = status;
      this.save();
      return t;
    },

    /* ---------- users & pharmacies (admin) ---------- */
    setUserStatus: function (id, status) {
      const u = db.users.find(function (x) { return x.id === id; });
      if (!u) return null;
      u.status = status;
      this.save();
      return u;
    },
    addPharmacy: function (data) {
      const ph = Object.assign({
        id: 'ph' + (Date.now() % 100000), name: 'Новая аптека', city: 'Москва', address: '', phone: '', email: '',
        rating: 0, verified: false, license: '', status: 'pending', joined: todayISO(), hours: '09:00 – 21:00', about: ''
      }, data);
      db.pharmacies.push(ph);
      this.save();
      return ph;
    },
    setPharmacyStatus: function (id, status) {
      const ph = this.pharmacy(id);
      if (!ph) return null;
      ph.status = status;
      ph.verified = status === 'active';
      this.save();
      return ph;
    },

    /* ---------- promotions ---------- */
    addPromo: function (data) {
      const pr = Object.assign({
        id: 'pr' + Date.now(), title: 'Новая акция', subtitle: '', code: '', discount: 0,
        placement: 'Главная — баннер', active: true, clicks: 0, conversions: 0
      }, data);
      pr.discount = Math.min(90, Math.max(0, Math.round(Number(pr.discount) || 0)));
      db.promotions.unshift(pr);
      this.save();
      return pr;
    },
    togglePromo: function (id) {
      const pr = db.promotions.find(function (x) { return x.id === id; });
      if (!pr) return null;
      pr.active = !pr.active;
      this.save();
      return pr;
    },
    deletePromo: function (id) {
      const idx = db.promotions.findIndex(function (x) { return x.id === id; });
      if (idx === -1) return null;
      const removed = db.promotions.splice(idx, 1)[0];
      if (removed.code && db.cartPromo && String(db.cartPromo).toUpperCase() === String(removed.code).toUpperCase()) {
        db.cartPromo = null;
      }
      this.save();
      return removed;
    },

    /* ---------- profile & settings ---------- */
    updateProfile: function (data) { Object.assign(db.profile, data); this.save(); return db.profile; },
    updatePharmacyProfile: function (data) {
      const ph = this.pharmacy(db.pharmacyId);
      if (!ph) return null;
      Object.assign(ph, data);
      this.save();
      return ph;
    },
    updateSettings: function (data) { Object.assign(db.settings, data); this.save(); return db.settings; },
    updatePharmacySettings: function (data) { Object.assign(db.pharmacySettings, data); this.save(); return db.pharmacySettings; },
    setCity: function (city) { db.city = city; this.save(); },

    /* ---------- analytics helpers ---------- */
    ordersByCategory: function (orders) {
      const map = {};
      const self = this;
      orders.filter(function (o) { return o.status !== 'cancelled'; }).forEach(function (o) {
        o.items.forEach(function (it) {
          const p = self.product(it.productId);
          const cat = p ? p.category : 'Прочее';
          map[cat] = (map[cat] || 0) + it.price * it.qty;
        });
      });
      return Object.keys(map).map(function (k) { return { name: k, value: map[k] }; }).sort(function (a, b) { return b.value - a.value; });
    },
    topProducts: function (orders, limit) {
      const map = {};
      const self = this;
      orders.filter(function (o) { return o.status !== 'cancelled'; }).forEach(function (o) {
        o.items.forEach(function (it) {
          if (!map[it.productId]) {
            const p = self.product(it.productId);
            map[it.productId] = { id: it.productId, name: p ? p.name : it.name, subtitle: p ? p.subtitle : '', qty: 0, revenue: 0, art: p ? p.art : 'box', tint: p ? p.tint : 'mint' };
          }
          map[it.productId].qty += it.qty;
          map[it.productId].revenue += it.price * it.qty;
        });
      });
      return Object.keys(map).map(function (k) { return map[k]; }).sort(function (a, b) { return b.revenue - a.revenue; }).slice(0, limit || 5);
    }
  };

  window.PM = PM;
})();
