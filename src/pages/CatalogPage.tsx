import { useMemo } from 'react';
import { useStore } from '../app/StoreContext';
import { BookCard } from '../components/catalog/BookCard';
import { CatalogFilters } from '../components/catalog/CatalogFilters';
import {
  catalogUrl,
  filterAndSortBooks,
  parseCatalogQuery,
  type CatalogQuery,
} from '../domain/catalog';
import { useRouter } from '../router/Router';
import { EmptyState } from '../shared/EmptyState';
import { usePageTitle } from '../shared/usePageTitle';
import { Link } from '../router/Link';

export function CatalogPage() {
  usePageTitle('Каталог книг');

  const { books } = useStore();
  const { location, navigate } = useRouter();
  const query = useMemo(
    () => parseCatalogQuery(new URLSearchParams(location.search)),
    [location.search],
  );
  const visibleBooks = useMemo(
    () => filterAndSortBooks(books, query),
    [books, query],
  );

  const updateQuery = (patch: Partial<CatalogQuery>) => {
    navigate(catalogUrl({ ...query, ...patch }));
  };

  return (
    <div className="catalog-page">
      <section className="page-intro">
        <p className="eyebrow">Книжный магазин «Полка»</p>
        <h1>Книги, которые остаются с вами</h1>
        <p className="page-intro__lead">
          Выбирайте из тридцати изданий — от классических романов до научной
          литературы и поэзии. Фильтры сохраняются в адресе страницы.
        </p>
      </section>

      <CatalogFilters
        query={query}
        onQueryChange={updateQuery}
        onReset={() => navigate('/')}
      />

      <section className="catalog-results" aria-labelledby="results-title">
        <div className="catalog-results__bar">
          <h2 className="catalog-results__title" id="results-title">
            {visibleBooks.length === 0
              ? 'Ничего не найдено'
              : `Найдено книг: ${visibleBooks.length}`}
          </h2>
          <p className="catalog-results__note">
            {query.onlyInStock ? 'Показаны книги в наличии' : 'Весь каталог'}
          </p>
        </div>

        {visibleBooks.length === 0 ? (
          <EmptyState
            eyebrow="Пустая полка"
            title="Подходящих книг нет"
            description="Попробуйте изменить запрос, убрать часть фильтров или увеличить диапазон цены."
            action={
              <button
                className="button button--primary"
                type="button"
                onClick={() => navigate('/')}
              >
                Сбросить фильтры
              </button>
            }
          />
        ) : (
          <div className="book-grid">
            {visibleBooks.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        )}
      </section>

      <p className="catalog-page__hint">
        Не знаете, что выбрать? Начните с{' '}
        <Link to="/?sort=rating">книг с высоким рейтингом</Link>.
      </p>
    </div>
  );
}
