import { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext(null);

const STORAGE_KEY = 'bookshop_cart';

/** Stable cart line id: book + saler (same book from different salers = different lines) */
export function cartLineKey(it) {
  const bid = String(it.book_id ?? '');
  const sid = it.saler_id != null && it.saler_id !== '' ? String(it.saler_id) : '';
  return `${bid}::${sid}`;
}

function salerIdFromBook(book) {
  if (!book?.saler_id) return null;
  const s = book.saler_id;
  return s._id != null ? String(s._id) : String(s);
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      if (!Array.isArray(raw)) return [];
      return raw.map((x) => ({
        ...x,
        book_id: String(x.book_id ?? ''),
        saler_id: x.saler_id != null && x.saler_id !== '' ? String(x.saler_id) : null,
      }));
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const add = (book, quantity = 1) => {
    if (!book?._id) return;
    const bookId = String(book._id);
    const salerId = salerIdFromBook(book);
    const maxStock = book.stock_quantity || 999;
    setItems((prev) => {
      const i = prev.findIndex((x) => String(x.book_id) === bookId && (x.saler_id || null) === (salerId || null));
      const addQty = Math.min(quantity, maxStock);
      if (i >= 0) {
        const next = [...prev];
        next[i] = {
          ...next[i],
          book: { ...book, _id: bookId },
          quantity: Math.min((next[i].quantity || 1) + addQty, maxStock),
          price: Number(book.price),
        };
        return next;
      }
      return [
        ...prev,
        {
          book_id: bookId,
          saler_id: salerId,
          book: { ...book, _id: bookId },
          quantity: addQty,
          price: Number(book.price),
        },
      ];
    });
  };

  const remove = (keyOrBookId, maybeSalerId) => {
    if (maybeSalerId !== undefined) {
      const key = `${String(keyOrBookId)}::${maybeSalerId || ''}`;
      setItems((prev) => prev.filter((x) => cartLineKey(x) !== key));
      return;
    }
    setItems((prev) => prev.filter((x) => cartLineKey(x) !== keyOrBookId));
  };

  const setQty = (keyOrBookId, quantity, maybeSalerId) => {
    let key;
    if (maybeSalerId !== undefined) {
      key = `${String(keyOrBookId)}::${maybeSalerId || ''}`;
    } else {
      key = keyOrBookId;
    }
    if (quantity < 1) {
      remove(key);
      return;
    }
    setItems((prev) =>
      prev.map((x) => (cartLineKey(x) === key ? { ...x, quantity } : x))
    );
  };

  const clear = () => setItems([]);

  const totalItems = items.reduce((s, i) => s + (i.quantity || 0), 0);
  const totalAmount = items.reduce((s, i) => s + (i.price || 0) * (i.quantity || 0), 0);

  return (
    <CartContext.Provider
      value={{ items, add, remove, setQty, clear, totalItems, totalAmount, cartLineKey }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
