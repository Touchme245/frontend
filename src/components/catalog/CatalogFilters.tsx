import {
  SORT_OPTIONS,
  hasActiveFilters,
  type CatalogQuery,
  type CatalogSort,
} from '../../domain/catalog';
import { GENRES, type Genre } from '../../domain/types';

interface CatalogFiltersProps {
  query: CatalogQuery;
  onQueryChange: (patch: Partial<CatalogQuery>) => void;
  onReset: () => void;
}

function parsePriceInput(value: string): number | null {
  if (value === '') {
    return null;
  }

  const price = Number(value);

  if (!Number.isFinite(price) || price < 0) {
    return null;
  }

  return Math.trunc(price);
}

function isSortValue(value: string): value is CatalogSort {
  return SORT_OPTIONS.some((option) => option.value === value);
}

export function CatalogFilters({
  query,
  onQueryChange,
  onReset,
}: CatalogFiltersProps) {
  const toggleGenre = (genre: Genre) => {
    const genres = query.genres.includes(genre)
      ? query.genres.filter((item) => item !== genre)
      : [...query.genres, genre];

    onQueryChange({ genres });
  };

  return (
    <section className="catalog-controls" aria-labelledby="catalog-filters-title">
      <div className="catalog-controls__top">
        <div className="search-field">
          <label className="field-label" htmlFor="catalog-search">
            Поиск по названию или автору
          </label>
          <input
            id="catalog-search"
            className="text-input search-field__input"
            type="search"
            value={query.search}
            placeholder="Например, Булгаков или Дюна"
            autoComplete="off"
            onChange={(event) =>
              onQueryChange({ search: event.target.value })
            }
          />
        </div>

        <div className="sort-field">
          <label className="field-label" htmlFor="catalog-sort">
            Сортировка
          </label>
          <select
            id="catalog-sort"
            className="select-input"
            value={query.sort}
            onChange={(event) => {
              if (isSortValue(event.target.value)) {
                onQueryChange({ sort: event.target.value });
              }
            }}
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="catalog-controls__bottom">
        <fieldset className="filter-group filter-group--genres">
          <legend id="catalog-filters-title">Жанры</legend>
          <div className="genre-list">
            {GENRES.map((genre) => (
              <label className="genre-chip" key={genre}>
                <input
                  type="checkbox"
                  checked={query.genres.includes(genre)}
                  onChange={() => toggleGenre(genre)}
                />
                <span>{genre}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div
          className="filter-group"
          role="group"
          aria-labelledby="price-filter-label"
        >
          <span className="field-label" id="price-filter-label">
            Цена, ₽
          </span>
          <div className="price-filter">
            <label className="visually-hidden" htmlFor="catalog-price-min">
              Минимальная цена
            </label>
            <input
              id="catalog-price-min"
              className="text-input price-filter__input"
              type="number"
              min="0"
              step="50"
              placeholder="от"
              value={query.minPrice ?? ''}
              onChange={(event) =>
                onQueryChange({
                  minPrice: parsePriceInput(event.target.value),
                })
              }
            />
            <span aria-hidden="true">—</span>
            <label className="visually-hidden" htmlFor="catalog-price-max">
              Максимальная цена
            </label>
            <input
              id="catalog-price-max"
              className="text-input price-filter__input"
              type="number"
              min="0"
              step="50"
              placeholder="до"
              value={query.maxPrice ?? ''}
              onChange={(event) =>
                onQueryChange({
                  maxPrice: parsePriceInput(event.target.value),
                })
              }
            />
          </div>
        </div>

        <div className="filter-group filter-group--stock">
          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={query.onlyInStock}
              onChange={(event) =>
                onQueryChange({ onlyInStock: event.target.checked })
              }
            />
            <span>Только в наличии</span>
          </label>
        </div>

        {hasActiveFilters(query) && (
          <button
            className="button button--ghost catalog-controls__reset"
            type="button"
            onClick={onReset}
          >
            Сбросить фильтры
          </button>
        )}
      </div>
    </section>
  );
}
