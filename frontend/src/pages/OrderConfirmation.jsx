import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchOrderDetails } from '../services/orderService';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';

function OrderConfirmation() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchOrderDetails(id)
      .then(setData)
      .catch(() => setError('Could not load order confirmation.'));
  }, [id]);

  if (error) return <ErrorMessage message={error} />;
  if (!data) return <Loading message="Loading your order confirmation..." />;

  const { order, items } = data;

  return (
    <div className="placeholder-box" style={{ marginTop: 24, maxWidth: 640, marginLeft: 'auto', marginRight: 'auto' }}>
      <div style={{ fontSize: '2.6rem', marginBottom: 8 }}>✅</div>
      <h1>Order Confirmed!</h1>
      <p>
        Your order <strong>#{order.id}</strong> from <strong>{order.restaurant.name}</strong> has been placed.
      </p>

      <div className="card" style={{ textAlign: 'left', margin: '18px 0' }}>
        <div className="summary-row">
          <span>Status</span>
          <span className="pill">{order.status}</span>
        </div>
        <div className="summary-row">
          <span>Delivery Address</span>
          <span>{order.deliveryAddress}</span>
        </div>
        <hr className="divider" />
        {items.map((item) => (
          <div key={item.id} className="summary-row">
            <span>{item.quantity}× {item.foodItem.name}</span>
            <span>₹{Number(item.lineTotal).toFixed(0)}</span>
          </div>
        ))}
        <hr className="divider" />
        <div className="summary-row total-row">
          <span>Total Amount</span>
          <span>₹{Number(order.finalAmount).toFixed(0)}</span>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
        <Link to={`/orders/${order.id}`} className="btn btn-primary">
          View Order Details
        </Link>
        <Link to="/orders" className="btn btn-secondary">
          Go to My Orders
        </Link>
      </div>
    </div>
  );
}

export default OrderConfirmation;
