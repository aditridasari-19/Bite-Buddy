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

function makeDefaultDates(duration) {
  const dates = [];
  for (let i = 0; i < duration; i += 1) {
    const d = new Date();
    d.setDate(d.getDate() + i + 1);
    dates.push(d.toISOString().split('T')[0]);
  }
  return dates;
}

function MealPass() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [foods, setFoods] = useState([]);
  const [selectedFoodId, setSelectedFoodId] = useState('');
  const [duration, setDuration] = useState(3);
  const [scheduledDates, setScheduledDates] = useState(() => makeDefaultDates(3));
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
    setScheduledDates(makeDefaultDates(num));
  }

  // Automatic pricing: Daily Price x Number of Days = Final Plan Amount
  const selectedFood = foods.find((f) => String(f.id) === String(selectedFoodId));
  const dailyPrice = selectedFood ? Number(selectedFood.price) : 0;
  const finalTotal = dailyPrice * duration;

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
        scheduledDates,
      });
      setNotice('MealPass plan booked successfully!');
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
          <p>Book your favorite meal for 3, 5, or 7 days with simple daily pricing.</p>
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

          <button type="submit" className="btn btn-primary">
            {user ? 'Book MealPass Plan' : 'Log In to Book MealPass'}
          </button>
        </form>

        <div className="card summary-card">
          <h3>Plan Summary</h3>
          <div className="summary-row">
            <span>Daily Price</span>
            <span>₹{dailyPrice.toFixed(0)}</span>
          </div>
          <div className="summary-row">
            <span>Selected Duration</span>
            <span>{duration} Days</span>
          </div>
          <hr className="divider" />
          <div className="summary-row total-row">
            <span>Final Payable Amount</span>
            <span>₹{finalTotal.toFixed(0)}</span>
          </div>
        </div>
      </div>

      {/* My Meal Plans */}
      <section>
        <h2 style={{ marginBottom: 14 }}>My MealPass Plans ({plans.length})</h2>
        {loading && <Loading message="Loading meal plans..." />}
        {!loading && !user && (
          <div className="placeholder-box">
            <h3>Log in to view your saved MealPass plans</h3>
            <p>Sign in with a student account to create and manage multi-day meal bookings.</p>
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
                    <strong>₹{Number(item.dailyPrice).toFixed(0)}</strong>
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
                Final Payable Amount: <strong>₹{Number(plan.finalTotal).toFixed(0)}</strong>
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
