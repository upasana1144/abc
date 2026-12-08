import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          Medi<span className="brand-accent">Slot</span> Clinic
        </Link>

        <div className="navbar-links">
          {!user ? (
            <Link to="/" className="nav-link">
              Login
            </Link>
          ) : (
            <>
              <Link to="/book" className="nav-link">
                Book Appointment
              </Link>
              <Link to="/my-appointments" className="nav-link">
                My Appointments
              </Link>
              {role === 'doctor' && (
                <Link to="/doctor" className="nav-link">
                  Doctor Panel
                </Link>
              )}
              <button className="btn btn-outline nav-btn" onClick={handleLogout}>
                Logout
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}