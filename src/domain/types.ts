export const GENRES = [
  'Роман',
  'Фантастика',
  'Детектив',
  'Нон-фикшн',
  'Поэзия',
] as const;

export type Genre = (typeof GENRES)[number];

export interface Book {
  id: string;
  title: string;
  author: string;
  genre: Genre;
  price: number;
  oldPrice?: number;
  rating: number;
  year: number;
  pages: number;
  inStock: boolean;
  description: string;
}

export interface CartLine {
  productId: string;
  quantity: number;
}

export type PersistedCart = CartLine[];

export interface CartItem {
  book: Book;
  quantity: number;
  regularTotal: number;
  discountedTotal: number;
}

export interface CartTotals {
  units: number;
  subtotal: number;
  discount: number;
  total: number;
}

export type DeliveryMethod = 'pickup' | 'delivery';

export interface Customer {
  name: string;
  email: string;
  phone: string;
  delivery: DeliveryMethod;
  city?: string;
  address?: string;
  comment?: string;
}

export interface OrderItem {
  productId: string;
  title: string;
  author: string;
  unitPrice: number;
  quantity: number;
}

export interface Order {
  id: string;
  number: string;
  createdAt: string;
  customer: Customer;
  items: OrderItem[];
  totals: CartTotals;
}
