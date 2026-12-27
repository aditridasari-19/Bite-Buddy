import React, { createContext, useContext, useEffect, useState } from 'react';

const CartContext = createContext();

// Persists the shopping cart in localStorage so page refresh does not clear it.
export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    const saved = localStorage.getItem('bitebuddy_cart');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('bitebuddy_cart', JSON.stringify(items));
  }, [items]);

  // Add a food item. A normal cart holds items from one restaurant at a time.
  function addItem(food, restaurant) {
    const rest = restaurant || food.restaurant;
    if (items.length > 0 && items[0].restaurantId !== rest.id) {
      const replace = window.confirm(
        `Your cart has items from ${items[0].restaurantName}. Replace them with items from ${rest.name}?`
      );
      if (!replace) return false;
      setItems([makeCartEntry(food, rest, 1)]);
      return true;
    }

    const existing = items.find((i) => i.foodItemId === food.id);
    if (existing) {
      setItems(
        items.map((i) =>
          i.foodItemId === food.id ? { ...i, quantity: i.quantity + 1 } : i
        )
      );
    } else {
      setItems([...items, makeCartEntry(food, rest, 1)]);
    }
    return true;
  }

  function makeCartEntry(food, rest, quantity) {
    return {
      foodItemId: food.id,
      name: food.name,
      price: Number(food.price),
      dailyDiscount: Number(food.dailyDiscount || 0),
      imageUrl: food.imageUrl,
      portionSize: food.portionSize,
      restaurantId: rest.id,
      restaurantName: rest.name,
      quantity,
    };
  }

  function updateQuantity(foodItemId, delta) {
    setItems((prev) =>
      prev
        .map((item) =>
          item.foodItemId === foodItemId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  function removeItem(foodItemId) {
    setItems((prev) => prev.filter((item) => item.foodItemId !== foodItemId));
  }

  function clearCart() {
    setItems([]);
  }

  function replaceWithReorder(orderItems, restaurant) {
    const newEntries = orderItems.map((oi) =>
      makeCartEntry(oi.foodItem, restaurant, oi.quantity)
    );
    setItems(newEntries);
  }

  // Calculations (backend always recalculates these as the source of truth)
  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const discount = items.reduce((sum, i) => sum + i.dailyDiscount * i.quantity, 0);
  const afterDiscount = subtotal - discount;
  const deliveryCharge = items.length === 0 ? 0 : afterDiscount >= 200 ? 0 : 20;
  const finalAmount = afterDiscount + deliveryCharge;

  return (
    <CartContext.Provider
      value={{
        items,
        totalItems,
        subtotal,
        discount,
        deliveryCharge,
        finalAmount,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        replaceWithReorder,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
