import { useEffect, useRef, type ReactNode } from 'react';
import { useRouter } from '../router/Router';
import { Header } from './Header';

export function Layout({ children }: { children: ReactNode }) {
  const { location } = useRouter();
  const mainRef = useRef<HTMLElement>(null);
  const previousPath = useRef(location.pathname);

  useEffect(() => {
    if (previousPath.current !== location.pathname) {
      mainRef.current?.focus();
      previousPath.current = location.pathname;
    }
  }, [location.pathname]);

  return (
    <div className="site">
      <a className="skip-link" href="#main-content">
        Перейти к содержимому
      </a>
      <Header />
      <main
        className="site-main container"
        id="main-content"
        tabIndex={-1}
        ref={mainRef}
      >
        {children}
      </main>
      <footer className="site-footer">
        <div className="container site-footer__inner">
          <p>«Полка» — книги для домашней библиотеки.</p>
          <p>Цены указаны в рублях. Доставка и оплата не подключены.</p>
        </div>
      </footer>
    </div>
  );
}
