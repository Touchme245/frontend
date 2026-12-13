import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  addCartLine,
  buildCartItems,
  calculateCartTotals,
  canCheckout,
  hasOutOfStockItems,
  removeCartLine,
  setCartLineQuantity,
} from '../domain/cart';
import { buildOrder, getNextOrderNumber } from '../domain/orders';
import type {
  Book,
  CartItem,
  CartLine,
  CartTotals,
  Customer,
  Order,
} from '../domain/types';
import { readCart, writeCart } from '../storage/cart';
import { BOOKS } from '../storage/catalog';
import { createOrderId } from '../storage/ids';
import { readOrders, writeOrders } from '../storage/orders';

interface StoreContextValue {
  books: Book[];
  cart: CartLine[];
  cartItems: CartItem[];
  totals: CartTotals;
  hasUnavailableItems: boolean;
  orders: Order[];
  addToCart: (productId: string, quantity?: number) => boolean;
  changeQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  placeOrder: (customer: Customer) => Order | null;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartLine[]>(readCart);
  const [orders, setOrders] = useState<Order[]>(readOrders);

  useEffect(() => {
    writeCart(cart);
  }, [cart]);

  useEffect(() => {
    writeOrders(orders);
  }, [orders]);

  const cartItems = useMemo(() => buildCartItems(cart, BOOKS), [cart]);
  const totals = useMemo(() => calculateCartTotals(cartItems), [cartItems]);
  const hasUnavailableItems = useMemo(
    () => hasOutOfStockItems(cartItems),
    [cartItems],
  );

  const addToCart = useCallback((productId: string, quantity = 1) => {
    const book = BOOKS.find((item) => item.id === productId);

    if (!book || !book.inStock) {
      return false;
    }

    setCart((currentCart) => addCartLine(currentCart, productId, quantity));
    return true;
  }, []);

  const changeQuantity = useCallback((productId: string, quantity: number) => {
    setCart((currentCart) => {
      const line = currentCart.find((item) => item.productId === productId);
      const book = BOOKS.find((item) => item.id === productId);

      if (!line) {
        return currentCart;
      }

      if (book && !book.inStock && quantity > line.quantity) {
        return currentCart;
      }

      return setCartLineQuantity(currentCart, productId, quantity);
    });
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCart((currentCart) => removeCartLine(currentCart, productId));
  }, []);

  const placeOrder = useCallback(
    (customer: Customer): Order | null => {
      const items = buildCartItems(cart, BOOKS);

      if (!canCheckout(items)) {
        return null;
      }

      const order = buildOrder({
        id: createOrderId(),
        number: getNextOrderNumber(orders),
        createdAt: new Date().toISOString(),
        customer,
        items,
      });

      setOrders((currentOrders) => [...currentOrders, order]);
      setCart([]);

      return order;
    },
    [cart, orders],
  );

  const value = useMemo<StoreContextValue>(
    () => ({
      books: BOOKS,
      cart,
      cartItems,
      totals,
      hasUnavailableItems,
      orders,
      addToCart,
      changeQuantity,
      removeFromCart,
      placeOrder,
    }),
    [
      cart,
      cartItems,
      totals,
      hasUnavailableItems,
      orders,
      addToCart,
      changeQuantity,
      removeFromCart,
      placeOrder,
    ],
  );

  return (
    <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const value = useContext(StoreContext);

  if (value === null) {
    throw new Error('useStore должен использоваться внутри StoreProvider');
  }

  return value;
}
