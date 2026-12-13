import assert from 'node:assert/strict';
import test from 'node:test';
import {
  addCartLine,
  buildCartItems,
  calculateCartTotals,
  canCheckout,
  clampQuantity,
  hasOutOfStockItems,
  removeCartLine,
  setCartLineQuantity,
} from '../src/domain/cart';
import {
  catalogQueryToSearchParams,
  filterAndSortBooks,
  filterBooks,
  hasActiveFilters,
  parseBooks,
  parseCatalogQuery,
  sortBooks,
  type CatalogQuery,
} from '../src/domain/catalog';
import {
  createEmptyCheckoutForm,
  normalizePhone,
  validateCheckout,
} from '../src/domain/checkout';
import {
  formatDelivery,
  formatRubles,
  pluralizePositions,
} from '../src/domain/format';
import {
  buildOrder,
  getNextOrderNumber,
  sortOrdersNewestFirst,
} from '../src/domain/orders';
import { getDiscountPercent } from '../src/domain/pricing';
import type { Book, CartLine, Customer } from '../src/domain/types';

function makeBook(overrides: Partial<Book> = {}): Book {
  return {
    id: 'book-1',
    title: 'Тестовая книга',
    author: 'Иван Петров',
    genre: 'Роман',
    price: 500,
    rating: 4.2,
    year: 2020,
    pages: 200,
    inStock: true,
    description: 'Описание тестовой книги.',
    ...overrides,
  };
}

function makeQuery(overrides: Partial<CatalogQuery> = {}): CatalogQuery {
  return {
    search: '',
    genres: [],
    minPrice: null,
    maxPrice: null,
    onlyInStock: false,
    sort: 'rating',
    ...overrides,
  };
}

test('formatRubles делит тысячи и добавляет знак рубля', () => {
  assert.equal(formatRubles(1290), '1 290 ₽');
});

test('скидка считается от старой цены', () => {
  const book = makeBook({ price: 800, oldPrice: 1000 });
  assert.equal(getDiscountPercent(book), 20);
  assert.equal(getDiscountPercent(makeBook()), null);
});

test('поиск идёт по названию и автору без учёта регистра', () => {
  const books = [
    makeBook({ id: 'one', title: 'Норвежский лес', author: 'Харуки Мураками' }),
    makeBook({ id: 'two', title: 'Дюна', author: 'Фрэнк Герберт' }),
  ];

  assert.deepEqual(
    filterBooks(books, makeQuery({ search: 'МУРАКАМИ' })).map(
      (book) => book.id,
    ),
    ['one'],
  );
  assert.deepEqual(
    filterBooks(books, makeQuery({ search: 'дюн' })).map((book) => book.id),
    ['two'],
  );
});

test('жанры, цена и наличие фильтруются вместе', () => {
  const books = [
    makeBook({ id: 'one', genre: 'Роман', price: 500 }),
    makeBook({ id: 'two', genre: 'Поэзия', price: 900 }),
    makeBook({
      id: 'three',
      genre: 'Поэзия',
      price: 700,
      inStock: false,
    }),
  ];
  const result = filterBooks(
    books,
    makeQuery({
      genres: ['Поэзия'],
      minPrice: 600,
      maxPrice: 800,
      onlyInStock: true,
    }),
  );

  assert.deepEqual(result, []);
});

test('сортировка по цене и рейтингу не меняет исходный массив', () => {
  const books = [
    makeBook({ id: 'expensive', price: 900, rating: 4.9 }),
    makeBook({ id: 'cheap', price: 300, rating: 4.1 }),
    makeBook({ id: 'middle', price: 600, rating: 4.5 }),
  ];
  const originalIds = books.map((book) => book.id);

  assert.deepEqual(
    sortBooks(books, 'price-asc').map((book) => book.id),
    ['cheap', 'middle', 'expensive'],
  );
  assert.deepEqual(
    sortBooks(books, 'rating').map((book) => book.id),
    ['expensive', 'middle', 'cheap'],
  );
  assert.deepEqual(
    books.map((book) => book.id),
    originalIds,
  );
});

test('параметры каталога переживают запись и чтение URL', () => {
  const query = makeQuery({
    search: 'лес',
    genres: ['Роман', 'Поэзия'],
    minPrice: 300,
    maxPrice: 1200,
    onlyInStock: true,
    sort: 'price-desc',
  });
  const parsed = parseCatalogQuery(catalogQueryToSearchParams(query));

  assert.deepEqual(parsed, query);
});

test('некорректные параметры URL заменяются значениями по умолчанию', () => {
  const params = new URLSearchParams(
    'genre=Неизвестный&min=-2&max=abc&sort=random&stock=true',
  );
  const query = parseCatalogQuery(params);

  assert.deepEqual(query, makeQuery());
  assert.equal(hasActiveFilters(query), false);
});

test('parseBooks отбрасывает записи неверной формы', () => {
  const result = parseBooks([
    {
      id: 'valid',
      title: 'Книга',
      author: 'Автор',
      genre: 'Роман',
      price: 500,
      rating: 4.5,
      year: 2020,
      pages: 300,
      inStock: true,
      description: 'Описание',
    },
    {
      id: 'invalid',
      title: 'Без цены',
      author: 'Автор',
      genre: 'Роман',
      rating: 4.5,
      year: 2020,
      pages: 300,
      inStock: true,
      description: 'Описание',
    },
  ]);

  assert.equal(result.length, 1);
  assert.equal(result[0]?.id, 'valid');
});

test('количество clampится в диапазоне от 1 до 10', () => {
  assert.equal(clampQuantity(-5), 1);
  assert.equal(clampQuantity(99), 10);
  assert.equal(clampQuantity(Number.NaN), 1);
});

test('добавление одной книги объединяет строки и не превышает 10 штук', () => {
  let lines: CartLine[] = [];
  lines = addCartLine(lines, 'book-1', 2);
  lines = addCartLine(lines, 'book-1', 20);

  assert.deepEqual(lines, [{ productId: 'book-1', quantity: 10 }]);
});

test('количество меняется на месте, а книгу можно удалить', () => {
  const lines = addCartLine([], 'book-1', 2);
  const changed = setCartLineQuantity(lines, 'book-1', 7);

  assert.equal(changed[0]?.quantity, 7);
  assert.deepEqual(removeCartLine(changed, 'book-1'), []);
});

test('корзина показывает отсутствующую книгу, но не разрешает оформление', () => {
  const available = makeBook({ id: 'available' });
  const unavailable = makeBook({ id: 'unavailable', inStock: false });
  const items = buildCartItems(
    [
      { productId: 'available', quantity: 1 },
      { productId: 'unavailable', quantity: 2 },
      { productId: 'unknown', quantity: 1 },
    ],
    [available, unavailable],
  );

  assert.equal(items.length, 2);
  assert.equal(hasOutOfStockItems(items), true);
  assert.equal(canCheckout(items), false);
});

test('итоги считаются от актуальных цен каталога', () => {
  const discounted = makeBook({
    id: 'discounted',
    price: 100,
    oldPrice: 150,
  });
  const regular = makeBook({ id: 'regular', price: 50 });
  const items = buildCartItems(
    [
      { productId: 'discounted', quantity: 2 },
      { productId: 'regular', quantity: 1 },
    ],
    [discounted, regular],
  );

  assert.deepEqual(calculateCartTotals(items), {
    units: 3,
    subtotal: 350,
    discount: 100,
    total: 250,
  });
});

test('пустая форма возвращает ошибки обязательных полей', () => {
  const result = validateCheckout(createEmptyCheckoutForm());

  assert.equal(result.customer, null);
  assert.ok(result.errors.name);
  assert.ok(result.errors.email);
  assert.ok(result.errors.phone);
  assert.equal(result.errors.city, undefined);
  assert.equal(result.errors.address, undefined);
});

test('самовывоз нормализует телефон и не сохраняет адрес', () => {
  const { customer, errors } = validateCheckout({
    ...createEmptyCheckoutForm(),
    name: '  Анна Смирнова  ',
    email: 'anna@example.ru',
    phone: '8 (999) 123-45-67',
    delivery: 'pickup',
    city: 'Москва',
    address: 'Улица, которая не нужна',
    comment: '  Позвоните заранее  ',
  });

  assert.deepEqual(errors, {});
  assert.deepEqual(customer, {
    name: 'Анна Смирнова',
    email: 'anna@example.ru',
    phone: '+79991234567',
    delivery: 'pickup',
    comment: 'Позвоните заранее',
  });
});

test('доставка требует город и адрес', () => {
  const result = validateCheckout({
    ...createEmptyCheckoutForm(),
    name: 'Анна',
    email: 'anna@example.ru',
    phone: '+7 999 123 45 67',
    delivery: 'delivery',
  });

  assert.ok(result.errors.city);
  assert.ok(result.errors.address);
  assert.equal(result.customer, null);
});

test('корректная доставка сохраняет город и адрес', () => {
  const result = validateCheckout({
    ...createEmptyCheckoutForm(),
    name: 'Иван',
    email: 'ivan@example.ru',
    phone: '9991234567',
    delivery: 'delivery',
    city: ' Казань ',
    address: ' Улица Баумана, 1 ',
  });

  assert.deepEqual(result.errors, {});
  assert.equal(result.customer?.delivery, 'delivery');
  assert.equal(result.customer?.city, 'Казань');
  assert.equal(result.customer?.address, 'Улица Баумана, 1');
});

test('телефон и комментарий проверяются по правилам', () => {
  assert.equal(normalizePhone('abc'), null);

  const result = validateCheckout({
    ...createEmptyCheckoutForm(),
    name: 'А',
    email: 'wrong',
    phone: '+7 999 123 45 67',
    comment: 'а'.repeat(301),
  });

  assert.ok(result.errors.name);
  assert.ok(result.errors.email);
  assert.ok(result.errors.comment);
});

test('заказ фиксирует снимок позиций и покупателя', () => {
  const book = makeBook({ id: 'book-1', price: 800, oldPrice: 1000 });
  const items = buildCartItems(
    [{ productId: book.id, quantity: 2 }],
    [book],
  );
  const customer: Customer = {
    name: 'Анна',
    email: 'anna@example.ru',
    phone: '+79991234567',
    delivery: 'pickup',
  };
  const order = buildOrder({
    id: 'order-1',
    number: '1001',
    createdAt: '2026-12-13T10:00:00.000Z',
    customer,
    items,
  });

  book.price = 1;
  book.title = 'Изменённое название';
  customer.name = 'Другое имя';

  assert.equal(order.items[0]?.title, 'Тестовая книга');
  assert.equal(order.items[0]?.unitPrice, 800);
  assert.equal(order.customer.name, 'Анна');
  assert.deepEqual(order.totals, {
    units: 2,
    subtotal: 2000,
    discount: 400,
    total: 1600,
  });
});

test('номер следующего заказа увеличивается', () => {
  const book = makeBook();
  const items = buildCartItems(
    [{ productId: book.id, quantity: 1 }],
    [book],
  );
  const customer: Customer = {
    name: 'Анна',
    email: 'anna@example.ru',
    phone: '+79991234567',
    delivery: 'pickup',
  };
  const first = buildOrder({
    id: 'order-1',
    number: '1001',
    createdAt: '2026-12-13T10:00:00.000Z',
    customer,
    items,
  });

  assert.equal(getNextOrderNumber([]), '1001');
  assert.equal(getNextOrderNumber([first]), '1002');
});

test('склонение количества позиций работает для истории', () => {
  assert.equal(pluralizePositions(1), 'позиция');
  assert.equal(pluralizePositions(3), 'позиции');
  assert.equal(pluralizePositions(11), 'позиций');
  assert.equal(pluralizePositions(24), 'позиции');
});

test('фильтрация и сортировка объединяются без мутаций', () => {
  const books = [
    makeBook({ id: 'a', genre: 'Роман', price: 800 }),
    makeBook({ id: 'b', genre: 'Роман', price: 400 }),
    makeBook({ id: 'c', genre: 'Поэзия', price: 300 }),
  ];
  const result = filterAndSortBooks(
    books,
    makeQuery({ genres: ['Роман'], sort: 'price-desc' }),
  );

  assert.deepEqual(
    result.map((book) => book.id),
    ['a', 'b'],
  );
  assert.equal(books[0]?.id, 'a');
});

test('история заказов сортируется от новых к старым без мутаций', () => {
  const book = makeBook();
  const items = buildCartItems(
    [{ productId: book.id, quantity: 1 }],
    [book],
  );
  const customer: Customer = {
    name: 'Анна',
    email: 'anna@example.ru',
    phone: '+79991234567',
    delivery: 'pickup',
  };
  const older = buildOrder({
    id: 'older',
    number: '1001',
    createdAt: '2026-12-12T10:00:00.000Z',
    customer,
    items,
  });
  const newer = buildOrder({
    id: 'newer',
    number: '1002',
    createdAt: '2026-12-13T10:00:00.000Z',
    customer,
    items,
  });
  const orders = [older, newer];

  assert.deepEqual(
    sortOrdersNewestFirst(orders).map((order) => order.id),
    ['newer', 'older'],
  );
  assert.deepEqual(
    orders.map((order) => order.id),
    ['older', 'newer'],
  );
  assert.equal(formatDelivery('pickup'), 'Самовывоз');
  assert.equal(formatDelivery('delivery'), 'Доставка');
});
