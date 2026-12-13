import { getRegularPrice } from './pricing';
import type {
  Book,
  CartItem,
  CartLine,
  CartTotals,
} from './types';

export const MIN_QUANTITY = 1;
export const MAX_QUANTITY = 10;

export function clampQuantity(value: number): number {
  if (!Number.isFinite(value)) {
    return MIN_QUANTITY;
  }

  return Math.min(MAX_QUANTITY, Math.max(MIN_QUANTITY, Math.trunc(value)));
}

export function addCartLine(
  lines: CartLine[],
  productId: string,
  quantity: number,
): CartLine[] {
  const safeQuantity = clampQuantity(quantity);
  const existing = lines.find((line) => line.productId === productId);

  if (!existing) {
    return [...lines, { productId, quantity: safeQuantity }];
  }

  return lines.map((line) =>
    line.productId === productId
      ? {
          productId: line.productId,
          quantity: clampQuantity(line.quantity + safeQuantity),
        }
      : line,
  );
}

export function setCartLineQuantity(
  lines: CartLine[],
  productId: string,
  quantity: number,
): CartLine[] {
  const safeQuantity = clampQuantity(quantity);

  return lines.map((line) =>
    line.productId === productId
      ? { productId: line.productId, quantity: safeQuantity }
      : line,
  );
}

export function removeCartLine(
  lines: CartLine[],
  productId: string,
): CartLine[] {
  return lines.filter((line) => line.productId !== productId);
}

export function getCartQuantity(lines: CartLine[], productId: string): number {
  const line = lines.find((item) => item.productId === productId);
  return line?.quantity ?? 0;
}

export function buildCartItems(cart: CartLine[], books: Book[]): CartItem[] {
  const booksById = new Map(books.map((book) => [book.id, book]));
  const items: CartItem[] = [];

  for (const line of cart) {
    const book = booksById.get(line.productId);

    if (!book) {
      continue;
    }

    const quantity = clampQuantity(line.quantity);
    const regularTotal = getRegularPrice(book) * quantity;
    const discountedTotal = book.price * quantity;

    items.push({ book, quantity, regularTotal, discountedTotal });
  }

  return items;
}

export function calculateCartTotals(items: CartItem[]): CartTotals {
  return items.reduce<CartTotals>(
    (totals, item) => ({
      units: totals.units + item.quantity,
      subtotal: totals.subtotal + item.regularTotal,
      discount: totals.discount + (item.regularTotal - item.discountedTotal),
      total: totals.total + item.discountedTotal,
    }),
    { units: 0, subtotal: 0, discount: 0, total: 0 },
  );
}

export function hasOutOfStockItems(items: CartItem[]): boolean {
  return items.some((item) => !item.book.inStock);
}

export function canCheckout(items: CartItem[]): boolean {
  return items.length > 0 && !hasOutOfStockItems(items);
}
