import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ErrorMessage from '../components/ErrorMessage';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter both your email and password.');
      return;
    }

    setLoading(true);
    try {
      await login(email.trim(), password);
      navigate('/');
    } catch (err) {
      setError(
        err.response?.data?.error ||
          'Could not log in. Please make sure the backend is running.'
      );
    } finally {
      setLoading(false);
    }
  }

  function fillDemoAccount(demoEmail) {
    setEmail(demoEmail);
    setPassword('student123');
    setError('');
  }

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <h1>Welcome Back</h1>
        <p className="muted-text">Log in to your BiteBuddy student account.</p>

        <ErrorMessage message={error} />

        <form onSubmit={handleSubmit} className="form-stack">
          <label className="form-field">
            <span>Email</span>
            <input
              type="email"
              placeholder="aarav@college.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>

          <label className="form-field">
            <span>Password</span>
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Logging in...' : 'Log In'}
          </button>
        </form>

        <div className="demo-box">
          <strong>Demo Student Accounts (password: student123)</strong>
          <div className="demo-buttons">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => fillDemoAccount('aarav@college.edu')}
            >
              Aarav (Hostel A)
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => fillDemoAccount('diya@college.edu')}
            >
              Diya (Hostel B)
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => fillDemoAccount('rohan@college.edu')}
            >
              Rohan (PG)
            </button>
          </div>
        </div>

        <p className="auth-footer">
          New to BiteBuddy? <Link to="/register">Create a student account</Link>
        </p>
      </div>
    </div>
  );
}

export default Login;
