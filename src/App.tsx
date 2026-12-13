import { Layout } from './app/Layout';
import { StoreProvider } from './app/StoreContext';
import { CartPage } from './pages/CartPage';
import { CatalogPage } from './pages/CatalogPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { OrderPage } from './pages/OrderPage';
import { OrdersPage } from './pages/OrdersPage';
import { ProductPage } from './pages/ProductPage';
import { RouterProvider, useRouter } from './router/Router';

function decodePathSegment(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function AppRoutes() {
  const { location } = useRouter();
  const { pathname } = location;

  if (pathname === '/') {
    return <CatalogPage />;
  }

  if (pathname === '/cart') {
    return <CartPage />;
  }

  if (pathname === '/checkout') {
    return <CheckoutPage />;
  }

  if (pathname === '/orders') {
    return <OrdersPage />;
  }

  const productMatch = /^\/product\/([^/]+)\/?$/.exec(pathname);

  if (productMatch !== null) {
    const encodedId = productMatch[1];

    if (encodedId !== undefined) {
      const productId = decodePathSegment(encodedId);
      return <ProductPage key={productId} productId={productId} />;
    }
  }

  const orderMatch = /^\/order\/([^/]+)\/?$/.exec(pathname);

  if (orderMatch !== null) {
    const encodedId = orderMatch[1];

    if (encodedId !== undefined) {
      return <OrderPage orderId={decodePathSegment(encodedId)} />;
    }
  }

  return <NotFoundPage />;
}

export default function App() {
  return (
    <RouterProvider>
      <StoreProvider>
        <Layout>
          <AppRoutes />
        </Layout>
      </StoreProvider>
    </RouterProvider>
  );
}
