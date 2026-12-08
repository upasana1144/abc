import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { token, ready } = useAuth();

  // While auth is being restored from localStorage, show nothing
  // so the login screen is not flashed behind a protected route.
  if (!ready) {
    return null;
  }

  if (!token) {
    return <Navigate to="/" replace />;
  }

  return children;
}