import React from 'react';

function CartItem({ item, onIncrease, onDecrease, onRemove }) {
  const unitFinal = item.price - item.dailyDiscount;
  const lineTotal = unitFinal * item.quantity;

  return (
    <div className="cart-item">
      <img src={item.imageUrl} alt={item.name} className="cart-item-img" />

      <div className="cart-item-info">
        <h3>{item.name}</h3>
        <p className="muted-small">
          ₹{unitFinal.toFixed(0)} each
          {item.dailyDiscount > 0 && ` (₹${item.dailyDiscount} off regular ₹${item.price})`}
        </p>
      </div>

      <div className="qty-controls">
        <button type="button" className="qty-btn" onClick={() => onDecrease(item.foodItemId)}>
          −
        </button>
        <span>{item.quantity}</span>
        <button type="button" className="qty-btn" onClick={() => onIncrease(item.foodItemId)}>
          +
        </button>
      </div>

      <div className="cart-item-total">
        <strong>₹{lineTotal.toFixed(0)}</strong>
        <button type="button" className="text-danger-btn" onClick={() => onRemove(item.foodItemId)}>
          Remove
        </button>
      </div>
    </div>
  );
}

export default CartItem;
