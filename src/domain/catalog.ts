import { GENRES, type Book, type Genre } from './types';

export type CatalogSort =
  | 'title'
  | 'price-asc'
  | 'price-desc'
  | 'rating'
  | 'year';

export interface CatalogQuery {
  search: string;
  genres: Genre[];
  minPrice: number | null;
  maxPrice: number | null;
  onlyInStock: boolean;
  sort: CatalogSort;
}

export const DEFAULT_CATALOG_SORT: CatalogSort = 'rating';

export const SORT_OPTIONS: ReadonlyArray<{
  value: CatalogSort;
  label: string;
}> = [
  { value: 'rating', label: 'По рейтингу' },
  { value: 'title', label: 'По названию' },
  { value: 'price-asc', label: 'Сначала дешёвые' },
  { value: 'price-desc', label: 'Сначала дорогие' },
  { value: 'year', label: 'Сначала новые' },
];

const SORT_VALUES: ReadonlyArray<CatalogSort> = SORT_OPTIONS.map(
  (option) => option.value,
);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isGenre(value: unknown): value is Genre {
  return GENRES.some((genre) => genre === value);
}

export function isCatalogSort(value: unknown): value is CatalogSort {
  return SORT_VALUES.some((sort) => sort === value);
}

function parsePrice(value: string | null): number | null {
  if (value === null || value.trim() === '') {
    return null;
  }

  const price = Number(value);

  if (!Number.isFinite(price) || price < 0) {
    return null;
  }

  return Math.trunc(price);
}

function parseBook(value: unknown): Book | null {
  if (!isRecord(value)) {
    return null;
  }

  const {
    id,
    title,
    author,
    genre,
    price,
    oldPrice,
    rating,
    year,
    pages,
    inStock,
    description,
  } = value;

  if (
    typeof id !== 'string' ||
    id.trim() === '' ||
    typeof title !== 'string' ||
    title.trim() === '' ||
    typeof author !== 'string' ||
    author.trim() === '' ||
    !isGenre(genre) ||
    typeof price !== 'number' ||
    !Number.isFinite(price) ||
    price < 0 ||
    typeof rating !== 'number' ||
    !Number.isFinite(rating) ||
    rating < 0 ||
    rating > 5 ||
    typeof year !== 'number' ||
    !Number.isInteger(year) ||
    typeof pages !== 'number' ||
    !Number.isInteger(pages) ||
    pages <= 0 ||
    typeof inStock !== 'boolean' ||
    typeof description !== 'string' ||
    description.trim() === ''
  ) {
    return null;
  }

  let parsedOldPrice: number | undefined;

  if (oldPrice !== undefined) {
    if (
      typeof oldPrice !== 'number' ||
      !Number.isFinite(oldPrice) ||
      oldPrice <= price
    ) {
      return null;
    }

    parsedOldPrice = oldPrice;
  }

  const book: Book = {
    id,
    title,
    author,
    genre,
    price,
    rating,
    year,
    pages,
    inStock,
    description,
  };

  if (parsedOldPrice !== undefined) {
    book.oldPrice = parsedOldPrice;
  }

  return book;
}

export function parseBooks(value: unknown): Book[] {
  if (!Array.isArray(value)) {
    return [];
  }

  const books: Book[] = [];
  const ids = new Set<string>();

  for (const item of value) {
    const book = parseBook(item);

    if (book !== null && !ids.has(book.id)) {
      ids.add(book.id);
      books.push(book);
    }
  }

  return books;
}

export function parseCatalogQuery(params: URLSearchParams): CatalogQuery {
  const genres: Genre[] = [];

  for (const value of params.getAll('genre')) {
    if (isGenre(value) && !genres.includes(value)) {
      genres.push(value);
    }
  }

  const sortValue = params.get('sort');
  const sort = isCatalogSort(sortValue) ? sortValue : DEFAULT_CATALOG_SORT;

  return {
    search: params.get('q') ?? '',
    genres,
    minPrice: parsePrice(params.get('min')),
    maxPrice: parsePrice(params.get('max')),
    onlyInStock: params.get('stock') === '1',
    sort,
  };
}

export function catalogQueryToSearchParams(
  query: CatalogQuery,
): URLSearchParams {
  const params = new URLSearchParams();

  if (query.search !== '') {
    params.set('q', query.search);
  }

  for (const genre of query.genres) {
    params.append('genre', genre);
  }

  if (query.minPrice !== null) {
    params.set('min', String(query.minPrice));
  }

  if (query.maxPrice !== null) {
    params.set('max', String(query.maxPrice));
  }

  if (query.onlyInStock) {
    params.set('stock', '1');
  }

  if (query.sort !== DEFAULT_CATALOG_SORT) {
    params.set('sort', query.sort);
  }

  return params;
}

export function catalogUrl(query: CatalogQuery): string {
  const search = catalogQueryToSearchParams(query).toString();
  return search === '' ? '/' : `/?${search}`;
}

export function hasActiveFilters(query: CatalogQuery): boolean {
  return (
    query.search.trim() !== '' ||
    query.genres.length > 0 ||
    query.minPrice !== null ||
    query.maxPrice !== null ||
    query.onlyInStock
  );
}

export function filterBooks(books: Book[], query: CatalogQuery): Book[] {
  const needle = query.search.trim().toLocaleLowerCase('ru-RU');

  return books.filter((book) => {
    const matchesSearch =
      needle === '' ||
      book.title.toLocaleLowerCase('ru-RU').includes(needle) ||
      book.author.toLocaleLowerCase('ru-RU').includes(needle);
    const matchesGenre =
      query.genres.length === 0 || query.genres.includes(book.genre);
    const matchesMin =
      query.minPrice === null || book.price >= query.minPrice;
    const matchesMax =
      query.maxPrice === null || book.price <= query.maxPrice;
    const matchesStock = !query.onlyInStock || book.inStock;

    return (
      matchesSearch && matchesGenre && matchesMin && matchesMax && matchesStock
    );
  });
}

function compareTitles(first: Book, second: Book): number {
  return first.title.localeCompare(second.title, 'ru');
}

export function sortBooks(books: Book[], sort: CatalogSort): Book[] {
  const sorted = [...books];

  sorted.sort((first, second) => {
    let result = 0;

    if (sort === 'price-asc') {
      result = first.price - second.price;
    }

    if (sort === 'price-desc') {
      result = second.price - first.price;
    }

    if (sort === 'rating') {
      result = second.rating - first.rating;
    }

    if (sort === 'year') {
      result = second.year - first.year;
    }

    return result === 0 ? compareTitles(first, second) : result;
  });

  return sorted;
}

export function filterAndSortBooks(
  books: Book[],
  query: CatalogQuery,
): Book[] {
  return sortBooks(filterBooks(books, query), query.sort);
}
