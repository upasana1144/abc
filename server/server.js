require('dotenv').config();
const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'medislot_secret_change_in_production';

// Middleware
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());

// ---------------------------------------------------------------------------
// In-memory "database" (simple arrays — easy to explain during viva)
// ---------------------------------------------------------------------------

let doctors = [
  {
    _id: 'D101',
    name: 'Dr. Sarah Johnson',
    specialization: 'Cardiology',
    consultationFee: 1000,
  },
  {
    _id: 'D102',
    name: 'Dr. Michael Chen',
    specialization: 'Dermatology',
    consultationFee: 800,
  },
  {
    _id: 'D103',
    name: 'Dr. Anita Desai',
    specialization: 'Pediatrics',
    consultationFee: 600,
  },
  {
    _id: 'D104',
    name: 'Dr. Robert Smith',
    specialization: 'Orthopedics',
    consultationFee: 1200,
  },
];

let appointments = [];
let appointmentCounter = 1;

// ---------------------------------------------------------------------------
// Auth helpers
// ---------------------------------------------------------------------------

function generateToken(user) {
  return jwt.sign(
    { userId: user._id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'No token provided' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

// ---------------------------------------------------------------------------
// Routes (all prefixed with /api/v1)
// ---------------------------------------------------------------------------

// POST /api/v1/auth/login
app.post('/api/v1/auth/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  // Simple role rule for demo/viva: any email containing "doctor" is a doctor
  const role = String(email).toLowerCase().includes('doctor') ? 'doctor' : 'patient';
  const name = String(email).split('@')[0]
    .split('.')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

  const user = {
    _id: 'U' + Math.floor(Math.random() * 10000),
    name,
    email,
    role,
  };

  const token = generateToken(user);

  return res.json({
    message: 'Login successful',
    token,
    user,
    role,
  });
});

// GET /api/v1/doctors
app.get('/api/v1/doctors', (req, res) => {
  return res.json(doctors);
});

// POST /api/v1/appointments
app.post('/api/v1/appointments', authMiddleware, (req, res) => {
  const { doctorId, date, timeSlot, visitType } = req.body;

  if (!doctorId || !date || !timeSlot || !visitType) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  const doctor = doctors.find((d) => d._id === doctorId);
  if (!doctor) {
    return res.status(404).json({ message: 'Doctor not found' });
  }

  // Fee calculation: Video = 80% of consultation fee, rounded to nearest rupee
  let fee = doctor.consultationFee;
  if (visitType === 'Video') {
    fee = Math.round(doctor.consultationFee * 0.8);
  }

  const appointmentNo = 'APT-' + String(1000 + appointmentCounter).padStart(4, '0');
  appointmentCounter += 1;

  const appointment = {
    _id: 'A' + Date.now(),
    appointmentNo,
    patientId: req.user.userId,
    doctorId,
    doctorName: doctor.name,
    date,
    timeSlot,
    visitType,
    status: 'Booked',
    fee,
    createdAt: new Date().toISOString(),
  };

  appointments.push(appointment);

  return res.status(201).json({
    message: 'Appointment booked successfully',
    appointmentNo,
    appointment,
  });
});

// GET /api/v1/appointments/my
app.get('/api/v1/appointments/my', authMiddleware, (req, res) => {
  const myAppointments = appointments.filter(
    (a) => a.patientId === req.user.userId
  );
  return res.json(myAppointments);
});

// PATCH /api/v1/appointments/:id/cancel
app.patch('/api/v1/appointments/:id/cancel', authMiddleware, (req, res) => {
  const appointment = appointments.find((a) => a._id === req.params.id);

  if (!appointment) {
    return res.status(404).json({ message: 'Appointment not found' });
  }

  // Only the patient who booked it can cancel
  if (appointment.patientId !== req.user.userId) {
    return res.status(403).json({ message: 'Not authorized to cancel this appointment' });
  }

  if (appointment.status === 'Cancelled') {
    return res.status(400).json({ message: 'Appointment already cancelled' });
  }

  appointment.status = 'Cancelled';

  return res.json({
    message: 'Appointment cancelled successfully',
    appointment,
  });
});

// ---------------------------------------------------------------------------
// Start server
// ---------------------------------------------------------------------------

app.listen(PORT, () => {
  console.log(`MediSlot backend running on http://localhost:${PORT}`);
  console.log(`Frontend origin: ${process.env.CLIENT_URL || 'http://localhost:5173'}`);
});

module.exports = app;