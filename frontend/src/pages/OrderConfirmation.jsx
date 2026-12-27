import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchOrderDetails } from '../services/orderService';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';
import { LoadingFoodIllustration } from '../components/FoodDoodles';

function OrderConfirmation() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  function loadOrder() {
    setError('');
    fetchOrderDetails(id)
      .then(setData)
      .catch(() => setError('Could not load your order confirmation. Please try again.'));
  }

  useEffect(() => {
    loadOrder();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (error) return <ErrorMessage message={error} onRetry={loadOrder} />;
  if (!data) return <Loading message="Almost ready to serve!" />;

  const { order, items } = data;

  return (
    <div className="bb-notfound" style={{ maxWidth: 620 }}>
      <LoadingFoodIllustration size={185} />
      <h1>
        Your <span className="highlight-lime">food</span> is on the way!
      </h1>
      <p className="bb-notfound-sub">
        Sit down and relax, you&apos;ll be munching soon! Order <strong>#{order.id}</strong> from{' '}
        <strong>{order.restaurant.name}</strong> is placed.
      </p>

      <div className="card" style={{ width: '100%', textAlign: 'left' }}>
        <div className="summary-row">
          <span>Status</span>
          <span className="pill">{order.status}</span>
        </div>
        <div className="summary-row" style={{ marginTop: 8 }}>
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
          Track your order
        </Link>
        <Link to="/orders" className="btn btn-secondary">
          My Orders
        </Link>
      </div>
    </div>
  );
}

export default OrderConfirmation;
