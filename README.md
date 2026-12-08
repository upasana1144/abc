# MediSlot Clinic — Appointment Booking System (Frontend)

ITUE301 AWDF Practical Exam — Set B. Single-page application built with **React + Vite**, **React Router DOM**, **Context API**, **Fetch API** and plain **CSS**. No UI libraries.

## Tech stack
- React 18 + Vite
- React Router DOM (client-side routing, lazy loading)
- Context API (AuthContext)
- Fetch API (no Axios)
- CSS (custom, responsive)

## Backend API base URL
Configured via `import.meta.env.VITE_API_URL` in `src/api/api.js`:

```
VITE_API_URL=http://localhost:5000/api/v1
```

Set it in `.env` (created from `.env.example`). All API calls live in `src/api/api.js` and are kept separate from UI components.

## Startup commands

```bash
# 1. Install dependencies (one time)
npm install

# 2. Start dev server (http://localhost:5173)
npm run dev

# 3. Production build
npm run build

# 4. Preview production build locally
npm run preview
```

## Folder structure

```
workspace/
├── index.html                   # Vite entry HTML
├── vite.config.js               # Vite config + React plugin
├── .env                         # VITE_API_URL (created from .env.example)
├── .env.example
├── package.json
├── .gitignore
├── README.md
└── src/
    ├── main.jsx                 # ReactDOM root entry
    ├── App.jsx                  # Routes: /, /book, /my-appointments, /doctor
    ├── index.css                # Global styles (responsive, modern medical theme)
    ├── api/
    │   └── api.js               # Fetch wrapper + all endpoints (Bearer token)
    ├── context/
    │   └── AuthContext.jsx      # user, token, role, login(), logout(), localStorage
    ├── components/
    │   ├── NavBar.jsx           # Responsive navigation, role-aware links, logout
    │   ├── ProtectedRoute.jsx   # Token guard + redirect to login
    │   └── AppointmentCard.jsx  # Reusable card: details, DD/MM/YYYY, badges, video, cancel
    ├── pages/
    │   ├── LoginPage.jsx        # Login form, POST /auth/login, role-based redirect
    │   ├── BookAppointmentPage.jsx # Controlled booking form, GET /doctors, POST /appointments
    │   ├── MyAppointmentsPage.jsx  # GET /appointments/my, filters, PATCH cancel, 401 handling
    │   ├── DoctorPanel.jsx      # React.lazy + Suspense, doctor-only, loading fallback
    │   └── DoctorPanelContent.jsx  # Appointment status-update placeholder
    └── utils/
        └── helpers.js           # formatDate (DD/MM/YYYY), roundToRupee

## Completed features

| # | Requirement | Status |
|---|-------------|--------|
| 1 | Pages: LoginPage, BookAppointmentPage, MyAppointmentsPage, DoctorPanel | Done |
| 2 | Components: AppointmentCard, NavBar, ProtectedRoute | Done |
| 3 | AuthContext with user, token, role, login(), logout(); localStorage persistence; protected routes | Done |
| 4 | Routing: `/` → Login, `/book` & `/my-appointments` protected, `/doctor` lazy-loaded & doctor-only | Done |
| 5 | AppointmentCard: appointmentNo, doctorName, date, timeSlot, visitType, status, fee, onCancel; DD/MM/YYYY; coloured status badges; conditional `<video>`; Cancel only for Booked | Done |
| 6 | BookAppointmentPage: controlled form (useState), GET /doctors, 8 time slots, dynamic fee (Video = 80% rounded), POST /appointments, shows appointmentNo + server errors | Done |
| 7 | MyAppointmentsPage: GET /appointments/my with Bearer token, useEffect + loading/error, loading indicator, error message, AppointmentCard list, status + visit-type filters on fetched data (no extra requests), PATCH /appointments/:id/cancel with local state update, 401 → logout + redirect | Done |
| 8 | DoctorPanel: React.lazy + Suspense with loading fallback, doctor-only access, heading + status-update placeholder | Done |
| 9 | Design: modern professional responsive dashboard — cards, typography, badges, forms, alerts, spinner | Done |
| 10 | Performance: DoctorPanel in separate chunk (`dist/assets/DoctorPanel-*.js`); verify via `npm run build` + Chrome DevTools Network (Slow 3G) | Done |
| 11 | Quality: reusable components, separate API layer, clean folder structure, error handling, no hardcoded data | Done |

## API integration status

`src/api/api.js` implements these calls against `VITE_API_URL`:

- `POST /auth/login` `{ email, password }` → `{ token, user, role }` (login)
- `GET /doctors` → doctor list `{ _id/id, name, specialization, consultationFee }`
- `POST /appointments` `{ doctorId, date, timeSlot, visitType }` → `{ appointmentNo, ... }`
- `GET /appointments/my` (Authorization: Bearer token) → appointment list
- `PATCH /appointments/:id/cancel` (Bearer token) → cancelled appointment object

**The backend Express API is NOT part of this workspace.** You must run the specified Express API on `http://localhost:5000` (or update `VITE_API_URL`) with CORS enabled for `http://localhost:5173`. Until the backend is available, pages will show network errors — this is expected.

### Assumptions (since the Set B PDF was not available in the workspace)
- The 8 permitted time slots: `09:00, 10:00, 11:00, 12:00, 14:00, 15:00, 16:00, 17:00`.
- Login endpoint: `POST /auth/login` returning `{ token, user, role }`; also tolerates a `{ data: {...} }` wrapper.
- Doctor/appointment IDs may be `_id` or `id`; code handles both.
- Roles: `doctor` for the doctor panel, anything else (e.g. `patient`) for booking/my-appointments.

## Remaining manual steps (viva/lab completion)

1. **Backend**: Implement and run the Express API (`http://localhost:5000/api/v1`) with the endpoints above, CORS, and JWT-based auth.
2. **Update `.env`** if your backend runs on a different port/URL.
3. **Verify code-splitting**: run `npm run build`, open Chrome DevTools → Network, enable **Slow 3G**, reload, and confirm `DoctorPanel-*.js` is fetched only when visiting `/doctor`.
4. **Test protected routes**: visit `/book` or `/my-appointments` without logging in → redirected to `/`. Log in as a patient, then visit `/doctor` → redirected back (doctor-only).
5. **Persistence**: refresh the page while logged in — session should survive (localStorage).
6. **Test cancel flow**: book an appointment, open My Appointments, cancel it → card status updates to Cancelled without a page refresh.