import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { fetchFoodItems } from '../services/restaurantService';
import {
  cancelMealPlan,
  cancelMealPlanDay,
  createMealPlan,
  fetchMyMealPlans,
} from '../services/mealPlanService';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';

function makeDefaultDays(duration) {
  const result = [];
  for (let i = 0; i < duration; i += 1) {
    const d = new Date();
    d.setDate(d.getDate() + i + 1);
    const iso = d.toISOString().split('T')[0];
    // Sample demo discounts: Day 1 = ₹30 off, Day 2 = ₹10 off, other days = ₹0
    const discount = i === 0 ? 30 : i === 1 ? 10 : 0;
    result.push({ scheduledDate: iso, dailyDiscount: discount });
  }
  return result;
}

function MealPass() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [foods, setFoods] = useState([]);
  const [selectedFoodId, setSelectedFoodId] = useState('');
  const [duration, setDuration] = useState(3);
  const [days, setDays] = useState(() => makeDefaultDays(3));
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  async function loadData() {
    setLoading(true);
    setError('');
    try {
      const foodList = await fetchFoodItems();
      const available = foodList.filter((f) => f.available);
      setFoods(available);
      if (!selectedFoodId && available.length > 0) {
        setSelectedFoodId(String(available[0].id));
      }
      if (user) {
        const myPlans = await fetchMyMealPlans(user.id);
        setPlans(myPlans);
      }
    } catch {
      setError('Could not load MealPass data. Please make sure the backend is running on port 8080.');
    } finally {
      setLoading(false);
    }
  }

  function handleDurationChange(newDuration) {
    const num = Number(newDuration);
    setDuration(num);
    setDays(makeDefaultDays(num));
  }

  function handleDayDiscountChange(index, value) {
    const updated = days.map((day, idx) =>
      idx === index ? { ...day, dailyDiscount: Number(value || 0) } : day
    );
    setDays(updated);
  }

  const selectedFood = foods.find((f) => String(f.id) === String(selectedFoodId));
  const regularPrice = selectedFood ? Number(selectedFood.price) : 0;
  const originalTotal = regularPrice * days.length;
  const totalSavings = days.reduce((sum, d) => sum + Math.min(d.dailyDiscount, regularPrice), 0);
  const finalTotal = originalTotal - totalSavings;

  async function handleCreatePlan(event) {
    event.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    setError('');
    setNotice('');
    try {
      await createMealPlan({
        userId: user.id,
        foodItemId: Number(selectedFoodId),
        durationDays: duration,
        days,
      });
      setNotice('MealPass plan created successfully!');
      loadData();
    } catch (err) {
      setError(err.response?.data?.error || 'Could not create meal plan.');
    }
  }

  return (
    <div className="page-stack">
      <div className="section-header">
        <div>
          <h1>📅 BiteBuddy MealPass</h1>
          <p>Book the same meal for 3, 5, or 7 days. Regular price stays separate from daily discounts.</p>
        </div>
      </div>

      <ErrorMessage message={error} />
      {notice && <div className="alert-success">{notice}</div>}

      <div className="two-col">
        <form className="card form-stack" onSubmit={handleCreatePlan}>
          <h3>Create a Meal Plan</h3>

          <label className="form-field">
            <span>Select Meal</span>
            <select value={selectedFoodId} onChange={(e) => setSelectedFoodId(e.target.value)}>
              {foods.map((food) => (
                <option key={food.id} value={food.id}>
                  {food.name} — ₹{Number(food.price).toFixed(0)} ({food.restaurant.name})
                </option>
              ))}
            </select>
          </label>

          <label className="form-field">
            <span>Duration</span>
            <select value={duration} onChange={(e) => handleDurationChange(e.target.value)}>
              <option value={3}>3 Days</option>
              <option value={5}>5 Days</option>
              <option value={7}>7 Days</option>
            </select>
          </label>

          <div className="form-stack" style={{ marginTop: 4 }}>
            <strong style={{ fontSize: '0.9rem' }}>Day-wise Schedule & Discount</strong>
            {days.map((day, idx) => {
              const disc = Math.min(day.dailyDiscount, regularPrice);
              return (
                <div key={day.scheduledDate} className="summary-row" style={{ gap: 8 }}>
                  <span style={{ minWidth: 100 }}>{day.scheduledDate}</span>
                  <input
                    type="number"
                    min="0"
                    max={regularPrice || 500}
                    value={day.dailyDiscount}
                    onChange={(e) => handleDayDiscountChange(idx, e.target.value)}
                    style={{ width: 80, padding: '6px 8px', borderRadius: 8, border: '1px solid var(--border)' }}
                  />
                  <span className="muted-small">
                    ₹{regularPrice} − ₹{disc} = <strong>₹{(regularPrice - disc).toFixed(0)}</strong>
                  </span>
                </div>
              );
            })}
          </div>

          <button type="submit" className="btn btn-primary">
            {user ? 'Book MealPass Plan' : 'Log In to Book MealPass'}
          </button>
        </form>

        <div className="card summary-card">
          <h3>Transparent Price Preview</h3>
          <div className="summary-row">
            <span>Regular Price / Day</span>
            <span>₹{regularPrice.toFixed(0)}</span>
          </div>
          <div className="summary-row">
            <span>Original Total ({days.length} days)</span>
            <span>₹{originalTotal.toFixed(0)}</span>
          </div>
          <div className="summary-row discount-text">
            <span>Total Savings</span>
            <span>−₹{totalSavings.toFixed(0)}</span>
          </div>
          <hr className="divider" />
          <div className="summary-row total-row">
            <span>Final Plan Amount</span>
            <span>₹{finalTotal.toFixed(0)}</span>
          </div>
          <p className="muted-small">
            Formula: Daily Payable = Regular Price − Daily Discount. Each day's discount applies ONLY to that date.
          </p>
        </div>
      </div>

      {/* My Meal Plans */}
      <section>
        <h2 style={{ marginBottom: 14 }}>My MealPass Plans ({plans.length})</h2>
        {loading && <Loading message="Loading meal plans..." />}
        {!loading && !user && (
          <div className="placeholder-box">
            <h3>Log in to view your saved MealPass plans</h3>
            <p>Sign in with a demo student account to create and manage multi-day meal bookings.</p>
          </div>
        )}
        {!loading && user && plans.length === 0 && (
          <div className="placeholder-box">
            <h3>No meal plans yet</h3>
            <p>Book your first 3, 5, or 7-day meal plan above.</p>
          </div>
        )}
        {!loading && plans.map(({ plan, items }) => (
          <div key={plan.id} className="card" style={{ marginBottom: 14 }}>
            <div className="card-title-row">
              <div>
                <h3>Plan #{plan.id} • {plan.foodItem.name}</h3>
                <p className="muted-small">{plan.restaurant.name} • {plan.durationDays} days</p>
              </div>
              <span className={`order-status ${plan.status.toLowerCase()}`}>{plan.status}</span>
            </div>

            <div style={{ marginTop: 10 }}>
              {items.map((item) => (
                <div key={item.id} className="summary-row" style={{ padding: '6px 0', borderBottom: '1px solid var(--border)' }}>
                  <span>{item.scheduledDate}</span>
                  <span className="muted-small">
                    ₹{Number(item.originalPrice).toFixed(0)} − ₹{Number(item.dailyDiscount).toFixed(0)} = <strong>₹{Number(item.finalDailyPrice).toFixed(0)}</strong>
                  </span>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <span className={`order-status ${item.status.toLowerCase()}`}>{item.status}</span>
                    {item.status === 'SCHEDULED' && (
                      <button
                        type="button"
                        className="text-danger-btn"
                        onClick={async () => {
                          await cancelMealPlanDay(plan.id, item.id, user.id);
                          loadData();
                        }}
                      >
                        Cancel Day
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="order-card-footer">
              <span>
                Saved <strong>₹{Number(plan.totalDiscount).toFixed(0)}</strong> • Total Payable: <strong>₹{Number(plan.finalTotal).toFixed(0)}</strong>
              </span>
              {plan.status === 'ACTIVE' && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={async () => {
                    await cancelMealPlan(plan.id, user.id);
                    loadData();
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
