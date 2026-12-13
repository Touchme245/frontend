import { clampQuantity } from '../domain/cart';
import type { CartLine, PersistedCart } from '../domain/types';
import { isRecord, readJsonStorage, writeJsonStorage } from './json';
import { STORAGE_KEYS } from './keys';

function parseCartLine(value: unknown): CartLine | null {
  if (!isRecord(value)) {
    return null;
  }

  const { productId, quantity } = value;

  if (
    typeof productId !== 'string' ||
    productId.trim() === '' ||
    typeof quantity !== 'number' ||
    !Number.isInteger(quantity)
  ) {
    return null;
  }

  return {
    productId,
    quantity: clampQuantity(quantity),
  };
}

export function readCart(): CartLine[] {
  const storedValue = readJsonStorage(STORAGE_KEYS.cart);

  if (!Array.isArray(storedValue)) {
    return [];
  }

  const quantities = new Map<string, number>();

  for (const value of storedValue) {
    const line = parseCartLine(value);

    if (line === null) {
      continue;
    }

    const quantity = (quantities.get(line.productId) ?? 0) + line.quantity;
    quantities.set(line.productId, clampQuantity(quantity));
  }

  return Array.from(quantities, ([productId, quantity]) => ({
    productId,
    quantity,
  }));
}

export function writeCart(cart: CartLine[]): void {
  const persistedCart: PersistedCart = cart.map(({ productId, quantity }) => ({
    productId,
    quantity,
  }));

  writeJsonStorage(STORAGE_KEYS.cart, persistedCart);
}
