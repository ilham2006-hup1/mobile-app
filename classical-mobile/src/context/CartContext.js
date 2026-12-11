import { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const CartContext = createContext();
export const useCart = () => useContext(CartContext);

const CART_KEY = 'elegance_cart';

const getItemId = (p) => String(p.id ?? p._id);

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const saved = await AsyncStorage.getItem(CART_KEY);
        if (saved) setItems(JSON.parse(saved));
      } catch (err) {
        console.warn('Erreur lecture panier :', err);
      } finally {
        setHydrated(true);
      }
    })();
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(CART_KEY, JSON.stringify(items)).catch(() => {});
  }, [items, hydrated]);

  const add = (product) => {
    const pid = getItemId(product);
    setItems((prev) => {
      const found = prev.find((i) => getItemId(i) === pid);
      if (found) {
        return prev.map((i) =>
          getItemId(i) === pid ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { ...product, id: product.id ?? product._id, quantity: 1 }];
    });
  };

  const increaseQuantity = (id) => {
    const pid = String(id);
    setItems((prev) =>
      prev.map((i) =>
        getItemId(i) === pid ? { ...i, quantity: i.quantity + 1 } : i
      )
    );
  };

  const decreaseQuantity = (id) => {
    const pid = String(id);
    setItems((prev) =>
      prev
        .map((i) =>
          getItemId(i) === pid ? { ...i, quantity: i.quantity - 1 } : i
        )
        .filter((i) => i.quantity > 0)
    );
  };

  const remove = (id) => {
    const pid = String(id);
    setItems((prev) => prev.filter((i) => getItemId(i) !== pid));
  };

  const clearCart = () => setItems([]);

  const total = items.reduce((s, i) => s + Number(i.price || 0) * i.quantity, 0);
  const count = items.reduce((s, i) => s + i.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        add,
        remove,
        increaseQuantity,
        decreaseQuantity,
        clearCart,
        total,
        count,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
