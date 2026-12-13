import { useMemo } from 'react';
import { useStore } from '../app/StoreContext';
import {
  formatDate,
  formatDelivery,
  formatRubles,
  pluralizePositions,
} from '../domain/format';
import { sortOrdersNewestFirst } from '../domain/orders';
import { Link } from '../router/Link';
import { EmptyState } from '../shared/EmptyState';
import { usePageTitle } from '../shared/usePageTitle';

export function OrdersPage() {
  usePageTitle('История заказов');

  const { orders } = useStore();
  const sortedOrders = useMemo(() => sortOrdersNewestFirst(orders), [orders]);

  if (sortedOrders.length === 0) {
    return (
      <div className="narrow-page">
        <EmptyState
          eyebrow="История"
          title="Заказов пока нет"
          description="Здесь появятся оформленные заказы. Они сохраняются только в этом браузере."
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
    <div className="orders-page">
      <div className="page-intro page-intro--compact">
        <p className="eyebrow">История</p>
        <h1>Мои заказы</h1>
        <p className="page-intro__lead">
          Всего заказов: {sortedOrders.length}. Каждый заказ хранит цены и
          контакты на момент оформления.
        </p>
      </div>

      <ol className="orders-list">
        {sortedOrders.map((order) => (
          <li key={order.id}>
            <Link className="order-card" to={`/order/${order.id}`}>
              <span className="order-card__head">
                <span>Заказ № {order.number}</span>
                <time dateTime={order.createdAt}>
                  {formatDate(order.createdAt)}
                </time>
              </span>
              <span className="order-card__body">
                <span className="order-card__summary">
                  <strong>{formatRubles(order.totals.total)}</strong>
                  <span>
                    {order.items.length}{' '}
                    {pluralizePositions(order.items.length)} ·{' '}
                    {order.totals.units} шт.
                  </span>
                  <span>{formatDelivery(order.customer.delivery)}</span>
                </span>
                <span className="order-card__open" aria-hidden="true">
                  →
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ol>

      <Link className="text-link orders-page__back" to="/">
        ← Вернуться в каталог
      </Link>
    </div>
  );
}
