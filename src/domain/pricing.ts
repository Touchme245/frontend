import type { Book } from './types';

export function getRegularPrice(book: Book): number {
  if (book.oldPrice !== undefined && book.oldPrice > book.price) {
    return book.oldPrice;
  }

  return book.price;
}

export function getDiscountPercent(book: Book): number | null {
  const regularPrice = getRegularPrice(book);

  if (regularPrice <= book.price) {
    return null;
  }

  return Math.round(((regularPrice - book.price) / regularPrice) * 100);
}
