import { formatRubles } from '../domain/format';
import { getDiscountPercent, getRegularPrice } from '../domain/pricing';
import type { Book } from '../domain/types';

interface BookPriceProps {
  book: Book;
}

export function BookPrice({ book }: BookPriceProps) {
  const discount = getDiscountPercent(book);
  const regularPrice = getRegularPrice(book);

  return (
    <div className="price">
      <span className="price__current">{formatRubles(book.price)}</span>
      {discount !== null && (
        <>
          <s className="price__old">{formatRubles(regularPrice)}</s>
          <span className="price__discount">−{discount}%</span>
        </>
      )}
    </div>
  );
}
