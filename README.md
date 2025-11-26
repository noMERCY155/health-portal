# Health Portal · Modern Hospital Command Center

Health Portal is a Next.js 15 application that unifies public hospital pages, patient-facing tools, and an administrator dashboard. Patients can discover specialists from hospitals across the country, request visits, track prescriptions via tabbed dashboards, and call ambulances from any device. Administrators onboard doctors (with hospital/location metadata), triage appointments with filters, and assign prescriptions through QR codes that pharmacies can honor instantly. Quick sign-in buttons support demo credentials for fast validations.

## Table of Contents
- Highlights
- Architecture
- Setup
- Environment Variables
- Available Scripts
- Feature Breakdown
  - Public Experience
  - Patient Toolkit
  - Admin Dashboard
  - Prescription Sharing
- API Surface
- Data Models
- Manual Test Playbook
- Project Structure
- Contributing

## Highlights
- **Next.js App Router + React 19 + TypeScript** for hybrid rendering and strong typing
- **MongoDB + Mongoose** models for users, doctors, appointments, and prescriptions
- **NextAuth (credentials provider)** with JWT sessions and role-based access control
- **Tailwind CSS 4** responsive design optimized for mobile/desktop
- **QR-coded prescriptions** viewable via public share links for pharmacies
- **Doctor filters and booking workflow** for patients, plus admin-specific dashboards

## Architecture
| Layer        | Tooling / Approach                              | Notes                                               |
|--------------|--------------------------------------------------|-----------------------------------------------------|
| Frontend     | Next.js 15, React Server Components             | Mixed server/client rendering with streaming        |
| Styling      | Tailwind CSS 4                                  | Utility-first styling with responsive helpers       |
| Auth         | NextAuth credentials provider                   | JWT session strategy, role claims in tokens         |
| Database     | MongoDB + Mongoose                              | Schemas for User, Profile, DoctorProfile, Appointment, Prescription |
| Hosting      | Vercel                                           | Compatible with serverless API routes               |

## Setup
### Prerequisites
- Node.js 22.x
- MongoDB Atlas cluster or local MongoDB instance
- npm (ships with Node)

### Installation
```
git clone <repo-url>
cd health-portal
npm install
```

### Development Server
```
npm run dev
```
Visit `http://localhost:3000`.

## Environment Variables
Create a `.env.local` file at the project root:
```
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>/<db>
NEXTAUTH_SECRET=generate-a-long-random-string
NEXTAUTH_URL=http://localhost:3000
NEXT_PUBLIC_AMBULANCE_NUMBER=999
```
- `NEXT_PUBLIC_AMBULANCE_NUMBER` configures the tel link on the Ambulance page.
- Seed an admin user manually (insert into `users` with `role: "admin"` and bcrypt-hashed password).

## Available Scripts
| Command        | Description                                    |
|----------------|------------------------------------------------|
| `npm run dev`  | Run the app in development mode                |
| `npm run build`| Generate optimized production build            |
| `npm run start`| Run the production build locally               |
| `npm run lint` | Execute linting and type checks                |

## Feature Breakdown
### Public Experience

- **Homepage**: live stats, nationwide coverage messaging, service highlights, quick sign-in CTA, featured doctors with hospital/location, testimonials, and partner grid.
- **Ambulance**: emergency guidance with one-tap tel link for the configured hotline.
- **Doctors**: search + filters (specialization, experience, fee) with appointment booking modal; doctors display hospital name and location.
- **Profile**: tabbed layout (“Profile” and “Prescriptions”) mirroring the dashboard experience; prescriptions preserved with formatted instructions.

### Patient Toolkit

- Credential signup default role: `patient`.
- Booking modal ensures valid date/time, sends request to `/api/appointments`.
- Profile fetches `/api/profile` in the main tab; `/profile/prescriptions` pulls QR-coded history via `/api/prescriptions`.
- Session-based redirects bring newly signed in patients straight to `/profile`.
- Quick sign-in buttons (patient/admin) can be configured with demo credentials for rapid exploration.

### Admin Dashboard

- Dashboard layout enforces admin role and provides nav tabs:
  - `/dashboard/doctors`: add doctors, capture hospital name/location, manage active state, view directory.
  - `/dashboard/appointments`: monitor visits, filter by doctor, assign prescriptions (auto-complete on assignment), cancel visits.
- Each sub-route uses a dedicated client component for responsive, real-time interactions.

### Prescription Sharing

- Admins assign prescriptions via modal; data stored in `Prescription` model.
- Patients view assigned prescriptions via `/profile/prescriptions` and share QR codes.
- `/api/public/prescriptions/[id]` returns shareable JSON; `/prescriptions/[id]` renders a public read-only view (no auth required).
- Serverless lambdas import necessary Mongoose models for schema registration before execution.

## API Surface
| Route | Method | Role | Description |
|-------|--------|------|-------------|
| `/api/auth/[...nextauth]` | `POST` | All | NextAuth handlers |
| `/api/auth/signup` | `POST` | Public | Create patient account |
| `/api/profile` | `GET/PUT` | Authenticated | Fetch/update profile + doctor profile |
| `/api/doctors` | `GET` | All | List doctors (admins include inactive) |
| `/api/doctors` | `POST` | Admin | Create doctor user and profile |
| `/api/doctors/[id]` | `PATCH/DELETE` | Admin | Update or deactivate doctor |
| `/api/appointments` | `GET` | Authenticated | List appointments scoped by role |
| `/api/appointments` | `POST` | Patient/Admin | Book appointment |
| `/api/appointments/[id]` | `PATCH` | Admin | Update status / assign prescription |
| `/api/prescriptions` | `GET` | Authenticated | Retrieve prescriptions for role |
| `/api/public/prescriptions/[id]` | `GET` | Public | Shareable prescription JSON |

## Data Models
- **User**: name, email, password hash, role, active flag
- **Profile**: patient contact info, blood group, medical notes
- **DoctorProfile**: specialization, qualifications, experience, consultation fee, active/verified flags
- **Appointment**: patient/doctor refs, scheduled datetime, normalized date/time slot, status, notes
- **Prescription**: appointment ref, instructions, doctor/patient refs

## Manual Test Playbook
1. **Auth**
   - Sign up as patient → confirm redirect to profile.
   - Sign in as admin (seeded user) → redirect to `/dashboard/doctors`.
   - Use quick sign-in buttons (with configured demo credentials) to validate flows.
2. **Public navigation**
   - Load Home, Doctors, Ambulance pages without signing in.
   - Verify ambulance tel link triggers dialer.
3. **Booking Flow**
   - Patient searches for doctors, applies filters, books appointment.
   - Confirm appointment appears on admin appointments tab.
4. **Admin actions**
   - Add doctor; doctor appears in directory & public page with location.
   - Filter appointments by doctor; assign prescription (marks appointment completed automatically) and cancel visits as needed.
5. **Prescription sharing**
   - Patient prescriptions tab displays new prescription with formatting.
   - Scan QR or open share link → `/prescriptions/[id]` renders read-only view.

## Project Structure
```
src/
├─ app/
│  ├─ api/
│  │  ├─ auth/…           # NextAuth + signup routes
│  │  ├─ appointments/…   # Appointment CRUD
│  │  ├─ doctors/…        # Doctor CRUD
│  │  ├─ prescriptions/…  # Prescription listing
│  │  └─ public/…         # Public share endpoints
│  ├─ ambulance/
│  ├─ auth/
│  ├─ dashboard/
│  │  ├─ layout.tsx        # Admin guard + tab navigation
│  │  ├─ DashboardNav.tsx  # Client nav component
│  │  ├─ doctors/          # Doctors management route
│  │  └─ appointments/     # Appointments management route
│  ├─ profile/
│  │  ├─ layout.tsx        # Patient guard + tab navigation
│  │  ├─ ProfileNav.tsx    # Client nav component for profile tabs
│  │  └─ prescriptions/    # Prescription history tab
│  ├─ doctors/             # Public doctor directory + booking
│  └─ page.tsx             # Home page
├─ assets/
├─ components/
├─ lib/
├─ models/
└─ types/
```

## Contributing
1. Fork the repo and create a feature branch.
2. Update docs/tests if needed.
3. Run `npm run lint` and `npm run build`.
4. Open a PR with screenshots or reproduction steps.

Need help or found a bug? Open an issue or start a discussion—feedback is always welcome!
