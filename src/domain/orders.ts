import { calculateCartTotals } from './cart';
import type { CartItem, Customer, Order, OrderItem } from './types';

export interface BuildOrderInput {
  id: string;
  number: string;
  createdAt: string;
  customer: Customer;
  items: CartItem[];
}

export function buildOrder(input: BuildOrderInput): Order {
  const items: OrderItem[] = input.items.map((item) => ({
    productId: item.book.id,
    title: item.book.title,
    author: item.book.author,
    unitPrice: item.book.price,
    quantity: item.quantity,
  }));

  return {
    id: input.id,
    number: input.number,
    createdAt: input.createdAt,
    customer: { ...input.customer },
    items,
    totals: calculateCartTotals(input.items),
  };
}

export function getNextOrderNumber(orders: Order[]): string {
  const numbers = orders
    .map((order) => Number.parseInt(order.number, 10))
    .filter((number) => Number.isFinite(number));
  const maximum = numbers.length > 0 ? Math.max(...numbers) : 1000;

  return String(maximum + 1);
}

export function findOrder(orders: Order[], id: string): Order | undefined {
  return orders.find((order) => order.id === id);
}

export function sortOrdersNewestFirst(orders: Order[]): Order[] {
  return [...orders].sort(
    (first, second) =>
      Date.parse(second.createdAt) - Date.parse(first.createdAt),
  );
}
