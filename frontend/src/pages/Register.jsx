import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ErrorMessage from '../components/ErrorMessage';

function Register() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    collegeName: 'ABC Engineering College',
    hostelName: '',
    deliveryAddress: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  function handleChange(event) {
    setFormData({ ...formData, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setLoading(true);
    try {
      await register(formData);
      navigate('/');
    } catch (err) {
      setError(
        err.response?.data?.error ||
          'Registration failed. Please check your details and try again.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <h1>Create Student Account</h1>
        <p className="muted-text">
          Join BiteBuddy to order food, join groups, and save daily.
        </p>

        <ErrorMessage message={error} />

        <form onSubmit={handleSubmit} className="form-stack">
          <label className="form-field">
            <span>Full Name</span>
            <input
              type="text"
              name="name"
              required
              placeholder="Your name"
              value={formData.name}
              onChange={handleChange}
            />
          </label>

          <label className="form-field">
            <span>College Email</span>
            <input
              type="email"
              name="email"
              required
              placeholder="you@college.edu"
              value={formData.email}
              onChange={handleChange}
            />
          </label>

          <label className="form-field">
            <span>Password</span>
            <input
              type="password"
              name="password"
              required
              placeholder="Minimum 6 characters"
              value={formData.password}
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
              placeholder="e.g., Hostel B or Sunrise PG"
              value={formData.hostelName}
              onChange={handleChange}
            />
          </label>

          <label className="form-field">
            <span>Delivery Address</span>
            <input
              type="text"
              name="deliveryAddress"
              required
              placeholder="Room number, block, landmark"
              value={formData.deliveryAddress}
              onChange={handleChange}
            />
          </label>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>

        <p className="auth-footer">
          Already have an account? <Link to="/login">Log In</Link>
        </p>
      </div>
    </div>
  );
}

export default Register;
