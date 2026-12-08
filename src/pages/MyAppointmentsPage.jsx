import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../api/api';
import AppointmentCard from '../components/AppointmentCard';

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [statusFilter, setStatusFilter] = useState('all');
  const [visitTypeFilter, setVisitTypeFilter] = useState('all');

  // Fetch appointments for the logged-in patient
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    api.getMyAppointments()
      .then((data) => {
        if (!cancelled) {
          const list = Array.isArray(data) ? data : data.appointments || [];
          setAppointments(list);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          // On 401 Unauthorized, logout and redirect to login
          if (err.status === 401) {
            logout();
            navigate('/', { replace: true });
          } else {
            setError(err.message || 'Failed to load appointments');
          }
          setLoading(false);
        }
      });
    return () => { cancelled = true; };
  }, [token, logout, navigate]);

  // Combine status + visit-type filters on already-fetched data (no extra API calls)
  const filtered = appointments.filter((a) => {
    const matchStatus = statusFilter === 'all' || a.status === statusFilter;
    const matchVisit = visitTypeFilter === 'all' || a.visitType === visitTypeFilter;
    return matchStatus && matchVisit;
  });

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this appointment?')) {
      return;
    }
    try {
      const res = await api.cancelAppointment(id);
      // The cancelled appointment comes back in the API response; update local state without refetching
      const cancelled = res.appointment || res.data || res;
      setAppointments((prev) =>
        prev.map((a) =>
          String(a._id || a.id) === String(cancelled._id || cancelled.id)
            ? { ...a, status: cancelled.status || 'Cancelled' }
            : a
        )
      );
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
      } else {
        alert(err.message || 'Failed to cancel appointment');
      }
    }
  };

  return (
    <div className="page">
      <nav className="navbar">
        <div className="navbar-inner">
          <a href="/" className="brand">
            Medi<span className="brand-accent">Slot</span> Clinic
          </a>
          <div className="navbar-user">
            <span className="user-badge">My Appointments</span>
          </div>
        </div>
      </nav>

      <div className="page-body">
        <div className="section-header">
          <h1>My Appointments</h1>
          <p>View, track and cancel your booked visits</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {loading ? (
          <div className="loader">
            <div className="spinner"></div>
            <p>Loading your appointments...</p>
          </div>
        ) : (
          <>
            <div className="filters">
              <div className="filter-group">
                <label className="filter-label">Status</label>
                <select
                  className="select"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="all">All statuses</option>
                  <option value="Booked">Booked</option>
                  <option value="Cancelled">Cancelled</option>
                  <option value="Completed">Completed</option>
                  <option value="Pending">Pending</option>
                </select>
              </div>
              <div className="filter-group">
                <label className="filter-label">Visit Type</label>
                <select
                  className="select"
                  value={visitTypeFilter}
                  onChange={(e) => setVisitTypeFilter(e.target.value)}
                >
                  <option value="all">All visit types</option>
                  <option value="In-Person">In-Person</option>
                  <option value="Video">Video</option>
                </select>
              </div>
              <span className="result-count">
                {filtered.length} appointment{filtered.length !== 1 ? 's' : ''} found
              </span>
            </div>

            <div className="cards">
              {filtered.length === 0 ? (
                <div className="empty">
                  <p>No appointments found matching your filters.</p>
                </div>
              ) : (
                filtered.map((a) => (
                  <AppointmentCard
                    key={a._id || a.id}
                    appointmentNo={a.appointmentNo || a.appointment_number || a._id || a.id}
                    doctorName={a.doctorName || (a.doctor && a.doctor.name) || 'Doctor'}
                    date={a.date}
                    timeSlot={a.timeSlot}
                    visitType={a.visitType}
                    status={a.status}
                    fee={a.fee}
                    onCancel={() => a.status === 'Booked' && handleCancel(a._id || a.id)}
                  />
                ))
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}