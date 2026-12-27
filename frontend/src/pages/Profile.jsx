import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ErrorMessage from '../components/ErrorMessage';

function Profile() {
  const { user, updateProfile, logout } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: user?.name || '',
    collegeName: user?.collegeName || '',
    hostelName: user?.hostelName || '',
    deliveryAddress: user?.deliveryAddress || '',
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  if (!user) {
    return (
      <div className="placeholder-box" style={{ marginTop: 24 }}>
        <h2>You are not logged in</h2>
        <p>Log in or register to manage your profile, orders, group orders, and meal plans.</p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
          <Link to="/login" className="btn btn-primary">
            Log In
          </Link>
          <Link to="/register" className="btn btn-secondary">
            Register
          </Link>
        </div>
      </div>
    );
  }

  function handleChange(event) {
    setFormData({ ...formData, [event.target.name]: event.target.value });
  }

  async function handleSave(event) {
    event.preventDefault();
    setMessage('');
    setError('');
    setSaving(true);
    try {
      await updateProfile(formData);
      setMessage('Profile updated successfully.');
    } catch (err) {
      setError(err.response?.data?.error || 'Could not update profile.');
    } finally {
      setSaving(false);
    }
  }

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <div className="page-stack">
      <div className="section-header">
        <div>
          <h1>Student Profile</h1>
          <p>{user.email} • Student ID #{user.id}</p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={handleLogout}>
          Log Out
        </button>
      </div>

      <div className="two-col">
        <div className="card">
          <h3>Edit Details</h3>
          <ErrorMessage message={error} />
          {message && <div className="alert-success">{message}</div>}

          <form onSubmit={handleSave} className="form-stack" style={{ marginTop: 12 }}>
            <label className="form-field">
              <span>Full Name</span>
              <input
                type="text"
                name="name"
                required
                value={formData.name}
                onChange={handleChange}
              />
            </label>

            <label className="form-field">
              <span>College Name</span>
              <input
                type="text"
                name="collegeName"
                required
                value={formData.collegeName}
                onChange={handleChange}
              />
            </label>

            <label className="form-field">
              <span>Hostel / PG Name</span>
              <input
                type="text"
                name="hostelName"
                required
                value={formData.hostelName}
                onChange={handleChange}
              />
            </label>

            <label className="form-field">
              <span>Saved Delivery Address</span>
              <input
                type="text"
                name="deliveryAddress"
                required
                value={formData.deliveryAddress}
                onChange={handleChange}
              />
            </label>

            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>

        <div className="card">
          <h3>Quick Links</h3>
          <p style={{ marginBottom: 16 }}>Jump directly to your BiteBuddy activity.</p>
          <div className="quick-link-list">
            <Link to="/orders" className="quick-link-item">📦 My Orders</Link>
            <Link to="/groups" className="quick-link-item">👥 My Group Orders</Link>
            <Link to="/mealpass" className="quick-link-item">📅 My Meal Plans</Link>
            <Link to="/timelock" className="quick-link-item">⏰ My Scheduled Orders</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;
