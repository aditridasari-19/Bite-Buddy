import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { cancelOrder, fetchMyOrders, fetchOrderDetails } from '../services/orderService';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';

function MyOrders() {
  const { user } = useAuth();
  const { replaceWithReorder } = useCart();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    loadOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  async function loadOrders() {
    setLoading(true);
    setError('');
    try {
      const data = await fetchMyOrders(user.id);
      setOrders(data);
    } catch {
      setError('Could not load your orders.');
    } finally {
      setLoading(false);
    }
  }

  async function handleCancel(orderId) {
    if (!window.confirm('Cancel this order?')) return;
    try {
      await cancelOrder(orderId, user.id);
      loadOrders();
    } catch (err) {
      setError(err.response?.data?.error || 'Could not cancel this order.');
    }
  }

  async function handleReorder(order) {
    try {
      const details = await fetchOrderDetails(order.id);
      replaceWithReorder(details.items, order.restaurant);
      navigate('/cart');
    } catch {
      setError('Could not reorder these items.');
    }
  }

  if (!user) {
    return (
      <div className="placeholder-box" style={{ marginTop: 24 }}>
        <h2>Log in to view your orders</h2>
        <p>Track current orders, cancel eligible orders, or reorder previous meals.</p>
        <Link to="/login" className="btn btn-primary">
          Log In
        </Link>
      </div>
    );
  }

  return (
    <div className="page-stack">
      <div className="section-header">
        <div>
          <h1>My Orders</h1>
          <p>View your current and previous BiteBuddy orders.</p>
        </div>
        <Link to="/restaurants" className="btn btn-primary btn-sm">
          Order Food
        </Link>
      </div>

      <ErrorMessage message={error} />
      {loading && <Loading message="Loading your orders..." />}

      {!loading && orders.length === 0 && (
        <div className="placeholder-box">
          <h3>No orders yet</h3>
          <p>Your placed orders will appear here.</p>
          <Link to="/restaurants" className="btn btn-primary">
            Explore Restaurants
          </Link>
        </div>
      )}

      {!loading && orders.length > 0 && (
        <div className="page-stack">
          {orders.map((order) => (
            <div key={order.id} className="card">
              <div className="card-title-row">
                <div>
                  <h3>
                    Order #{order.id} • {order.restaurant.name}
                    {order.groupOrder && <span className="pill" style={{ marginLeft: 8 }}>Group</span>}
                  </h3>
                  <p className="muted-small">
                    {new Date(order.createdAt).toLocaleString()} • {order.deliveryAddress}
                  </p>
                </div>
                <span className={`order-status ${order.status.toLowerCase()}`}>
                  {order.status}
                </span>
              </div>

              <div className="order-card-footer">
                <strong>Total: ₹{Number(order.finalAmount).toFixed(0)}</strong>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <Link to={`/orders/${order.id}`} className="btn btn-secondary btn-sm">
                    View Details
                  </Link>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => handleReorder(order)}
                  >
                    Reorder
                  </button>
                  {(order.status === 'PLACED' || order.status === 'CONFIRMED') && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => handleCancel(order.id)}
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MyOrders;
