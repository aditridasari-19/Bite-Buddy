import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { fetchRestaurants } from '../services/restaurantService';
import {
  createGroup,
  fetchActiveGroups,
  fetchNotifications,
  sendJoinRequest,
} from '../services/groupService';
import Timer from '../components/Timer';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';

const DURATIONS = [5, 10, 15, 20, 30];

function GroupOrders() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [groups, setGroups] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [restaurantId, setRestaurantId] = useState(searchParams.get('restaurantId') || '');
  const [duration, setDuration] = useState(15);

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
      const [restData, groupData] = await Promise.all([
        fetchRestaurants({ openOnly: true }),
        fetchActiveGroups(user?.collegeName || ''),
      ]);
      setRestaurants(restData);
      if (!restaurantId && restData.length > 0) {
        setRestaurantId(String(restData[0].id));
      }
      setGroups(groupData);
      if (user) {
        const notifData = await fetchNotifications(user.id);
        setNotifications(notifData);
      }
    } catch {
      setError('Could not load group orders. Please make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateGroup(event) {
    event.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    setError('');
    try {
      const group = await createGroup(user.id, Number(restaurantId), Number(duration));
      navigate(`/groups/${group.id}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Could not create group order.');
    }
  }

  async function handleRequestJoin(groupId) {
    if (!user) {
      navigate('/login');
      return;
    }
    setError('');
    setNotice('');
    try {
      await sendJoinRequest(groupId, user.id);
      setNotice(`Join request sent for Group #${groupId}! Waiting for creator approval.`);
      loadData();
    } catch (err) {
      setError(err.response?.data?.error || 'Could not send join request.');
    }
  }

  return (
    <div className="page-stack">
      <div className="section-header">
        <div>
          <h1>👥 BiteBuddy Together</h1>
          <p>
            Combine orders with students from {user ? user.collegeName : 'your college'} to unlock
            up to 10% group discount and free delivery.
          </p>
        </div>
      </div>

      <ErrorMessage message={error} />
      {notice && <div className="alert-success">{notice}</div>}

      <div className="two-col">
        {/* Create Group Form */}
        <form className="card form-stack" onSubmit={handleCreateGroup}>
          <h3>Start a New Group Order</h3>
          <label className="form-field">
            <span>Select Open Restaurant</span>
            <select
              value={restaurantId}
              onChange={(e) => setRestaurantId(e.target.value)}
              required
            >
              {restaurants.map((rest) => (
                <option key={rest.id} value={rest.id}>
                  {rest.name} ({rest.cuisine})
                </option>
              ))}
            </select>
          </label>

          <label className="form-field">
            <span>Group Timer Duration</span>
            <select value={duration} onChange={(e) => setDuration(e.target.value)}>
              {DURATIONS.map((m) => (
                <option key={m} value={m}>
                  {m} minutes {m === 15 ? '(Default)' : ''}
                </option>
              ))}
            </select>
          </label>

          <div className="hygiene-panel">
            <strong>Discount Tiers:</strong> Under ₹300: 0% • ₹300–499: 3% • ₹500–799: 5% • ₹800+: 10%
          </div>

          <button type="submit" className="btn btn-primary">
            {user ? 'Start a Group Order' : 'Log In to Start a Group'}
          </button>
        </form>

        {/* Notifications Box */}
        <div className="card">
          <h3>In-App Notifications</h3>
          {!user && <p className="muted-text">Log in to see your group join request alerts.</p>}
          {user && notifications.length === 0 && (
            <p className="muted-text" style={{ marginTop: 8 }}>No notifications yet.</p>
          )}
          {user && notifications.slice(0, 5).map((n) => (
            <div key={n.id} className="notif-item">
              <strong>{n.title}</strong>
              <p className="muted-small">{n.message}</p>
              {n.relatedGroupId && (
                <Link to={`/groups/${n.relatedGroupId}`} className="muted-link">
                  Open Group #{n.relatedGroupId} →
                </Link>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Active Groups */}
      <section>
        <h2 style={{ marginBottom: 14 }}>Active Group Orders ({groups.length})</h2>
        {loading && <Loading message="Loading active group orders..." />}
        {!loading && groups.length === 0 && (
          <div className="placeholder-box">
            <h3>No active group orders right now</h3>
            <p>Start the first one above and invite your hostel friends!</p>
          </div>
        )}
        {!loading && groups.length > 0 && (
          <div className="card-grid">
            {groups.map((row) => (
              <div key={row.group.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div className="card-title-row">
                  <h3>{row.group.restaurant.name}</h3>
                  <Timer expiryTime={row.group.expiryTime} onExpire={loadData} />
                </div>
                <p className="muted-small">
                  Created by <strong>{row.group.creator.name}</strong> ({row.group.creator.hostelName})
                </p>
                <div className="card-meta">
                  <span>👥 {row.memberCount} participants</span>
                  <span>₹{Number(row.combinedSubtotal).toFixed(0)} cart</span>
                </div>
                <div className="hygiene-tag">
                  Discount unlocked: <strong>{row.discountPercent}%</strong>
                </div>
                <div style={{ display: 'flex', gap: 8, marginTop: 'auto' }}>
                  <Link to={`/groups/${row.group.id}`} className="btn btn-secondary btn-sm">
                    Open Room
                  </Link>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => handleRequestJoin(row.group.id)}
                  >
                    Request to Join
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default GroupOrders;
