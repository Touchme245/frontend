import { useState } from 'react';
import { useStore } from '../app/StoreContext';
import { CheckoutForm } from '../components/checkout/CheckoutForm';
import { TotalsList } from '../components/orders/TotalsList';
import { formatRubles } from '../domain/format';
import type { Customer } from '../domain/types';
import { Link } from '../router/Link';
import { useRouter } from '../router/Router';
import { EmptyState } from '../shared/EmptyState';
import { usePageTitle } from '../shared/usePageTitle';

export function CheckoutPage() {
  usePageTitle('Оформление заказа');

  const { cartItems, totals, hasUnavailableItems, placeOrder } = useStore();
  const { navigate } = useRouter();
  const [submitError, setSubmitError] = useState<string | null>(null);

  if (cartItems.length === 0) {
    return (
      <div className="narrow-page">
        <EmptyState
          eyebrow="Оформление"
          title="Корзина пуста"
          description="Добавьте книги в корзину, чтобы перейти к оформлению заказа."
          action={
            <Link className="button button--primary" to="/">
              Перейти в каталог
            </Link>
          }
        />
      </div>
    );
  }

  const handleSubmit = (customer: Customer) => {
    setSubmitError(null);
    const order = placeOrder(customer);

    if (order === null) {
      setSubmitError(
        'Не удалось оформить заказ. Проверьте наличие книг в корзине.',
      );
      return;
    }

    navigate(`/order/${order.id}`, { replace: true });
  };

  return (
    <div className="checkout-page">
      <Link className="back-link" to="/cart">
        ← Вернуться в корзину
      </Link>

      <div className="page-intro page-intro--compact">
        <p className="eyebrow">Последний шаг</p>
        <h1>Оформление заказа</h1>
        <p className="page-intro__lead">
          Заполните контактные данные. Оплата и доставка не выполняются —
          заказ сохранится в истории этого браузера.
        </p>
      </div>

      {hasUnavailableItems && (
        <div className="notice notice--warning" role="alert">
          В корзине есть книга не в наличии. Оформление будет недоступно,
          пока вы не удалите её на странице корзины.
        </div>
      )}

      <div className="checkout-layout">
        <CheckoutForm
          blocked={hasUnavailableItems}
          submitError={submitError}
          onSubmit={handleSubmit}
        />

        <aside className="checkout-summary" aria-labelledby="checkout-summary-title">
          <h2 id="checkout-summary-title">Ваш заказ</h2>
          <ul className="mini-order-list">
            {cartItems.map((item) => (
              <li key={item.book.id}>
                <span>
                  {item.book.title} <span aria-hidden="true">×</span>{' '}
                  <span className="visually-hidden">количество:</span>
                  {item.quantity}
                </span>
                <span>{formatRubles(item.discountedTotal)}</span>
              </li>
            ))}
          </ul>
          <TotalsList totals={totals} />
          <p className="checkout-summary__note">
            Состав и цены зафиксируются в момент подтверждения заказа.
          </p>
        </aside>
      </div>
    </div>
  );
}
