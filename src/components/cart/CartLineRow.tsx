import { formatRubles } from '../../domain/format';
import type { CartItem } from '../../domain/types';
import { Link } from '../../router/Link';
import { QuantityStepper } from '../../shared/QuantityStepper';

interface CartLineRowProps {
  item: CartItem;
  onQuantityChange: (productId: string, quantity: number) => void;
  onRemove: (productId: string) => void;
}

export function CartLineRow({
  item,
  onQuantityChange,
  onRemove,
}: CartLineRowProps) {
  const { book, quantity, discountedTotal } = item;
  const unavailable = !book.inStock;

  return (
    <article className={`cart-line${unavailable ? ' cart-line--unavailable' : ''}`}>
      <div className="cart-line__info">
        <h2 className="cart-line__title">
          <Link to={`/product/${book.id}`}>{book.title}</Link>
        </h2>
        <p className="cart-line__author">{book.author}</p>
        <p className="cart-line__unit">
          {formatRubles(book.price)} за штуку
        </p>
        {unavailable && (
          <span className="badge badge--muted">Нет в наличии</span>
        )}
      </div>

      <div className="cart-line__quantity">
        <span className="cart-line__label">Количество</span>
        <QuantityStepper
          value={quantity}
          label={book.title}
          disableIncrease={unavailable}
          onChange={(nextQuantity) =>
            onQuantityChange(book.id, nextQuantity)
          }
        />
      </div>

      <div className="cart-line__sum">
        <span className="cart-line__label">Сумма</span>
        <strong>{formatRubles(discountedTotal)}</strong>
      </div>

      <button
        className="text-button cart-line__remove"
        type="button"
        onClick={() => onRemove(book.id)}
      >
        Удалить
      </button>
    </article>
  );
}
