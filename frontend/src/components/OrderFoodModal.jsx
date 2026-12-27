import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useMealPlan } from '../context/MealPlanContext';
import { createScheduledOrder } from '../services/scheduledOrderService';
import { addGroupItem, createGroup, fetchActiveGroups } from '../services/groupService';
import ErrorMessage from './ErrorMessage';

function defaultDeliveryInput() {
  const d = new Date(Date.now() + 90 * 60 * 1000);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

// Unified ordering sheet for any selected food item.
// Lets users choose Order Now, MealPass, TimeLock, or Group Order without re-searching.
function OrderFoodModal({ food, restaurant, onClose, onSuccess }) {
  const { user } = useAuth();
  const { addItem } = useCart();
  const { addMealToDraft, getNextSuggestedDate, draftDays } = useMealPlan();
  const navigate = useNavigate();

  const rest = restaurant || food?.restaurant;
  const [mode, setMode] = useState('now'); // 'now' | 'mealpass' | 'timelock' | 'group'
  const [quantity, setQuantity] = useState(1);
  const [mealDate, setMealDate] = useState(() => getNextSuggestedDate());
  const [deliveryTime, setDeliveryTime] = useState(defaultDeliveryInput);
  const [deliveryAddress, setDeliveryAddress] = useState(user?.deliveryAddress || '');
  const [groupDuration, setGroupDuration] = useState(15);
  const [activeGroups, setActiveGroups] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    if (mode === 'group' && rest?.id) {
      fetchActiveGroups()
        .then((list) => setActiveGroups(list.filter((r) => r.group.restaurant.id === rest.id)))
        .catch(() => setActiveGroups([]));
    }
  }, [mode, rest?.id]);

  if (!food || !rest) return null;

  const unitPrice = Number(food.price);
  const hasDiscount = Number(food.dailyDiscount) > 0;
  const nowPrice = hasDiscount ? unitPrice - Number(food.dailyDiscount) : unitPrice;

  function notify(msg) {
    setFeedback(msg);
    if (onSuccess) onSuccess(msg);
  }

  function handleOrderNow() {
    if (!rest.open) {
      setError('This restaurant is currently closed.');
      return;
    }
    let added = false;
    for (let i = 0; i < quantity; i += 1) {
      added = addItem(food, rest);
      if (!added) break;
    }
    if (added) {
      notify(`Added ${quantity}× ${food.name} to your Cart!`);
    }
  }

  function handleAddToMealPass() {
    setError('');
    addMealToDraft(food, rest, mealDate);
    notify(`Added ${food.name} to your MealPass for ${mealDate}!`);
    setMealDate(getNextSuggestedDate());
  }

  async function handleScheduleOrder(event) {
    event.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    if (!rest.open) {
      setError('This restaurant is currently closed.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await createScheduledOrder({
        userId: user.id,
        restaurantId: rest.id,
        deliveryAddress: deliveryAddress.trim() || user.deliveryAddress,
        scheduledDeliveryTime: `${deliveryTime}:00`,
        items: [{ foodItemId: food.id, quantity }],
      });
      notify(`Scheduled ${quantity}× ${food.name} with TimeLock!`);
    } catch (err) {
      setError(err.response?.data?.error || 'Could not schedule order. Choose 30 min – 5 hrs from now.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStartGroup() {
    if (!user) {
      navigate('/login');
      return;
    }
    if (!rest.open) {
      setError('Cannot start a group order for a closed restaurant.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const group = await createGroup(user.id, rest.id, Number(groupDuration));
      await addGroupItem(group.id, user.id, food.id, quantity);
      onClose();
      navigate(`/groups/${group.id}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Could not start group order.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleAddToExistingGroup(groupId) {
    if (!user) {
      navigate('/login');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await addGroupItem(groupId, user.id, food.id, quantity);
      onClose();
      navigate(`/groups/${groupId}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Join this group first or open the room to request access.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close">
          ✕
        </button>

        {/* Selected food summary — carried over automatically */}
        <div className="modal-food-header">
          <img src={food.imageUrl} alt={food.name} className="modal-food-img" />
          <div>
            <span className="muted-small">{rest.name}</span>
            <h2>{food.name}</h2>
            <p className="muted-small">{food.description}</p>
            <div className="price-group" style={{ marginTop: 4 }}>
              <strong className="price">₹{nowPrice.toFixed(0)}</strong>
              {hasDiscount && <span className="price-strike">₹{unitPrice.toFixed(0)}</span>}
              <span className="muted-small">• {food.portionSize}</span>
            </div>
          </div>
        </div>

        {/* Ordering Mode Switcher */}
        <div className="mode-tabs">
          <button type="button" className={`mode-tab ${mode === 'now' ? 'active' : ''}`} onClick={() => { setMode('now'); setError(''); setFeedback(''); }}>
            Order Now
          </button>
          <button type="button" className={`mode-tab ${mode === 'mealpass' ? 'active' : ''}`} onClick={() => { setMode('mealpass'); setError(''); setFeedback(''); }}>
            MealPass
          </button>
          <button type="button" className={`mode-tab ${mode === 'timelock' ? 'active' : ''}`} onClick={() => { setMode('timelock'); setError(''); setFeedback(''); }}>
            TimeLock
          </button>
          <button type="button" className={`mode-tab ${mode === 'group' ? 'active' : ''}`} onClick={() => { setMode('group'); setError(''); setFeedback(''); }}>
            Group Order
          </button>
        </div>

        <ErrorMessage message={error} />
        {feedback && (
          <div className="alert-success">
            {feedback}
            {mode === 'now' && (
              <Link to="/cart" className="inline-cta" onClick={onClose}>Go to Cart →</Link>
            )}
            {mode === 'mealpass' && (
              <Link to="/mealpass" className="inline-cta" onClick={onClose}>View Schedule ({draftDays.length}) →</Link>
            )}
            {mode === 'timelock' && (
              <Link to="/orders?tab=scheduled" className="inline-cta" onClick={onClose}>View Scheduled →</Link>
            )}
          </div>
        )}

        {/* Mode 1: Order Now */}
        {mode === 'now' && (
          <div className="modal-panel">
            <div className="summary-row">
              <strong>Quantity</strong>
              <div className="qty-controls">
                <button type="button" className="qty-btn" onClick={() => setQuantity((q) => Math.max(1, q - 1))}>−</button>
                <span>{quantity}</span>
                <button type="button" className="qty-btn" onClick={() => setQuantity((q) => q + 1)}>+</button>
              </div>
            </div>
            <div className="summary-row total-row">
              <span>Total</span>
              <span>₹{(nowPrice * quantity).toFixed(0)}</span>
            </div>
            <button type="button" className="btn btn-primary" onClick={handleOrderNow}>
              Add to Cart • ₹{(nowPrice * quantity).toFixed(0)}
            </button>
          </div>
        )}

        {/* Mode 2: Add directly to MealPass schedule */}
        {mode === 'mealpass' && (
          <div className="modal-panel">
            <p className="muted-small">
              Pick a date to add <strong>{food.name}</strong> (₹{unitPrice.toFixed(0)}/day) to your MealPass schedule.
              Mix any meals across different days!
            </p>
            <label className="form-field">
              <span>Assign to Date</span>
              <input
                type="date"
                value={mealDate}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => setMealDate(e.target.value)}
              />
            </label>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-primary" style={{ flex: 1 }} onClick={handleAddToMealPass}>
                + Add to MealPass
              </button>
              <Link to="/mealpass" className="btn btn-secondary" onClick={onClose}>
                Open Schedule ({draftDays.length})
              </Link>
            </div>
          </div>
        )}

        {/* Mode 3: TimeLock Schedule for Later */}
        {mode === 'timelock' && (
          <form className="modal-panel" onSubmit={handleScheduleOrder}>
            <div className="summary-row">
              <strong>Quantity</strong>
              <div className="qty-controls">
                <button type="button" className="qty-btn" onClick={() => setQuantity((q) => Math.max(1, q - 1))}>−</button>
                <span>{quantity}</span>
                <button type="button" className="qty-btn" onClick={() => setQuantity((q) => q + 1)}>+</button>
              </div>
            </div>
            <label className="form-field">
              <span>Delivery Time (30 min – 5 hrs from now)</span>
              <input type="datetime-local" required value={deliveryTime} onChange={(e) => setDeliveryTime(e.target.value)} />
            </label>
            <label className="form-field">
              <span>Delivery Address</span>
              <input
                type="text"
                required
                placeholder="Hostel / PG room number"
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
              />
            </label>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Scheduling...' : user ? `Schedule Delivery • ₹${(unitPrice * quantity).toFixed(0)}` : 'Log In to Schedule'}
            </button>
          </form>
        )}

        {/* Mode 4: Group Order (Together) */}
        {mode === 'group' && (
          <div className="modal-panel">
            <p className="muted-small">
              Start a shared order at <strong>{rest.name}</strong> with <strong>{quantity}× {food.name}</strong> already inside!
            </p>
            <label className="form-field">
              <span>Group Timer</span>
              <select value={groupDuration} onChange={(e) => setGroupDuration(e.target.value)}>
                {[5, 10, 15, 20, 30].map((m) => (
                  <option key={m} value={m}>{m} minutes {m === 15 ? '(Default)' : ''}</option>
                ))}
              </select>
            </label>
            <button type="button" className="btn btn-primary" disabled={submitting} onClick={handleStartGroup}>
              {user ? 'Start Group With This Item' : 'Log In to Start Group'}
            </button>

            {activeGroups.length > 0 && (
              <div style={{ marginTop: 6 }}>
                <strong className="muted-small">Or join an active group at {rest.name}:</strong>
                {activeGroups.map((row) => (
                  <div key={row.group.id} className="summary-row" style={{ padding: '8px 0', borderBottom: '1px dashed var(--border)' }}>
                    <span className="muted-small">
                      Group #{row.group.id} by {row.group.creator.name} ({row.memberCount} joined)
                    </span>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => handleAddToExistingGroup(row.group.id)}
                    >
                      Add Item
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default OrderFoodModal;
