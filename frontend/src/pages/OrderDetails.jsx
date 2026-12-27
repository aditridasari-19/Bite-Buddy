import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchOrderDetails, updateOrderStatus } from '../services/orderService';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';

const NEXT_STATUS = {
  PLACED: 'CONFIRMED',
  CONFIRMED: 'PREPARING',
  PREPARING: 'READY',
  READY: 'DELIVERED',
};

function OrderDetails() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDetails();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function loadDetails() {
    setLoading(true);
    try {
      const result = await fetchOrderDetails(id);
      setData(result);
    } catch {
      setError('Could not load order details.');
    } finally {
      setLoading(false);
    }
  }

  async function handleAdvanceStatus(next) {
    try {
      await updateOrderStatus(id, next);
      loadDetails();
    } catch {
      setError('Could not update order status.');
    }
  }

  if (loading) return <Loading message="Loading order details..." />;
  if (error) return <ErrorMessage message={error} />;
  if (!data) return null;

  const { order, items } = data;
  const nextStatus = NEXT_STATUS[order.status];

  return (
    <div className="page-stack">
      <Link to="/orders" className="muted-link">
        ← Back to My Orders
      </Link>

      <div className="section-header">
        <div>
          <h1>Order #{order.id}</h1>
          <p>{order.restaurant.name} • {new Date(order.createdAt).toLocaleString()}</p>
        </div>
        <span className={`order-status ${order.status.toLowerCase()}`}>
          {order.status}
        </span>
      </div>

      <div className="two-col">
        <div className="card">
          <h3>Items Ordered</h3>
          <div style={{ marginTop: 12 }}>
            {items.map((item) => (
              <div key={item.id} className="summary-row">
                <span>
                  {item.quantity}× {item.foodItem.name}
                  <span className="muted-small"> ({item.addedByUser.name})</span>
                </span>
                <span>₹{Number(item.lineTotal).toFixed(0)}</span>
              </div>
            ))}
          </div>
          <hr className="divider" />
          <p className="muted-text">
            <strong>Delivery Address:</strong> {order.deliveryAddress}
          </p>
        </div>

        <div className="card summary-card">
          <h3>Bill Summary</h3>
          <div className="summary-row">
            <span>Subtotal</span>
            <span>₹{Number(order.subtotal).toFixed(0)}</span>
          </div>
          <div className="summary-row discount-text">
            <span>Discount</span>
            <span>−₹{Number(order.discountAmount).toFixed(0)}</span>
          </div>
          <div className="summary-row">
            <span>Delivery Charge</span>
            <span>₹{Number(order.deliveryCharge).toFixed(0)}</span>
          </div>
          <hr className="divider" />
          <div className="summary-row total-row">
            <span>Final Amount</span>
            <span>₹{Number(order.finalAmount).toFixed(0)}</span>
          </div>

          {order.groupOrder && (
            <Link
              to={`/orders/${order.id}/bills`}
              className="btn btn-primary"
              style={{ width: '100%', marginTop: 12 }}
            >
              View Individual Bills
            </Link>
          )}

          {nextStatus && (
            <button
              type="button"
              className="btn btn-secondary"
              style={{ width: '100%', marginTop: 10 }}
              onClick={() => handleAdvanceStatus(nextStatus)}
            >
              Demo: Mark as {nextStatus}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default OrderDetails;
