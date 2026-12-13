import { useStore } from '../app/StoreContext';
import { TotalsList } from '../components/orders/TotalsList';
import {
  formatDate,
  formatDelivery,
  formatRubles,
  pluralizePositions,
} from '../domain/format';
import { findOrder } from '../domain/orders';
import { Link } from '../router/Link';
import { EmptyState } from '../shared/EmptyState';
import { usePageTitle } from '../shared/usePageTitle';

export function OrderPage({ orderId }: { orderId: string }) {
  const { orders } = useStore();
  const order = findOrder(orders, orderId);
  usePageTitle(order ? `Заказ № ${order.number}` : 'Заказ не найден');

  if (!order) {
    return (
      <div className="narrow-page">
        <EmptyState
          eyebrow="История заказов"
          title="Заказ не найден"
          description="В истории этого браузера нет заказа с таким номером. Возможно, ссылка устарела."
          action={
            <Link className="button button--primary" to="/orders">
              Перейти к истории заказов
            </Link>
          }
        />
      </div>
    );
  }

  const { customer } = order;

  return (
    <div className="order-page">
      <Link className="back-link" to="/orders">
        ← К истории заказов
      </Link>

      <div className="page-intro page-intro--compact">
        <p className="eyebrow">Заказ оформлен</p>
        <h1>Заказ № {order.number}</h1>
        <p className="order-date">
          <time dateTime={order.createdAt}>{formatDate(order.createdAt)}</time>
        </p>
      </div>

      <div className="order-layout">
        <div className="order-content">
          <section className="order-section" aria-labelledby="order-items-title">
            <div className="order-section__head">
              <h2 id="order-items-title">Состав заказа</h2>
              <span>
                {order.items.length}{' '}
                {pluralizePositions(order.items.length)}
              </span>
            </div>

            <ul className="order-items">
              {order.items.map((item) => (
                <li key={item.productId}>
                  <div className="order-item__main">
                    <span className="order-item__title">{item.title}</span>
                    <span className="order-item__author">{item.author}</span>
                  </div>
                  <span className="order-item__quantity">
                    {item.quantity} × {formatRubles(item.unitPrice)}
                  </span>
                  <strong className="order-item__sum">
                    {formatRubles(item.unitPrice * item.quantity)}
                  </strong>
                </li>
              ))}
            </ul>
          </section>

          <section
            className="order-section"
            aria-labelledby="order-customer-title"
          >
            <div className="order-section__head">
              <h2 id="order-customer-title">Покупатель и получение</h2>
            </div>

            <dl className="order-details">
              <div>
                <dt>Имя</dt>
                <dd>{customer.name}</dd>
              </div>
              <div>
                <dt>Телефон</dt>
                <dd>{customer.phone}</dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd>{customer.email}</dd>
              </div>
              <div>
                <dt>Способ получения</dt>
                <dd>{formatDelivery(customer.delivery)}</dd>
              </div>
              {customer.delivery === 'delivery' && (
                <>
                  <div>
                    <dt>Город</dt>
                    <dd>{customer.city}</dd>
                  </div>
                  <div>
                    <dt>Адрес</dt>
                    <dd>{customer.address}</dd>
                  </div>
                </>
              )}
            </dl>

            {customer.comment && (
              <div className="order-comment">
                <h3>Комментарий</h3>
                <p>{customer.comment}</p>
              </div>
            )}
          </section>
        </div>

        <aside className="order-summary" aria-labelledby="order-summary-title">
          <h2 id="order-summary-title">Итог заказа</h2>
          <TotalsList totals={order.totals} />
          <p className="order-summary__note">
            Цены и состав сохранены в момент оформления и не зависят от
            изменений в каталоге.
          </p>
          <Link className="button button--ghost button--wide" to="/orders">
            Все заказы
          </Link>
        </aside>
      </div>
    </div>
  );
}
