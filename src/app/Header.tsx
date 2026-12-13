import { useStore } from './StoreContext';
import { Link } from '../router/Link';
import { useRouter } from '../router/Router';

export function Header() {
  const { totals } = useStore();
  const { location } = useRouter();
  const pathname = location.pathname;
  const catalogIsActive =
    pathname === '/' || pathname.startsWith('/product/');
  const cartIsActive = pathname === '/cart' || pathname === '/checkout';
  const ordersAreActive =
    pathname === '/orders' || pathname.startsWith('/order/');

  return (
    <header className="site-header">
      <div className="site-header__inner container">
        <Link className="brand" to="/" aria-label="Полка — перейти в каталог">
          <span className="brand__mark" aria-hidden="true">
            П
          </span>
          <span className="brand__name">Полка</span>
        </Link>

        <nav className="site-nav" aria-label="Основная навигация">
          <Link
            className="site-nav__link"
            to="/"
            aria-current={catalogIsActive ? 'page' : undefined}
          >
            Каталог
          </Link>
          <Link
            className="site-nav__link site-nav__cart"
            to="/cart"
            aria-current={cartIsActive ? 'page' : undefined}
          >
            Корзина
            <span className="site-nav__count" aria-hidden="true">
              {totals.units}
            </span>
            <span className="visually-hidden">
              {totals.units === 0
                ? 'Товаров нет'
                : `Товаров: ${totals.units}`}
            </span>
          </Link>
          <Link
            className="site-nav__link"
            to="/orders"
            aria-current={ordersAreActive ? 'page' : undefined}
          >
            Мои заказы
          </Link>
        </nav>
      </div>
    </header>
  );
}
