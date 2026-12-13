import { useState } from 'react';
import { useStore } from '../app/StoreContext';
import { getCartQuantity } from '../domain/cart';
import { getDiscountPercent } from '../domain/pricing';
import { Link } from '../router/Link';
import { BookCover } from '../shared/BookCover';
import { BookPrice } from '../shared/BookPrice';
import { EmptyState } from '../shared/EmptyState';
import { QuantityStepper } from '../shared/QuantityStepper';
import { Stars } from '../shared/Stars';
import { usePageTitle } from '../shared/usePageTitle';

export function ProductPage({ productId }: { productId: string }) {
  const { books, cart, addToCart } = useStore();
  const book = books.find((item) => item.id === productId);
  const [quantity, setQuantity] = useState(1);
  const [notice, setNotice] = useState('');
  usePageTitle(book?.title ?? 'Товар не найден');

  if (!book) {
    return (
      <div className="narrow-page">
        <EmptyState
          eyebrow="Каталог"
          title="Товар не найден"
          description="Возможно, книга была удалена из каталога или ссылка содержит опечатку."
          action={
            <Link className="button button--primary" to="/">
              Вернуться в каталог
            </Link>
          }
        />
      </div>
    );
  }

  const discount = getDiscountPercent(book);
  const quantityInCart = getCartQuantity(cart, book.id);

  const handleAdd = () => {
    const added = addToCart(book.id, quantity);

    if (added) {
      setNotice(
        `Добавлено в корзину: ${quantity} ${quantity === 1 ? 'штука' : 'шт.'}`,
      );
    }
  };

  return (
    <div className="product-page">
      <nav className="breadcrumbs" aria-label="Хлебные крошки">
        <Link to="/">Каталог</Link>
        <span aria-hidden="true">/</span>
        <span>{book.genre}</span>
      </nav>

      <div className="product-layout">
        <div className="product-visual">
          <BookCover book={book} large />
        </div>

        <div className="product-info">
          <div className="product-info__meta">
            <span className="badge badge--success">{book.genre}</span>
            {book.inStock ? (
              <span className="badge badge--success">В наличии</span>
            ) : (
              <span className="badge badge--muted">Нет в наличии</span>
            )}
          </div>

          <h1>{book.title}</h1>
          <p className="product-info__author">{book.author}</p>

          <div className="product-info__rating">
            <Stars rating={book.rating} />
            <span className="product-info__rating-text">
              {book.rating.toFixed(1)} из 5
            </span>
          </div>

          <p className="product-info__description">{book.description}</p>

          <dl className="product-facts">
            <div>
              <dt>Год издания</dt>
              <dd>{book.year}</dd>
            </div>
            <div>
              <dt>Страниц</dt>
              <dd>{book.pages}</dd>
            </div>
            <div>
              <dt>Жанр</dt>
              <dd>{book.genre}</dd>
            </div>
          </dl>

          <section className="product-buy" aria-label="Покупка">
            <div className="product-buy__price">
              <BookPrice book={book} />
              {discount !== null && (
                <p className="product-buy__discount">
                  Скидка {discount}% от прежней цены
                </p>
              )}
            </div>

            {book.inStock ? (
              <div className="product-buy__actions">
                <QuantityStepper
                  value={quantity}
                  label={book.title}
                  onChange={setQuantity}
                />
                <button
                  className="button button--primary"
                  type="button"
                  onClick={handleAdd}
                >
                  Добавить в корзину
                </button>
              </div>
            ) : (
              <div className="notice notice--warning">
                Этой книги сейчас нет на складе. Добавление в корзину
                недоступно, но вы можете выбрать другую книгу в каталоге.
              </div>
            )}

            {quantityInCart > 0 && (
              <p className="product-buy__in-cart">
                В корзине уже {quantityInCart}{' '}
                {quantityInCart === 1 ? 'штука' : 'шт.'}.{' '}
                <Link to="/cart">Перейти в корзину</Link>
              </p>
            )}

            <p className="product-buy__notice" aria-live="polite">
              {notice}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
