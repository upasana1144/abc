import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../api/api';
import { roundToRupee } from '../utils/helpers';

// Eight permitted clinic time slots (per exam requirement spec)
export const TIME_SLOTS = [
  '09:00',
  '10:00',
  '11:00',
  '12:00',
  '14:00',
  '15:00',
  '16:00',
  '17:00',
];

const VISIT_TYPES = [
  { value: 'In-Person', label: 'In-Person' },
  { value: 'Video', label: 'Video Consultation' },
];

export default function BookAppointmentPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('');
  const [visitType, setVisitType] = useState('In-Person');
  const [fee, setFee] = useState(0);
  const [consultationFee, setConsultationFee] = useState(0);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [appointmentNo, setAppointmentNo] = useState(null);
  const [success, setSuccess] = useState('');

  // Fetch doctors on mount
  useEffect(() => {
    let cancelled = false;
    api.getDoctors()
      .then((data) => {
        if (!cancelled) setDoctors(Array.isArray(data) ? data : data.doctors || []);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Failed to load doctors');
      });
    return () => { cancelled = true; };
  }, []);

  // Recalculate fee whenever doctor or visit type changes
  useEffect(() => {
    const doctor = doctors.find((d) => String(d._id) === doctorId || String(d.id) === doctorId);
    if (doctor) {
      const baseFee = Number(doctor.consultationFee || doctor.fee || 0);
      setConsultationFee(baseFee);
      const calculated = visitType === 'Video' ? baseFee * 0.8 : baseFee;
      setFee(roundToRupee(calculated));
    } else {
      setConsultationFee(0);
      setFee(0);
    }
  }, [doctorId, visitType, doctors]);

  const minDate = new Date().toISOString().split('T')[0];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setAppointmentNo(null);
    setSubmitting(true);

    try {
      const res = await api.bookAppointment({
        doctorId,
        date,
        timeSlot,
        visitType,
      });

      const no = res.appointmentNo || (res.data && res.data.appointmentNo);
      if (no) {
        setAppointmentNo(no);
        setSuccess(`Appointment booked successfully! Your appointment number is #${no}.`);
        // Reset form after successful booking
        setDoctorId('');
        setDate('');
        setTimeSlot('');
        setVisitType('In-Person');
        setFee(0);
      } else {
        setError('Booking succeeded but no appointment number was returned.');
      }
    } catch (err) {
      setError(err.message || 'Failed to book appointment. Please try again.');
    } finally {
      setSubmitting(false);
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
            <span className="user-badge">{user?.name || 'Patient'}</span>
          </div>
        </div>
      </nav>

      <div className="page-body">
        <div className="section-header">
          <h1>Book Appointment</h1>
          <p>Schedule your visit with one of our doctors</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <div className="grid">
          <form onSubmit={handleSubmit} className="form-card">
            <div className="field">
              <label className="field-label">Doctor</label>
              <select
                className="select"
                value={doctorId}
                onChange={(e) => setDoctorId(e.target.value)}
                required
              >
                <option value="">Select a doctor</option>
                {doctors.map((d) => (
                  <option key={d._id || d.id} value={d._id || d.id}>
                    {d.name} — {d.specialization}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label className="field-label">Date</label>
              <input
                className="input"
                type="date"
                min={minDate}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label className="field-label">Time Slot</label>
              <select
                className="select"
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
                required
              >
                <option value="">Select time</option>
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label className="field-label">Visit Type</label>
              <div className="visit-type-group">
                {VISIT_TYPES.map((vt) => (
                  <label className="chip-row" key={vt.value}>
                    <input
                      type="radio"
                      name="visitType"
                      value={vt.value}
                      checked={visitType === vt.value}
                      onChange={(e) => setVisitType(e.target.value)}
                    />
                    <span>{vt.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="field field-readonly">
              <label className="field-label">Consultation Fee</label>
              <span className="value-badge">₹{consultationFee}</span>
              {visitType === 'Video' && (
                <span className="hint">Video visit: 80% of consultation fee</span>
              )}
            </div>

            <div className="field field-readonly">
              <label className="field-label">Total Fee</label>
              <span className="value-badge fee-badge">₹{fee}</span>
            </div>

            <button className="btn btn-primary btn-full" type="submit" disabled={submitting || !doctorId || !date || !timeSlot}>
              {submitting ? 'Booking...' : 'Book Appointment'}
            </button>
          </form>

          {appointmentNo && (
            <div className="form-card success-card">
              <div className="success-icon">✓</div>
              <h3>Appointment Confirmed</h3>
              <p>Your appointment number is <strong>#{appointmentNo}</strong>. Please save it for future reference.</p>
              <p className="hint">You can view and cancel it from <strong>My Appointments</strong>.</p>
            </div>
          )}

          {success && !appointmentNo && <div className="alert alert-success">{success}</div>}
        </div>
      </div>
    </div>
  );
}