import { useStore } from '../../app/StoreContext';
import { getCartQuantity } from '../../domain/cart';
import type { Book } from '../../domain/types';
import { Link } from '../../router/Link';
import { BookCover } from '../../shared/BookCover';
import { BookPrice } from '../../shared/BookPrice';
import { Stars } from '../../shared/Stars';

interface BookCardProps {
  book: Book;
}

export function BookCard({ book }: BookCardProps) {
  const { addToCart, cart } = useStore();
  const quantityInCart = getCartQuantity(cart, book.id);
  const maximumReached = quantityInCart >= 10;

  return (
    <article className="book-card">
      <Link
        className="book-card__cover-link"
        to={`/product/${book.id}`}
        aria-label={`Открыть страницу книги «${book.title}»`}
      >
        <BookCover book={book} />
      </Link>

      <div className="book-card__body">
        <div className="book-card__meta">
          <span>{book.genre}</span>
          <span>{book.year}</span>
        </div>

        <h3 className="book-card__title">
          <Link to={`/product/${book.id}`}>{book.title}</Link>
        </h3>
        <p className="book-card__author">{book.author}</p>
        <Stars rating={book.rating} />

        <div className="book-card__footer">
          <BookPrice book={book} />
          {book.inStock ? (
            <div className="book-card__stock">
              {quantityInCart > 0 && (
                <span className="book-card__in-cart" aria-live="polite">
                  В корзине: {quantityInCart}
                </span>
              )}
              <button
                className="button button--small button--primary"
                type="button"
                disabled={maximumReached}
                onClick={() => addToCart(book.id)}
              >
                {maximumReached ? 'Максимум в корзине' : 'В корзину'}
              </button>
            </div>
          ) : (
            <span className="badge badge--muted">Нет в наличии</span>
          )}
        </div>
      </div>
    </article>
  );
}
