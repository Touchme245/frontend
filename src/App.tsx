import { Layout } from './app/Layout';
import { StoreProvider } from './app/StoreContext';
import { CatalogPage } from './pages/CatalogPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { RouterProvider, useRouter } from './router/Router';

function AppRoutes() {
  const { location } = useRouter();

  if (location.pathname === '/') {
    return <CatalogPage />;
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
