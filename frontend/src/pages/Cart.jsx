import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import CartItem from '../components/CartItem';

function Cart() {
  const {
    items,
    subtotal,
    discount,
    deliveryCharge,
    finalAmount,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  if (items.length === 0) {
    return (
      <div className="placeholder-box" style={{ marginTop: 24 }}>
        <h2>Your cart is empty</h2>
        <p>Browse campus restaurants and add your favorite budget meals.</p>
        <Link to="/restaurants" className="btn btn-primary">
          Browse Restaurants
        </Link>
      </div>
    );
  }

  return (
    <div className="page-stack">
      <div className="section-header">
        <div>
          <h1>Your Cart</h1>
          <p>Ordering from <strong>{items[0].restaurantName}</strong></p>
        </div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={clearCart}>
          Clear Cart
        </button>
      </div>

      <div className="two-col">
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {items.map((item) => (
            <CartItem
              key={item.foodItemId}
              item={item}
              onIncrease={(id) => updateQuantity(id, 1)}
              onDecrease={(id) => updateQuantity(id, -1)}
              onRemove={removeItem}
            />
          ))}
        </div>

        <div className="card summary-card">
          <h3>Price Summary</h3>
          <div className="summary-row">
            <span>Subtotal</span>
            <span>₹{subtotal.toFixed(0)}</span>
          </div>
          {discount > 0 && (
            <div className="summary-row discount-text">
              <span>Today's Discount</span>
              <span>−₹{discount.toFixed(0)}</span>
            </div>
          )}
          <div className="summary-row">
            <span>Delivery Charge</span>
            <span>{deliveryCharge === 0 ? 'FREE' : `₹${deliveryCharge}`}</span>
          </div>
          {deliveryCharge > 0 && (
            <p className="muted-small">Add ₹{(200 - (subtotal - discount)).toFixed(0)} more for free delivery!</p>
          )}
          <hr className="divider" />
          <div className="summary-row total-row">
            <span>Final Amount</span>
            <span>₹{finalAmount.toFixed(0)}</span>
          </div>

          <Link to="/checkout" className="btn btn-primary" style={{ width: '100%', marginTop: 12 }}>
            Proceed to Checkout
          </Link>
          <Link
            to={`/groups?restaurantId=${items[0].restaurantId}`}
            className="btn btn-secondary"
            style={{ width: '100%', marginTop: 8 }}
          >
            👥 Start a Group Order Instead
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Cart;
