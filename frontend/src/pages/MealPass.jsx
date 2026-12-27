import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useMealPlan } from '../context/MealPlanContext';
import { fetchFoodItems } from '../services/restaurantService';
import {
  cancelMealPlan,
  cancelMealPlanDay,
  createMealPlan,
  fetchMyMealPlans,
  replaceMealPlanDay,
} from '../services/mealPlanService';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';

function formatDayLabel(isoDate) {
  const d = new Date(`${isoDate}T00:00:00`);
  return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
}

function MealPass() {
  const { user } = useAuth();
  const { draftDays, draftTotal, updateDraftDate, removeDraftDay, clearDraft } = useMealPlan();
  const navigate = useNavigate();

  const [plans, setPlans] = useState([]);
  const [menuFoods, setMenuFoods] = useState([]);
  const [replacingKey, setReplacingKey] = useState(null); // `${planId}-${itemId}`
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    loadPlans();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  async function loadPlans() {
    setLoading(true);
    setError('');
    try {
      const foodList = await fetchFoodItems();
      setMenuFoods(foodList.filter((f) => f.available));
      if (user) {
        const myPlans = await fetchMyMealPlans(user.id);
        setPlans(myPlans);
      }
    } catch {
      setError('Could not load MealPass schedules. Please make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  }

  async function handleBookSchedule() {
    if (!user) {
      navigate('/login');
      return;
    }
    if (draftDays.length === 0) {
      setError('Add at least one meal from any restaurant menu first.');
      return;
    }
    setSubmitting(true);
    setError('');
    setNotice('');
    try {
      await createMealPlan({
        userId: user.id,
        days: draftDays.map((d) => ({
          scheduledDate: d.scheduledDate,
          foodItemId: d.foodItemId,
        })),
      });
      clearDraft();
      setNotice('Your MealPass schedule is booked!');
      loadPlans();
    } catch (err) {
      setError(err.response?.data?.error || 'Could not book your MealPass schedule.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleReplaceBookedDay(planId, itemId, newFoodId) {
    setError('');
    try {
      await replaceMealPlanDay(planId, itemId, Number(newFoodId), user.id);
      setReplacingKey(null);
      setNotice('Meal replaced and plan total updated!');
      loadPlans();
    } catch (err) {
      setError(err.response?.data?.error || 'Could not replace meal.');
    }
  }

  return (
    <div className="page-stack">
      <div className="section-header">
        <div>
          <h1>My MealPass Schedule</h1>
          <p>Select meals directly from restaurant menus — assign them to any days, edit, or replace anytime.</p>
        </div>
        <Link to="/restaurants" className="btn btn-primary btn-sm">
          + Browse Menus to Add Meals
        </Link>
      </div>

      <ErrorMessage message={error} onRetry={error ? loadPlans : undefined} />
      {notice && <div className="alert-success">{notice}</div>}

      {/* Draft Day-wise Schedule Builder */}
      <div className="two-col">
        <div className="card">
          <div className="card-title-row" style={{ marginBottom: 12 }}>
            <h3>Upcoming Schedule Draft ({draftDays.length} {draftDays.length === 1 ? 'meal' : 'meals'})</h3>
            {draftDays.length > 0 && (
              <button type="button" className="text-danger-btn" onClick={clearDraft}>
                Clear All
              </button>
            )}
          </div>

          {draftDays.length === 0 ? (
            <div className="placeholder-box" style={{ borderStyle: 'dashed' }}>
              <h3>No meals scheduled yet</h3>
              <p>
                Open any restaurant menu, tap a dish you love, and choose{' '}
                <strong>MealPass</strong> — its restaurant, name, photo, and price
                carry over automatically!
              </p>
              <Link to="/restaurants" className="btn btn-primary">
                Pick Meals From Menus
              </Link>
            </div>
          ) : (
            <div className="schedule-list">
              {draftDays.map((day) => (
                <div key={day.draftId} className="schedule-row">
                  <img src={day.imageUrl} alt={day.name} className="cart-item-img" />
                  <div className="schedule-info">
                    <strong>{day.name}</strong>
                    <span className="muted-small">{day.restaurantName} • ₹{Number(day.price).toFixed(0)}</span>
                  </div>
                  <input
                    type="date"
                    className="schedule-date-input"
                    value={day.scheduledDate}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={(e) => updateDraftDate(day.draftId, e.target.value)}
                  />
                  <div className="schedule-actions">
                    <Link to={`/restaurants/${day.restaurantId}`} className="btn btn-secondary btn-sm">
                      Swap
                    </Link>
                    <button
                      type="button"
                      className="text-danger-btn"
                      onClick={() => removeDraftDay(day.draftId)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card summary-card">
          <h3>Schedule Summary</h3>
          <div className="summary-row">
            <span>Meals Selected</span>
            <span>{draftDays.length}</span>
          </div>
          <div className="summary-row">
            <span>Pricing</span>
            <span className="muted-small">Sum of selected meal prices</span>
          </div>
          <hr className="divider" />
          <div className="summary-row total-row">
            <span>Final Payable Amount</span>
            <span>₹{draftTotal.toFixed(0)}</span>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: 8 }}
            disabled={draftDays.length === 0 || submitting}
            onClick={handleBookSchedule}
          >
            {submitting ? 'Booking...' : user ? `Book MealPass • ₹${draftTotal.toFixed(0)}` : 'Log In to Book'}
          </button>
        </div>
      </div>

      {/* Booked MealPass Plans */}
      <section>
        <h2 style={{ marginBottom: 14 }}>Booked MealPass Plans ({plans.length})</h2>
        {loading && <Loading message="Loading your booked schedules..." />}
        {!loading && !user && (
          <div className="placeholder-box">
            <h3>Log in to view your booked plans</h3>
            <p>Your draft schedule stays saved while you log in.</p>
            <Link to="/login" className="btn btn-primary">Log In</Link>
          </div>
        )}
        {!loading && user && plans.length === 0 && (
          <div className="placeholder-box">
            <h3>No booked MealPass plans yet</h3>
            <p>Build your schedule above and book it in one click.</p>
          </div>
        )}
        {!loading && plans.map(({ plan, items }) => (
          <div key={plan.id} className="card" style={{ marginBottom: 14 }}>
            <div className="card-title-row">
              <div>
                <h3>MealPass #{plan.id}</h3>
                <p className="muted-small">{items.length} scheduled meals</p>
              </div>
              <span className={`order-status ${plan.status.toLowerCase()}`}>{plan.status}</span>
            </div>

            <div className="schedule-list" style={{ marginTop: 12 }}>
              {items.map((item) => {
                const dayFood = item.foodItem || plan.foodItem;
                const key = `${plan.id}-${item.id}`;
                return (
                  <div key={item.id} className="booked-day-row">
                    <div>
                      <span className="pill" style={{ marginRight: 8 }}>
                        {formatDayLabel(item.scheduledDate)}
                      </span>
                      <strong>{dayFood.name}</strong>
                      <span className="muted-small"> • {dayFood.restaurant?.name || plan.restaurant.name}</span>
                    </div>

                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                      <strong>₹{Number(item.dailyPrice).toFixed(0)}</strong>
                      <span className={`order-status ${item.status.toLowerCase()}`}>{item.status}</span>

                      {item.status === 'SCHEDULED' && (
                        <>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => setReplacingKey(replacingKey === key ? null : key)}
                          >
                            Replace
                          </button>
                          <button
                            type="button"
                            className="text-danger-btn"
                            onClick={async () => {
                              await cancelMealPlanDay(plan.id, item.id, user.id);
                              loadPlans();
                            }}
                          >
                            Cancel
                          </button>
                        </>
                      )}
                    </div>

                    {replacingKey === key && (
                      <div className="replace-drawer">
                        <span className="muted-small">Choose a new meal for {formatDayLabel(item.scheduledDate)}:</span>
                        <select
                          defaultValue={dayFood.id}
                          onChange={(e) => handleReplaceBookedDay(plan.id, item.id, e.target.value)}
                        >
                          {menuFoods.map((f) => (
                            <option key={f.id} value={f.id}>
                              {f.name} — ₹{Number(f.price).toFixed(0)} ({f.restaurant.name})
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="order-card-footer">
              <span>
                Final Payable Amount: <strong>₹{Number(plan.finalTotal).toFixed(0)}</strong>
              </span>
              {plan.status === 'ACTIVE' && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={async () => {
                    await cancelMealPlan(plan.id, user.id);
                    loadPlans();
                  }}
                >
                  Cancel Whole Plan
                </button>
              )}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}

export default MealPass;
