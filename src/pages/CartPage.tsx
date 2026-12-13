import { useStore } from '../app/StoreContext';
import { CartLineRow } from '../components/cart/CartLineRow';
import { TotalsList } from '../components/orders/TotalsList';
import { Link } from '../router/Link';
import { EmptyState } from '../shared/EmptyState';
import { usePageTitle } from '../shared/usePageTitle';

export function CartPage() {
  usePageTitle('Корзина');

  const {
    cartItems,
    totals,
    hasUnavailableItems,
    changeQuantity,
    removeFromCart,
  } = useStore();

  if (cartItems.length === 0) {
    return (
      <div className="narrow-page">
        <EmptyState
          eyebrow="Корзина"
          title="Пока пусто"
          description="Вы ещё не выбрали ни одной книги. Загляните в каталог — там есть и классика, и новые истории."
          action={
            <Link className="button button--primary" to="/">
              Перейти в каталог
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="page-intro page-intro--compact">
        <p className="eyebrow">Ваш заказ</p>
        <h1>Корзина</h1>
        <p className="page-intro__lead">
          Пересчёт идёт по актуальным ценам каталога. Количество — от 1 до 10
          штук для каждой книги.
        </p>
      </div>

      {hasUnavailableItems && (
        <div className="notice notice--warning" role="alert">
          Одна из книг больше не в наличии. Увеличить её количество и оформить
          заказ нельзя, пока вы не удалите эту позицию.
        </div>
      )}

      <div className="cart-layout">
        <section className="cart-list" aria-label="Книги в корзине">
          {cartItems.map((item) => (
            <CartLineRow
              key={item.book.id}
              item={item}
              onQuantityChange={changeQuantity}
              onRemove={removeFromCart}
            />
          ))}
        </section>

        <aside className="cart-summary" aria-labelledby="cart-summary-title">
          <h2 id="cart-summary-title">Итого</h2>
          <TotalsList totals={totals} />

          {hasUnavailableItems ? (
            <button
              className="button button--primary button--wide"
              type="button"
              disabled
            >
              Оформить заказ
            </button>
          ) : (
            <Link
              className="button button--primary button--wide"
              to="/checkout"
            >
              Перейти к оформлению
            </Link>
          )}

          <Link className="text-link cart-summary__continue" to="/">
            Продолжить покупки
          </Link>
        </aside>
      </div>
    </div>
  );
}
