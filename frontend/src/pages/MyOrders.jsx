import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { cancelOrder, fetchMyOrders, fetchOrderDetails } from '../services/orderService';
import { cancelScheduledOrder, fetchMyScheduledOrders } from '../services/scheduledOrderService';
import { fetchMyMealPlans } from '../services/mealPlanService';
import { fetchActiveGroups } from '../services/groupService';
import Timer from '../components/Timer';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';

// Unified Orders & Activity Hub: Regular Orders, MealPass, TimeLock, and Group Orders in one place.
function MyOrders() {
  const { user } = useAuth();
  const { replaceWithReorder } = useCart();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const tab = searchParams.get('tab') || 'regular';
  const [orders, setOrders] = useState([]);
  const [scheduled, setScheduled] = useState([]);
  const [plans, setPlans] = useState([]);
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  async function loadAll() {
    setLoading(true);
    setError('');
    try {
      const [ordData, schData, planData, grpData] = await Promise.all([
        fetchMyOrders(user.id),
        fetchMyScheduledOrders(user.id),
        fetchMyMealPlans(user.id),
        fetchActiveGroups(),
      ]);
      setOrders(ordData);
      setScheduled(schData);
      setPlans(planData);
      setGroups(grpData);
    } catch {
      setError('Could not load your orders right now. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  function setTab(next) {
    setSearchParams({ tab: next });
  }

  async function handleCancelOrder(orderId) {
    if (!window.confirm('Cancel this order?')) return;
    try {
      await cancelOrder(orderId, user.id);
      loadAll();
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
        <h2>Log in to view all your orders</h2>
        <p>Track regular orders, MealPass plans, TimeLock deliveries, and group orders in one place.</p>
        <Link to="/login" className="btn btn-primary">Log In</Link>
      </div>
    );
  }

  return (
    <div className="page-stack">
      <div className="section-header">
        <div>
          <h1>My Orders & Activity</h1>
          <p>Everything you&apos;ve ordered, scheduled, or joined — in one place.</p>
        </div>
        <Link to="/restaurants" className="btn btn-primary btn-sm">
          + Order Food
        </Link>
      </div>

      {/* Unified Hub Tabs */}
      <div className="mode-tabs" style={{ maxWidth: 680 }}>
        <button type="button" className={`mode-tab ${tab === 'regular' ? 'active' : ''}`} onClick={() => setTab('regular')}>
          Orders ({orders.length})
        </button>
        <button type="button" className={`mode-tab ${tab === 'mealpass' ? 'active' : ''}`} onClick={() => setTab('mealpass')}>
          MealPass ({plans.length})
        </button>
        <button type="button" className={`mode-tab ${tab === 'scheduled' ? 'active' : ''}`} onClick={() => setTab('scheduled')}>
          TimeLock ({scheduled.length})
        </button>
        <button type="button" className={`mode-tab ${tab === 'groups' ? 'active' : ''}`} onClick={() => setTab('groups')}>
          Groups ({groups.length})
        </button>
      </div>

      <ErrorMessage message={error} onRetry={error ? loadAll : undefined} />
      {loading && <Loading message="Loading your bites..." />}

      {/* Tab 1: Regular Orders */}
      {!loading && tab === 'regular' && (
        orders.length === 0 ? (
          <div className="placeholder-box">
            <h3>No regular orders yet</h3>
            <p>Browse restaurants and place your first order.</p>
            <Link to="/restaurants" className="btn btn-primary">Explore Menus</Link>
          </div>
        ) : (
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
                  <span className={`order-status ${order.status.toLowerCase()}`}>{order.status}</span>
                </div>

                <div className="order-card-footer">
                  <strong>Total: ₹{Number(order.finalAmount).toFixed(0)}</strong>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <Link to={`/orders/${order.id}`} className="btn btn-secondary btn-sm">Details</Link>
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => handleReorder(order)}>Reorder</button>
                    {(order.status === 'PLACED' || order.status === 'CONFIRMED') && (
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleCancelOrder(order.id)}>Cancel</button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {/* Tab 2: MealPass Plans */}
      {!loading && tab === 'mealpass' && (
        <div className="page-stack">
          {plans.length === 0 ? (
            <div className="placeholder-box">
              <h3>No booked MealPass plans yet</h3>
              <p>Tap any dish on a restaurant menu and choose MealPass to build your schedule.</p>
              <Link to="/mealpass" className="btn btn-primary">Open MealPass</Link>
            </div>
          ) : (
            plans.map(({ plan, items }) => (
              <div key={plan.id} className="card">
                <div className="card-title-row">
                  <div>
                    <h3>MealPass #{plan.id} • {items.length} meals</h3>
                    <p className="muted-small">{plan.restaurant.name}</p>
                  </div>
                  <span className={`order-status ${plan.status.toLowerCase()}`}>{plan.status}</span>
                </div>
                <div className="order-card-footer">
                  <strong>Final Total: ₹{Number(plan.finalTotal).toFixed(0)}</strong>
                  <Link to="/mealpass" className="btn btn-primary btn-sm">Manage Schedule</Link>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab 3: TimeLock Scheduled */}
      {!loading && tab === 'scheduled' && (
        scheduled.length === 0 ? (
          <div className="placeholder-box">
            <h3>No scheduled TimeLock orders</h3>
            <p>Tap any food item and pick TimeLock to schedule delivery up to 5 hours ahead.</p>
            <Link to="/restaurants" className="btn btn-primary">Browse Menus</Link>
          </div>
        ) : (
          <div className="page-stack">
            {scheduled.map((item) => (
              <div key={item.id} className="card">
                <div className="card-title-row">
                  <div>
                    <h3>Scheduled #{item.id} • {item.restaurant.name}</h3>
                    <p className="muted-small">{item.foodSummary} • ₹{Number(item.totalAmount).toFixed(0)}</p>
                  </div>
                  <span className={`order-status ${item.status.toLowerCase()}`}>{item.status}</span>
                </div>
                <div className="order-card-footer">
                  <div className="muted-small">
                    <strong>Delivery:</strong> {new Date(item.scheduledDeliveryTime).toLocaleString()}
                  </div>
                  {item.status === 'SCHEDULED' && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={async () => {
                        await cancelScheduledOrder(item.id, user.id);
                        loadAll();
                      }}
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {/* Tab 4: Active Group Orders */}
      {!loading && tab === 'groups' && (
        <div className="page-stack">
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Link to="/groups" className="btn btn-secondary btn-sm">Manage / Create Group</Link>
          </div>
          {groups.length === 0 ? (
            <div className="placeholder-box">
              <h3>No active group orders right now</h3>
              <p>Pick any dish on a restaurant menu and select Group Order to start one.</p>
              <Link to="/restaurants" className="btn btn-primary">Browse Menus</Link>
            </div>
          ) : (
            <div className="card-grid">
              {groups.map((row) => (
                <div key={row.group.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div className="card-title-row">
                    <h3>{row.group.restaurant.name}</h3>
                    <Timer expiryTime={row.group.expiryTime} onExpire={loadAll} />
                  </div>
                  <p className="muted-small">
                    Host: {row.group.creator.name} • {row.memberCount} joined • ₹{Number(row.combinedSubtotal).toFixed(0)} cart
                  </p>
                  <Link to={`/groups/${row.group.id}`} className="btn btn-primary btn-sm" style={{ marginTop: 'auto' }}>
                    Open Group Room
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default MyOrders;
