import type { Book, Genre } from '../domain/types';

const TONE_BY_GENRE: Record<Genre, string> = {
  Роман: 'novel',
  Фантастика: 'scifi',
  Детектив: 'detective',
  'Нон-фикшн': 'nonfiction',
  Поэзия: 'poetry',
};

interface BookCoverProps {
  book: Book;
  large?: boolean;
}

export function BookCover({ book, large = false }: BookCoverProps) {
  const tone = TONE_BY_GENRE[book.genre];

  return (
    <div
      className={`book-cover book-cover--${tone}${large ? ' book-cover--large' : ''}`}
      aria-hidden="true"
    >
      <span className="book-cover__genre">{book.genre}</span>
      <span className="book-cover__title">{book.title}</span>
      <span className="book-cover__author">{book.author}</span>
      <span className="book-cover__brand">Полка</span>
    </div>
  );
}
