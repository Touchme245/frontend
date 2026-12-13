import rawBooks from '../data/books.json';
import { parseBooks } from '../domain/catalog';
import type { Book } from '../domain/types';

export const BOOKS: Book[] = parseBooks(rawBooks);
