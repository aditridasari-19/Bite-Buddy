import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { fetchRestaurantMenu } from '../services/restaurantService';
import {
  acceptJoinRequest,
  addGroupItem,
  checkoutGroup,
  closeGroup,
  fetchGroupRoom,
  rejectJoinRequest,
  removeGroupItem,
  sendJoinRequest,
} from '../services/groupService';
import Timer from '../components/Timer';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';

function GroupRoom() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [room, setRoom] = useState(null);
  const [menu, setMenu] = useState([]);
  const [deliveryAddress, setDeliveryAddress] = useState(user?.deliveryAddress || '');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    loadRoom();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function loadRoom() {
    setLoading(true);
    setError('');
    try {
      const data = await fetchGroupRoom(id);
      setRoom(data);
      const menuData = await fetchRestaurantMenu(data.group.restaurant.id);
      setMenu(menuData);
    } catch {
      setError('Could not load this group order room.');
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <Loading message="Loading group room..." />;
  if (!room) return <ErrorMessage message={error || 'Group not found.'} />;

  const { group, members, joinRequests, items, combinedSubtotal, discountPercent, discountAmount, finalAmount } = room;
  const isCreator = user && user.id === group.creator.id;
  const isMember = user && members.some((m) => m.user.id === user.id);
  const isActive = group.status === 'ACTIVE';
  const pendingRequests = joinRequests.filter((r) => r.status === 'PENDING');

  async function handleAction(fn, successMsg) {
    setError('');
    setNotice('');
    try {
      await fn();
      if (successMsg) setNotice(successMsg);
      loadRoom();
    } catch (err) {
      setError(err.response?.data?.error || 'Action failed.');
    }
  }

  async function handleCheckout() {
    setError('');
    try {
      const order = await checkoutGroup(group.id, user.id, deliveryAddress);
      navigate(`/orders/${order.id}/bills`);
    } catch (err) {
      setError(err.response?.data?.error || 'Could not submit group order.');
    }
  }

  return (
    <div className="page-stack">
      <Link to="/groups" className="muted-link">← Back to Group Orders</Link>

      <div className="section-header">
        <div>
          <h1>Group #{group.id} • {group.restaurant.name}</h1>
          <p>
            Host: <strong>{group.creator.name}</strong> ({group.creator.hostelName}) • {group.collegeName}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <span className={`order-status ${group.status.toLowerCase()}`}>{group.status}</span>
          {isActive && <Timer expiryTime={group.expiryTime} onExpire={loadRoom} />}
        </div>
      </div>

      <ErrorMessage message={error} />
      {notice && <div className="alert-success">{notice}</div>}

      {group.status === 'EXPIRED' && (
        <div className="alert-error">
          This group order has expired. No new join requests or items can be added.
        </div>
      )}

      {/* Join CTA for non-members */}
      {isActive && user && !isMember && (
        <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <span>Want to order from {group.restaurant.name} with this group?</span>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => handleAction(() => sendJoinRequest(group.id, user.id), 'Join request sent to the creator!')}
          >
            Request to Join
          </button>
        </div>
      )}

      {/* Creator: Pending Join Requests */}
      {isCreator && pendingRequests.length > 0 && (
        <div className="card">
          <h3>Pending Join Requests ({pendingRequests.length})</h3>
          {pendingRequests.map((req) => (
            <div key={req.id} className="summary-row" style={{ padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
              <span>
                <strong>{req.requester.name}</strong> ({req.requester.hostelName})
              </span>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => handleAction(() => acceptJoinRequest(group.id, req.id, user.id), `${req.requester.name} accepted!`)}
                >
                  Accept
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => handleAction(() => rejectJoinRequest(group.id, req.id, user.id), `${req.requester.name} rejected.`)}
                >
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="two-col">
        {/* Shared Cart */}
        <div className="card">
          <h3>Shared Cart ({items.length} items)</h3>
          <p className="muted-small" style={{ marginBottom: 12 }}>
            Participants ({members.length}): {members.map((m) => m.user.name).join(', ')}
          </p>

          {items.length === 0 ? (
            <p className="muted-text">No items added yet. Accepted members can add items below.</p>
          ) : (
            items.map((item) => (
              <div key={item.id} className="summary-row" style={{ padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                <div>
                  <strong>{item.quantity}× {item.foodItem.name}</strong>
                  <div className="muted-small">Added by {item.addedByUser.name}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <strong>₹{Number(item.lineTotal).toFixed(0)}</strong>
                  {user && user.id === item.addedByUser.id && isActive && (
                    <button
                      type="button"
                      className="text-danger-btn"
                      onClick={() => handleAction(() => removeGroupItem(group.id, item.id, user.id), 'Item removed.')}
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Discount & Checkout Summary */}
        <div className="card summary-card">
          <h3>Group Summary</h3>
          <div className="summary-row">
            <span>Combined Subtotal</span>
            <span>₹{Number(combinedSubtotal).toFixed(0)}</span>
          </div>
          <div className="summary-row discount-text">
            <span>Group Discount ({discountPercent}%)</span>
            <span>−₹{Number(discountAmount).toFixed(2)}</span>
          </div>
          <div className="summary-row">
            <span>Delivery Charge</span>
            <span>FREE (Group)</span>
          </div>
          <hr className="divider" />
          <div className="summary-row total-row">
            <span>Final Group Amount</span>
            <span>₹{Number(finalAmount).toFixed(2)}</span>
          </div>

          {isCreator && group.status !== 'SUBMITTED' && (
            <>
              <label className="form-field" style={{ marginTop: 8 }}>
                <span>Delivery Address</span>
                <input
                  type="text"
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                />
              </label>
              <button type="button" className="btn btn-primary" onClick={handleCheckout}>
                Checkout Group Order
              </button>
              {isActive && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => handleAction(() => closeGroup(group.id, user.id), 'Group closed early.')}
                >
                  Close Group Early
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Add Food Items (Accepted Members Only) */}
      {isActive && isMember && (
        <section>
          <h2 style={{ marginBottom: 14 }}>Add Your Items from {group.restaurant.name}</h2>
          <div className="card-grid">
            {menu.filter((f) => f.available).map((food) => (
              <div key={food.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div className="card-title-row">
                  <h3>{food.name}</h3>
                  <strong>₹{Number(food.price).toFixed(0)}</strong>
                </div>
                <p className="muted-small">{food.description}</p>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  style={{ marginTop: 'auto' }}
                  onClick={() =>
                    handleAction(
                      () => addGroupItem(group.id, user.id, food.id, 1),
                      `Added ${food.name} to the shared cart!`
                    )
                  }
                >
                  + Add to Group Cart
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default GroupRoom;
