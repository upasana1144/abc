import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../api/api';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.login({ email, password });
      // Backend may return { token, user, role } directly or nested under data
      const token = res.token || (res.data && res.data.token);
      const user = res.user || (res.data && res.data.user);
      const role = res.role || (res.data && res.data.role) || (user && user.role) || 'patient';

      if (!token) {
        throw new Error('No token received from server');
      }

      login({ token, user, role });

      // Role-based redirection
      navigate(role === 'doctor' ? '/doctor' : '/book', { replace: true });
    } catch (err) {
      setError(err.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="form-card">
        <div className="form-header">
          <h2>Welcome Back</h2>
          <p>Sign in to your MediSlot Clinic account</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="form">
          <div className="field">
            <label className="field-label">Email address</label>
            <input
              className="input"
              type="email"
              placeholder="you@clinic.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>
          <div className="field">
            <label className="field-label">Password</label>
            <input
              className="input"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />
          </div>
          <button className="btn btn-primary btn-full" type="submit" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="form-footer">
          Don't have an account?{' '}
          <Link to="#" className="form-link">
            Contact the clinic to register
          </Link>
        </p>
      </div>
    </div>
  );
}