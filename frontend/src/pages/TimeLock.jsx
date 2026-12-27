import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { fetchRestaurantMenu, fetchRestaurants } from '../services/restaurantService';
import {
  cancelScheduledOrder,
  createScheduledOrder,
  fetchMyScheduledOrders,
} from '../services/scheduledOrderService';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';

function defaultDeliveryInput() {
  const d = new Date(Date.now() + 90 * 60 * 1000); // default +90 mins
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function TimeLock() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [restaurants, setRestaurants] = useState([]);
  const [restaurantId, setRestaurantId] = useState(searchParams.get('restaurantId') || '');
  const [menu, setMenu] = useState([]);
  const [foodItemId, setFoodItemId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [deliveryTime, setDeliveryTime] = useState(defaultDeliveryInput);
  const [deliveryAddress, setDeliveryAddress] = useState(user?.deliveryAddress || '');
  const [orders, setOrders] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    loadInitial();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  useEffect(() => {
    if (!restaurantId) return;
    fetchRestaurantMenu(restaurantId)
      .then((data) => {
        const available = data.filter((f) => f.available);
        setMenu(available);
        setFoodItemId(available.length > 0 ? String(available[0].id) : '');
      })
      .catch(() => {});
  }, [restaurantId]);

  async function loadInitial() {
    setLoading(true);
    setError('');
    try {
      const restList = await fetchRestaurants({ openOnly: true });
      setRestaurants(restList);
      if (!restaurantId && restList.length > 0) {
        setRestaurantId(String(restList[0].id));
      }
      if (user) {
        const list = await fetchMyScheduledOrders(user.id);
        setOrders(list);
      }
    } catch {
      setError('Could not load TimeLock data. Please make sure the backend is running on port 8080.');
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    setError('');
    setNotice('');
    try {
      await createScheduledOrder({
        userId: user.id,
        restaurantId: Number(restaurantId),
        deliveryAddress: deliveryAddress.trim() || user.deliveryAddress,
        scheduledDeliveryTime: `${deliveryTime}:00`,
        items: [{ foodItemId: Number(foodItemId), quantity: Number(quantity) }],
      });
      setNotice('Scheduled order saved! The backend will release it 25 minutes before your delivery time.');
      loadInitial();
    } catch (err) {
      setError(err.response?.data?.error || 'Could not schedule order. Check the 30 min – 5 hr window.');
    }
  }

  return (
    <div className="page-stack">
      <div className="section-header">
        <div>
          <h1>⏰ BiteBuddy TimeLock</h1>
          <p>Order now and schedule delivery between 30 minutes and 5 hours from now.</p>
        </div>
      </div>

      <ErrorMessage message={error} />
      {notice && <div className="alert-success">{notice}</div>}

      <div className="two-col">
        <form className="card form-stack" onSubmit={handleSubmit}>
          <h3>Schedule for Later</h3>

          <label className="form-field">
            <span>Restaurant</span>
            <select value={restaurantId} onChange={(e) => setRestaurantId(e.target.value)} required>
              {restaurants.map((rest) => (
                <option key={rest.id} value={rest.id}>
                  {rest.name}
                </option>
              ))}
            </select>
          </label>

          <label className="form-field">
            <span>Food Item</span>
            <select value={foodItemId} onChange={(e) => setFoodItemId(e.target.value)} required>
              {menu.map((food) => (
                <option key={food.id} value={food.id}>
                  {food.name} — ₹{Number(food.price).toFixed(0)}
                </option>
              ))}
            </select>
          </label>

          <label className="form-field">
            <span>Quantity</span>
            <input
              type="number"
              min="1"
              max="10"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
            />
          </label>

          <label className="form-field">
            <span>Target Delivery Time (30 min – 5 hrs from now)</span>
            <input
              type="datetime-local"
              required
              value={deliveryTime}
              onChange={(e) => setDeliveryTime(e.target.value)}
            />
          </label>

          <label className="form-field">
            <span>Delivery Address</span>
            <input
              type="text"
              required
              placeholder="Hostel/PG room number"
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
            />
          </label>

          <button type="submit" className="btn btn-primary">
            {user ? 'Confirm Scheduled Order' : 'Log In to Schedule'}
          </button>
        </form>

        <div className="card summary-card">
          <h3>How TimeLock Works</h3>
          <p className="muted-text">1. Choose a delivery time at least <strong>30 minutes</strong> and at most <strong>5 hours</strong> from now.</p>
          <p className="muted-text">2. BiteBuddy saves your order with status <strong>SCHEDULED</strong> in MySQL.</p>
          <p className="muted-text">3. A Spring Boot <code>@Scheduled</code> task automatically releases it to the restaurant <strong>25 minutes</strong> before delivery (buffer window).</p>
          <p className="muted-text">4. You get an in-app notification once preparation begins.</p>
        </div>
      </div>

      <section>
        <h2 style={{ marginBottom: 14 }}>My Scheduled Orders ({orders.length})</h2>
        {loading && <Loading message="Loading scheduled orders..." />}
        {!loading && !user && (
          <div className="placeholder-box">
            <h3>Log in to view your scheduled orders</h3>
            <p>Sign in with a student account to schedule future deliveries.</p>
          </div>
        )}
        {!loading && user && orders.length === 0 && (
          <div className="placeholder-box">
            <h3>No scheduled orders yet</h3>
            <p>Schedule your next post-class meal above!</p>
          </div>
        )}
        {!loading && orders.map((order) => (
          <div key={order.id} className="card" style={{ marginBottom: 12 }}>
            <div className="card-title-row">
              <div>
                <h3>Scheduled #{order.id} • {order.restaurant.name}</h3>
                <p className="muted-small">{order.foodSummary} • ₹{Number(order.totalAmount).toFixed(0)}</p>
              </div>
              <span className={`order-status ${order.status.toLowerCase()}`}>{order.status}</span>
            </div>
            <div className="order-card-footer">
              <div className="muted-small">
                <div><strong>Target Delivery:</strong> {new Date(order.scheduledDeliveryTime).toLocaleString()}</div>
                <div><strong>Prep Release:</strong> {new Date(order.preparationReleaseTime).toLocaleString()}</div>
              </div>
              {order.status === 'SCHEDULED' && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={async () => {
                    await cancelScheduledOrder(order.id, user.id);
                    loadInitial();
                  }}
                >
                  Cancel
                </button>
              )}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}

export default TimeLock;
