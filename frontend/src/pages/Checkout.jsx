import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { placeOrder } from '../services/orderService';
import ErrorMessage from '../components/ErrorMessage';

function Checkout() {
  const { user } = useAuth();
  const { items, subtotal, discount, deliveryCharge, finalAmount, clearCart } = useCart();
  const navigate = useNavigate();

  const [deliveryAddress, setDeliveryAddress] = useState(user?.deliveryAddress || '');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!user) {
    return (
      <div className="placeholder-box" style={{ marginTop: 24 }}>
        <h2>Please log in to place your order</h2>
        <p>Log in with a demo student account or create a new one.</p>
        <Link to="/login" className="btn btn-primary">
          Go to Login
        </Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="placeholder-box" style={{ marginTop: 24 }}>
        <h2>Nothing to checkout</h2>
        <p>Add some delicious food to your cart first.</p>
        <Link to="/restaurants" className="btn btn-primary">
          Browse Restaurants
        </Link>
      </div>
    );
  }

  async function handlePlaceOrder(event) {
    event.preventDefault();
    setError('');
    if (!deliveryAddress.trim()) {
      setError('Please enter your hostel/PG delivery address.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        userId: user.id,
        restaurantId: items[0].restaurantId,
        deliveryAddress: deliveryAddress.trim(),
        items: items.map((i) => ({ foodItemId: i.foodItemId, quantity: i.quantity })),
      };
      const result = await placeOrder(payload);
      clearCart();
      navigate(`/order-confirmation/${result.order.id}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Could not place order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page-stack">
      <div className="section-header">
        <div>
          <h1>Simulated Checkout</h1>
          <p>No real payment gateway — orders are saved directly in MySQL for demo.</p>
        </div>
      </div>

      <ErrorMessage message={error} />

      <div className="two-col">
        <form className="card form-stack" onSubmit={handlePlaceOrder}>
          <h3>Delivery Details</h3>
          <label className="form-field">
            <span>Hostel / PG Delivery Address</span>
            <textarea
              rows="3"
              required
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
            />
          </label>

          <div className="alert-success">
            Payment Mode: Demo / Cash on Delivery (Simulated — no real money charged)
          </div>

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Placing Order...' : `Place Order • ₹${finalAmount.toFixed(0)}`}
          </button>
        </form>

        <div className="card summary-card">
          <h3>Order Items ({items[0].restaurantName})</h3>
          {items.map((item) => (
            <div key={item.foodItemId} className="summary-row">
              <span>{item.quantity}× {item.name}</span>
              <span>₹{((item.price - item.dailyDiscount) * item.quantity).toFixed(0)}</span>
            </div>
          ))}
          <hr className="divider" />
          <div className="summary-row">
            <span>Subtotal</span>
            <span>₹{subtotal.toFixed(0)}</span>
          </div>
          {discount > 0 && (
            <div className="summary-row discount-text">
              <span>Discount</span>
              <span>−₹{discount.toFixed(0)}</span>
            </div>
          )}
          <div className="summary-row">
            <span>Delivery Charge</span>
            <span>{deliveryCharge === 0 ? 'FREE' : `₹${deliveryCharge}`}</span>
          </div>
          <hr className="divider" />
          <div className="summary-row total-row">
            <span>Total Due</span>
            <span>₹{finalAmount.toFixed(0)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Checkout;
