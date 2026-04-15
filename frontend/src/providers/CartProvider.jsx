/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState } from "react";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [restaurant, setRestaurant] = useState(null);

  const addItem = (menuItem, restaurantInfo) => {
    setItems((current) => {
      const resetCart = current.length > 0 && restaurant?.id !== restaurantInfo.id;
      const baseItems = resetCart ? [] : current;
      const existingItem = baseItems.find((item) => item.id === menuItem.id);

      if (!existingItem) {
        return [...baseItems, { ...menuItem, quantity: 1 }];
      }

      return baseItems.map((item) =>
        item.id === menuItem.id ? { ...item, quantity: item.quantity + 1 } : item,
      );
    });

    setRestaurant(restaurantInfo);
  };

  const updateQuantity = (itemId, quantity) => {
    setItems((current) =>
      current
        .map((item) => (item.id === itemId ? { ...item, quantity } : item))
        .filter((item) => item.quantity > 0),
    );
  };

  const clearCart = () => {
    setItems([]);
    setRestaurant(null);
  };

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const value = {
    items,
    restaurant,
    totalItems,
    totalPrice,
    addItem,
    updateQuantity,
    clearCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used within CartProvider.");
  }

  return context;
}
