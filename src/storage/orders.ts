import type {
  CartTotals,
  Customer,
  DeliveryMethod,
  Order,
  OrderItem,
} from '../domain/types';
import { isRecord, readJsonStorage, writeJsonStorage } from './json';
import { STORAGE_KEYS } from './keys';

function isDeliveryMethod(value: unknown): value is DeliveryMethod {
  return value === 'pickup' || value === 'delivery';
}

function parseCustomer(value: unknown): Customer | null {
  if (!isRecord(value)) {
    return null;
  }

  const { name, email, phone, delivery, city, address, comment } = value;

  if (
    typeof name !== 'string' ||
    name.trim() === '' ||
    typeof email !== 'string' ||
    typeof phone !== 'string' ||
    !isDeliveryMethod(delivery)
  ) {
    return null;
  }

  if (city !== undefined && typeof city !== 'string') {
    return null;
  }

  if (address !== undefined && typeof address !== 'string') {
    return null;
  }

  if (comment !== undefined && typeof comment !== 'string') {
    return null;
  }

  if (
    delivery === 'delivery' &&
    (typeof city !== 'string' ||
      city.trim() === '' ||
      typeof address !== 'string' ||
      address.trim() === '')
  ) {
    return null;
  }

  const customer: Customer = { name, email, phone, delivery };

  if (city !== undefined) {
    customer.city = city;
  }

  if (address !== undefined) {
    customer.address = address;
  }

  if (comment !== undefined) {
    customer.comment = comment;
  }

  return customer;
}

function parseOrderItem(value: unknown): OrderItem | null {
  if (!isRecord(value)) {
    return null;
  }

  const { productId, title, author, unitPrice, quantity } = value;

  if (
    typeof productId !== 'string' ||
    typeof title !== 'string' ||
    typeof author !== 'string' ||
    typeof unitPrice !== 'number' ||
    !Number.isFinite(unitPrice) ||
    unitPrice < 0 ||
    typeof quantity !== 'number' ||
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    quantity > 10
  ) {
    return null;
  }

  return { productId, title, author, unitPrice, quantity };
}

function parseTotals(value: unknown): CartTotals | null {
  if (!isRecord(value)) {
    return null;
  }

  const { units, subtotal, discount, total } = value;

  if (
    typeof units !== 'number' ||
    !Number.isInteger(units) ||
    units < 0 ||
    typeof subtotal !== 'number' ||
    !Number.isFinite(subtotal) ||
    subtotal < 0 ||
    typeof discount !== 'number' ||
    !Number.isFinite(discount) ||
    discount < 0 ||
    typeof total !== 'number' ||
    !Number.isFinite(total) ||
    total < 0
  ) {
    return null;
  }

  return { units, subtotal, discount, total };
}

function parseOrder(value: unknown): Order | null {
  if (!isRecord(value)) {
    return null;
  }

  const { id, number, createdAt, customer, items, totals } = value;

  if (
    typeof id !== 'string' ||
    id === '' ||
    typeof number !== 'string' ||
    number === '' ||
    typeof createdAt !== 'string' ||
    Number.isNaN(Date.parse(createdAt)) ||
    !Array.isArray(items)
  ) {
    return null;
  }

  const parsedCustomer = parseCustomer(customer);
  const parsedTotals = parseTotals(totals);
  const parsedItems: OrderItem[] = [];

  for (const item of items) {
    const parsedItem = parseOrderItem(item);

    if (parsedItem === null) {
      return null;
    }

    parsedItems.push(parsedItem);
  }

  if (
    parsedCustomer === null ||
    parsedTotals === null ||
    parsedItems.length === 0
  ) {
    return null;
  }

  return {
    id,
    number,
    createdAt,
    customer: parsedCustomer,
    items: parsedItems,
    totals: parsedTotals,
  };
}

export function readOrders(): Order[] {
  const storedValue = readJsonStorage(STORAGE_KEYS.orders);

  if (!Array.isArray(storedValue)) {
    return [];
  }

  const orders: Order[] = [];
  const ids = new Set<string>();

  for (const value of storedValue) {
    const order = parseOrder(value);

    if (order !== null && !ids.has(order.id)) {
      ids.add(order.id);
      orders.push(order);
    }
  }

  return orders;
}

export function writeOrders(orders: Order[]): void {
  writeJsonStorage(STORAGE_KEYS.orders, orders);
}
