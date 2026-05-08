import React, { useMemo, useState } from 'react';

const STATUS_LABELS = {
  created: 'Создан',
  booked: 'Подтвержден / Забронирован',
  inProgress: 'В исполнении',
  done: 'Выполнен',
  cancelled: 'Отменен',
};

const STATUS_ORDER = ['created', 'booked', 'inProgress', 'done'];

const catalog = [
  { id: 'mixer', name: 'Микшерный пульт Yamaha MG16XU', type: 'Звук' },
  { id: 'speaker', name: 'Акустическая система QSC K12.2', type: 'Звук' },
  { id: 'light', name: 'Световая голова Chauvet Intimidator', type: 'Свет' },
  { id: 'screen', name: 'LED экран 3x2 м', type: 'Видео' },
  { id: 'projector', name: 'Проектор Epson 7000 lm', type: 'Видео' },
];

const offers = [
  {
    id: 'offer-1',
    supplier: 'StagePro',
    supplierRating: 4.8,
    equipmentId: 'mixer',
    photo: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=640&q=80',
    description: '16 каналов, встроенные эффекты, USB-аудиоинтерфейс',
    price: 12000,
    deposit: 30000,
    minDays: 1,
    city: 'Москва',
    delivery: 'Доставка за 3 часа',
    deliveryFee: 2500,
    deliveryOptions: ['delivery', 'setup', 'support'],
    stock: ['2026-05-14', '2026-05-20', '2026-05-25'],
  },
  {
    id: 'offer-2',
    supplier: 'EventTech',
    supplierRating: 4.4,
    equipmentId: 'speaker',
    photo: 'https://images.unsplash.com/photo-1483412033650-1015ddeb83d1?auto=format&fit=crop&w=640&q=80',
    description: 'Активная акустика 2 кВт, подходит для площадок до 600 человек',
    price: 15000,
    deposit: 35000,
    minDays: 1,
    city: 'Москва',
    delivery: 'Самовывоз или доставка на следующий день',
    deliveryFee: 1200,
    deliveryOptions: ['delivery'],
    stock: ['2026-05-14', '2026-05-18', '2026-05-20'],
  },
  {
    id: 'offer-3',
    supplier: 'Light&Sound Hub',
    supplierRating: 4.9,
    equipmentId: 'light',
    photo: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=640&q=80',
    description: 'Поворотная LED голова, 200 Вт, 12 цветовых режимов',
    price: 10500,
    deposit: 25000,
    minDays: 1,
    city: 'Санкт-Петербург',
    delivery: 'Доставка и монтаж в день мероприятия',
    deliveryFee: 3000,
    deliveryOptions: ['delivery', 'setup'],
    stock: ['2026-05-14', '2026-05-19', '2026-05-24'],
  },
  {
    id: 'offer-4',
    supplier: 'VisualRent',
    supplierRating: 4.6,
    equipmentId: 'screen',
    photo: 'https://images.unsplash.com/photo-1470229538611-16ba8c7ffbd7?auto=format&fit=crop&w=640&q=80',
    description: 'Высокая яркость, модульная конструкция, indoor/outdoor',
    price: 38000,
    deposit: 100000,
    minDays: 1,
    city: 'Москва',
    delivery: 'Доставка + монтаж + техподдержка',
    deliveryFee: 6000,
    deliveryOptions: ['delivery', 'setup', 'support'],
    stock: ['2026-05-20', '2026-05-25'],
  },
  {
    id: 'offer-5',
    supplier: 'VisualRent',
    supplierRating: 4.6,
    equipmentId: 'projector',
    photo: 'https://images.unsplash.com/photo-1527176930608-09cb256ab504?auto=format&fit=crop&w=640&q=80',
    description: 'Лазерный проектор для конференций и выставок',
    price: 22000,
    deposit: 50000,
    minDays: 1,
    city: 'Казань',
    delivery: 'Доставка в течение 24 часов',
    deliveryFee: 2000,
    deliveryOptions: ['delivery', 'support'],
    stock: ['2026-05-14', '2026-05-16', '2026-05-20'],
  },
];

const initialRequest = {
  eventType: 'Конференция',
  eventDate: '2026-05-14',
  city: 'Москва',
  budget: 90000,
  equipmentIds: ['mixer', 'speaker'],
  extras: ['delivery'],
};

function currency(value) {
  return new Intl.NumberFormat('ru-RU').format(value);
}

function canTransition(from, to) {
  if (from === 'cancelled' || from === 'done') {
    return false;
  }
  if (to === 'cancelled') {
    return true;
  }
  const fromIndex = STATUS_ORDER.indexOf(from);
  const toIndex = STATUS_ORDER.indexOf(to);
  return toIndex === fromIndex + 1;
}

export default function HomePage() {
  const [isRegistered, setIsRegistered] = useState(false);
  const [request, setRequest] = useState(initialRequest);
  const [submitted, setSubmitted] = useState(false);
  const [selectedForCompare, setSelectedForCompare] = useState([]);
  const [orders, setOrders] = useState([]);
  const [filters, setFilters] = useState({
    maxPrice: 50000,
    minRating: 4,
    onlyDelivery: false,
  });

  const blockedOfferIds = useMemo(
    () =>
      orders
        .filter((order) => ['booked', 'inProgress'].includes(order.status) && order.date === request.eventDate)
        .map((order) => order.offerId),
    [orders, request.eventDate],
  );

  const requestResult = useMemo(() => {
    if (!submitted) {
      return [];
    }

    return offers
      .map((offer) => ({ ...offer, equipment: catalog.find((item) => item.id === offer.equipmentId) }))
      .filter((offer) => request.equipmentIds.includes(offer.equipmentId))
      .filter((offer) => offer.city === request.city)
      .filter((offer) => offer.stock.includes(request.eventDate))
      .filter((offer) => offer.price <= filters.maxPrice)
      .filter((offer) => offer.price + offer.deliveryFee <= request.budget)
      .filter((offer) => offer.supplierRating >= filters.minRating)
      .filter((offer) => (filters.onlyDelivery ? offer.deliveryOptions.includes('delivery') : true))
      .filter((offer) => request.extras.every((extra) => offer.deliveryOptions.includes(extra)))
      .filter((offer) => !blockedOfferIds.includes(offer.id))
      .sort((a, b) => a.price - b.price);
  }, [submitted, request, filters, blockedOfferIds]);

  const totalSelectedPrice = useMemo(
    () => requestResult.reduce((acc, offer) => acc + offer.price + offer.deliveryFee, 0),
    [requestResult],
  );

  function handleRequestChange(field, value) {
    setRequest((prev) => ({ ...prev, [field]: value }));
  }

  function toggleEquipment(id) {
    setRequest((prev) => ({
      ...prev,
      equipmentIds: prev.equipmentIds.includes(id)
        ? prev.equipmentIds.filter((item) => item !== id)
        : [...prev.equipmentIds, id],
    }));
  }

  function toggleExtra(extraId) {
    setRequest((prev) => ({
      ...prev,
      extras: prev.extras.includes(extraId) ? prev.extras.filter((item) => item !== extraId) : [...prev.extras, extraId],
    }));
  }

  function toggleCompare(offerId) {
    setSelectedForCompare((prev) => {
      if (prev.includes(offerId)) {
        return prev.filter((id) => id !== offerId);
      }
      if (prev.length >= 3) {
        return prev;
      }
      return [...prev, offerId];
    });
  }

  function bookOffer(offerId) {
    if (!isRegistered) {
      return;
    }
    const hasConflict = orders.some(
      (order) => order.offerId === offerId && ['booked', 'inProgress'].includes(order.status) && order.date === request.eventDate,
    );
    if (hasConflict) {
      return;
    }
    const offer = offers.find((item) => item.id === offerId);
    const equipment = catalog.find((item) => item.id === offer.equipmentId);

    setOrders((prev) => [
      {
        id: `ORD-${String(prev.length + 1).padStart(4, '0')}`,
        offerId,
        equipmentName: equipment.name,
        supplier: offer.supplier,
        date: request.eventDate,
        city: request.city,
        status: 'booked',
        total: offer.price + offer.deliveryFee,
      },
      ...prev,
    ]);
  }

  function updateOrderStatus(orderId, nextStatus) {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) {
          return order;
        }
        return canTransition(order.status, nextStatus) ? { ...order, status: nextStatus } : order;
      }),
    );
  }

  const compareCards = requestResult.filter((offer) => selectedForCompare.includes(offer.id));

  return (
    <main className="w-full bg-slate-50 min-h-screen pb-14">
      <section className="bg-slate-900 text-white px-6 py-12">
        <div className="max-w-6xl mx-auto space-y-5">
          <h1 className="text-4xl font-bold">Платформа аренды оборудования для мероприятий</h1>
          <p className="text-slate-300 max-w-3xl">
            Прототип фронтенда: создание заявки, интеллектуальный подбор предложений, сравнение, бронирование и контроль
            статуса заказа в личном кабинете.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <button
              onClick={() => setIsRegistered((prev) => !prev)}
              className="bg-indigo-500 hover:bg-indigo-600 px-5 py-2 rounded-lg font-semibold transition"
            >
              {isRegistered ? 'Выйти (демо)' : 'Зарегистрироваться (демо)'}
            </button>
            <span className="text-sm text-slate-300">
              Статус: {isRegistered ? 'Пользователь зарегистрирован' : 'Гость, бронирование недоступно'}
            </span>
          </div>
        </div>
      </section>

      <section id="catalog" className="max-w-6xl mx-auto px-6 mt-8">
        <div className="bg-white rounded-2xl shadow-sm p-6 space-y-6">
          <h2 className="text-2xl font-semibold">1) Создание запроса на аренду</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="space-y-1">
              <span className="text-sm text-slate-600">Тип мероприятия</span>
              <select
                value={request.eventType}
                onChange={(e) => handleRequestChange('eventType', e.target.value)}
                className="w-full border rounded-lg px-3 py-2"
              >
                <option>Конференция</option>
                <option>Концерт</option>
                <option>Выставка</option>
                <option>Форум</option>
                <option>Частное мероприятие</option>
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-sm text-slate-600">Город</span>
              <select
                value={request.city}
                onChange={(e) => handleRequestChange('city', e.target.value)}
                className="w-full border rounded-lg px-3 py-2"
              >
                <option>Москва</option>
                <option>Санкт-Петербург</option>
                <option>Казань</option>
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-sm text-slate-600">Дата проведения</span>
              <input
                type="date"
                value={request.eventDate}
                onChange={(e) => handleRequestChange('eventDate', e.target.value)}
                className="w-full border rounded-lg px-3 py-2"
              />
            </label>
            <label className="space-y-1">
              <span className="text-sm text-slate-600">Бюджет (руб.)</span>
              <input
                type="number"
                min={10000}
                value={request.budget}
                onChange={(e) => handleRequestChange('budget', Number(e.target.value))}
                className="w-full border rounded-lg px-3 py-2"
              />
            </label>
          </div>

          <div className="space-y-2">
            <p className="text-sm text-slate-600">Выбор оборудования из каталога</p>
            <div className="flex flex-wrap gap-2">
              {catalog.map((item) => (
                <button
                  key={item.id}
                  onClick={() => toggleEquipment(item.id)}
                  className={`px-3 py-2 rounded-lg border text-sm ${
                    request.equipmentIds.includes(item.id)
                      ? 'bg-indigo-100 border-indigo-400 text-indigo-700'
                      : 'bg-white border-slate-300'
                  }`}
                >
                  {item.name}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-sm text-slate-600">Дополнительные требования</p>
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'delivery', label: 'Доставка' },
                { id: 'setup', label: 'Монтаж' },
                { id: 'support', label: 'Техническое обслуживание' },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => toggleExtra(item.id)}
                  className={`px-3 py-2 rounded-lg border text-sm ${
                    request.extras.includes(item.id)
                      ? 'bg-emerald-100 border-emerald-400 text-emerald-700'
                      : 'bg-white border-slate-300'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={() => setSubmitted(true)}
            className="bg-slate-900 text-white px-6 py-3 rounded-lg hover:bg-slate-700 transition"
          >
            Сформировать выдачу
          </button>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 mt-8">
        <div className="bg-white rounded-2xl shadow-sm p-6 space-y-4">
          <h2 className="text-2xl font-semibold">2) Фильтры и сравнение предложений</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <label className="space-y-1">
              <span className="text-sm text-slate-600">Макс. цена аренды</span>
              <input
                type="range"
                min={8000}
                max={50000}
                step={500}
                value={filters.maxPrice}
                onChange={(e) => setFilters((prev) => ({ ...prev, maxPrice: Number(e.target.value) }))}
                className="w-full"
              />
              <span className="text-sm text-slate-700">{currency(filters.maxPrice)} руб.</span>
            </label>
            <label className="space-y-1">
              <span className="text-sm text-slate-600">Мин. рейтинг поставщика</span>
              <select
                value={filters.minRating}
                onChange={(e) => setFilters((prev) => ({ ...prev, minRating: Number(e.target.value) }))}
                className="w-full border rounded-lg px-3 py-2"
              >
                <option value={4}>4.0+</option>
                <option value={4.5}>4.5+</option>
                <option value={4.8}>4.8+</option>
              </select>
            </label>
            <label className="flex items-center gap-2 mt-7">
              <input
                type="checkbox"
                checked={filters.onlyDelivery}
                onChange={(e) => setFilters((prev) => ({ ...prev, onlyDelivery: e.target.checked }))}
              />
              <span className="text-sm">Только с доставкой</span>
            </label>
          </div>

          <p className="text-sm text-slate-600">
            Найдено предложений: {requestResult.length}. Общая потенциальная стоимость: {currency(totalSelectedPrice)} руб.
            {' '}Учитывается лимит бюджета заявки: {currency(request.budget)} руб.
          </p>
        </div>
      </section>

      <section id="orders" className="max-w-6xl mx-auto px-6 mt-8">
        <h2 className="text-2xl font-semibold mb-4">3) Каталог предложений поставщиков</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {requestResult.map((offer) => (
            <article key={offer.id} className="bg-white rounded-2xl shadow-sm overflow-hidden border border-slate-100">
              <img src={offer.photo} alt={offer.equipment.name} className="w-full h-48 object-cover" />
              <div className="p-5 space-y-3">
                <h3 className="text-lg font-semibold">{offer.equipment.name}</h3>
                <p className="text-sm text-slate-600">{offer.description}</p>
                <div className="text-sm space-y-1">
                  <p>
                    <strong>Поставщик:</strong> {offer.supplier} ({offer.supplierRating})
                  </p>
                  <p>
                    <strong>Условия аренды:</strong> {currency(offer.price)} руб., залог {currency(offer.deposit)} руб., от{' '}
                    {offer.minDays} дня
                  </p>
                  <p>
                    <strong>Доставка:</strong> {offer.delivery} ({currency(offer.deliveryFee)} руб.)
                  </p>
                  <p>
                    <strong>Доступность на дату:</strong> есть
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => toggleCompare(offer.id)}
                    className="px-3 py-2 rounded-lg border border-slate-300 text-sm hover:bg-slate-100"
                  >
                    {selectedForCompare.includes(offer.id) ? 'Убрать из сравнения' : 'Сравнить'}
                  </button>
                  <button
                    onClick={() => bookOffer(offer.id)}
                    className="px-3 py-2 rounded-lg bg-indigo-600 text-white text-sm hover:bg-indigo-700"
                  >
                    {isRegistered ? 'Забронировать' : 'Запросить коммерческое предложение'}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
        {submitted && requestResult.length === 0 && (
          <p className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-amber-700 mt-4">
            Подходящие предложения не найдены. Измените фильтры, город, дату или список оборудования.
          </p>
        )}
      </section>

      <section className="max-w-6xl mx-auto px-6 mt-8">
        <div className="bg-white rounded-2xl shadow-sm p-6 space-y-4">
          <h2 className="text-2xl font-semibold">Сравнение (до 3 предложений)</h2>
          {compareCards.length === 0 ? (
            <p className="text-slate-500">Добавьте предложения в сравнение.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {compareCards.map((item) => (
                <div key={item.id} className="border rounded-xl p-4 space-y-1">
                  <p className="font-semibold">{item.equipment.name}</p>
                  <p className="text-sm">Цена: {currency(item.price)} руб.</p>
                  <p className="text-sm">Доставка: {currency(item.deliveryFee)} руб.</p>
                  <p className="text-sm">Рейтинг: {item.supplierRating}</p>
                  <p className="text-sm">Поставщик: {item.supplier}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 mt-8">
        <div className="bg-white rounded-2xl shadow-sm p-6 space-y-4">
          <h2 className="text-2xl font-semibold">4) Личный кабинет: статусы заказов</h2>
          <p className="text-sm text-slate-600">
            Реализован жизненный цикл заявки: Создан - Подтвержден/Забронирован - В исполнении - Выполнен - Отменен.
            Конфликт бронирования исключается на уровне фронтовой бизнес-логики.
          </p>
          {orders.length === 0 ? (
            <p className="text-slate-500">Пока нет заказов. Забронируйте оборудование из списка выше.</p>
          ) : (
            <div className="space-y-3">
              {orders.map((order) => (
                <div key={order.id} className="border border-slate-200 rounded-xl p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold">
                        {order.id} - {order.equipmentName}
                      </p>
                      <p className="text-sm text-slate-600">
                        {order.city}, {order.date}, {order.supplier}
                      </p>
                      <p className="text-sm text-slate-600">Сумма: {currency(order.total)} руб.</p>
                    </div>
                    <span className="text-sm bg-slate-100 px-3 py-1 rounded-full">{STATUS_LABELS[order.status]}</span>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-3">
                    <button
                      onClick={() => updateOrderStatus(order.id, 'inProgress')}
                      className="px-3 py-1.5 text-sm rounded-lg border border-slate-300 hover:bg-slate-100"
                    >
                      В исполнении
                    </button>
                    <button
                      onClick={() => updateOrderStatus(order.id, 'done')}
                      className="px-3 py-1.5 text-sm rounded-lg border border-slate-300 hover:bg-slate-100"
                    >
                      Выполнен
                    </button>
                    <button
                      onClick={() => updateOrderStatus(order.id, 'cancelled')}
                      className="px-3 py-1.5 text-sm rounded-lg border border-red-200 text-red-600 hover:bg-red-50"
                    >
                      Отменить
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}