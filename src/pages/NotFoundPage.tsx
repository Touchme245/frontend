import { useRouter } from '../router/Router';
import { Link } from '../router/Link';
import { EmptyState } from '../shared/EmptyState';
import { usePageTitle } from '../shared/usePageTitle';

export function NotFoundPage() {
  usePageTitle('Страница не найдена');

  const { location } = useRouter();

  return (
    <div className="narrow-page">
      <EmptyState
        eyebrow="Ошибка 404"
        title="Такой страницы нет"
        description={
          <>
            Адрес <code>{location.pathname}</code> не существует. Возможно,
            ссылка устарела или в ней есть опечатка.
          </>
        }
        action={
          <Link className="button button--primary" to="/">
            Вернуться в каталог
          </Link>
        }
      />
    </div>
  );
}
