# Special Hospital — Open-Source Hospital & Clinic Management System

<p align="center">
  <img src="https://img.shields.io/badge/Status-Active%20Development-brightgreen" alt="Status" />
  <img src="https://img.shields.io/badge/License-MIT-blue.svg" alt="License: MIT" />
  <img src="https://img.shields.io/badge/Frontend-React%2019%20%7C%20Vite%20%7C%20TypeScript-61DAFB?logo=react" alt="React 19" />
  <img src="https://img.shields.io/badge/Backend-Node.js%20%7C%20Express%205%20%7C%20TypeScript-339933?logo=nodedotjs" alt="Node Express" />
  <img src="https://img.shields.io/badge/Database-MongoDB%20%7C%20Mongoose%209-47A248?logo=mongodb" alt="MongoDB" />
  <img src="https://img.shields.io/badge/Styling-Tailwind%20CSS-38B2AC?logo=tailwindcss" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/PRs-Welcome-brightgreen" alt="PRs Welcome" />
</p>

<p align="center">
  <strong>A modern, enterprise-ready, open-source Hospital and Clinic Management Platform (HMS / EHR) built with TypeScript, React 19, Node.js, Express, and MongoDB.</strong>
</p>

<p align="center">
  <strong>Live demo:</strong> <a href="https://hospital-management-system-phi-three.vercel.app/">hospital-management-system-phi-three.vercel.app</a>
</p>

<p align="center">
  <a href="#key-features">Key Features</a> •
  <a href="#system-architecture--file-flow">Architecture & Flow</a> •
  <a href="#tech-stack">Tech Stack</a> •
  <a href="#directory-structure">Directory Structure</a> •
  <a href="#getting-started">Getting Started</a> •
  <a href="#api-reference">API Reference</a> •
  <a href="#contributing">Contributing</a> •
  <a href="#license">License</a>
</p>

---

## 📌 Overview

**Special Hospital** is a full-stack, open-source clinic and hospital management solution engineered to streamline healthcare operations. It delivers a self-service public appointment booking engine along with dedicated, role-protected dashboards for **Administrators**, **Doctors**, **Receptionists**, and **Pharmacists**.

Designed to handle real-world clinical traffic, Special Hospital includes an advanced **slot-locking engine** that eliminates race conditions and double bookings during concurrent appointment scheduling.

---

## 🚀 Key Features

### 1. 🌐 Public Patient Booking Engine (`/book/*`)
* **5-Stage Progressive Booking Wizard**:
  1. **Hospital Selection**: Multi-center / multi-branch support with city and location filters.
  2. **Doctor Discovery**: Filter by specialty, consultation fees, and profile.
  3. **Consultation Mode**: In-clinic visit or virtual/online consultation.
  4. **Live Slot Selection with Locking**: Temporary concurrency lock (`SlotLock`) prevents duplicate selections while the patient completes payment.
  5. **Confirmation & Receipt**: Automated appointment token generation and digital booking receipt.

### 2. 🔐 Role-Based Portals (RBAC)
* **Administrator Portal (`/admin`)**:
  * Multi-hospital and branch onboarding.
  * Staff user management (Doctors, Receptionists, Pharmacists, Admins) with secure credential provisioning.
  * Real-time slot management (create, open, close, and configure doctor schedule windows).
  * Lead pipeline tracking and system-wide clinic analytics.
  * Metadata management (diseases, symptoms, treatments, departments).
* **Doctor Portal (`/doctor`)**:
  * Daily appointment queue and patient check-in timeline.
  * Comprehensive Electronic Health Records (EHR) and past patient medical history.
  * Clinical consultation documentation: Chief complaints, diagnosis, vitals, and structured digital prescription generation.
  * Follow-up scheduler and patient search registry.
* **Receptionist Portal (`/receptionist`)**:
  * Front-desk walk-in appointment scheduling and patient check-ins.
  * Real-time doctor availability and queue monitoring.
  * Rapid patient search and registration.
* **Pharmacist Portal (`/pharmacist`)**:
  * Prescription fulfillment queue linked directly to doctor visits.
  * Medicine dispensation tracker with stock adjustments.
  * Drug inventory management, catalog updates, and bulk price/stock updates.

### 3. ⚡ Concurrency & Slot Locking Mechanism
* Avoids double-booking using a stateful slot-window and temporary lock collection.
* Automated background cleanup job (`releaseLocksJob.ts`) that safely purges expired locks after timeout windows.

---

## 🛠 Tech Stack

### Frontend
| Technology | Description |
|---|---|
| **React 19** | Modern UI framework with hooks and functional architecture |
| **Vite 7** | Next-generation frontend tooling and fast HMR bundler |
| **TypeScript 5.9** | Static type checking and strict interface safety |
| **Tailwind CSS 4** | Utility-first responsive design framework |
| **Radix UI** | Accessible, unstyled UI primitives (Dialog, Tabs, Accordion, Popover, Select, Avatar) |
| **React Hook Form + Zod** | Form validation with schema declaration |
| **React Router v7** | Client-side routing with role-based protected routes |
| **Lucide React** | Consistent, modern vector iconography |
| **Axios** | HTTP client with credential support and fallback mock toggles |
| **React Hot Toast** | Lightweight toast notifications |

### Backend
| Technology | Description |
|---|---|
| **Node.js** | Server runtime environment |
| **Express 5** | RESTful API server framework |
| **TypeScript** | Type-safe controllers, services, and middlewares |
| **MongoDB & Mongoose 9** | NoSQL document database with typed schemas |
| **JWT (jsonwebtoken)** | Secure authentication tokens |
| **BcryptJS** | Salted cryptographic password hashing |
| **Cookie-Parser & CORS** | Cookie-based session storage and origin control |
| **NanoID / UUID** | Unique reference and token generation |

### Utility & Database Seeding
| Tool | Description |
|---|---|
| **`pmsSeed.ts`** | Seed script that rebuilds every collection with linked demo data (`backend/src/scripts/pmsSeed.ts`) |
| **`pmsSeed/` JSON** | Extended JSON export of the same data for `mongoimport` / MongoDB Compass (`backend/pmsSeed/`) |

---

## 🔄 System Architecture & Data Flow

```mermaid
flowchart TD
    subgraph Public["Public Access"]
        P[Patient] -->|Visits /book| W[Booking Wizard]
        W -->|1. Select Hospital & Doctor| API_H[Hospital & Doctor API]
        W -->|2. Select Slot & Place Temporary Lock| SL[Slot Lock Engine]
        W -->|3. Confirm & Pay| BK[Booking Controller]
    end

    subgraph Core["Core Backend Engine (Express 5 + MongoDB)"]
        SL -->|TTL Lock Window| M_LOCK[(SlotLocks Collection)]
        BK -->|Creates| APPT[(Appointments Collection)]
        BK -->|Creates/Updates| PAT[(Patients Collection)]
        
        CRON[Background Lock Release Job] -.->|Purges Expired Locks| M_LOCK
    end

    subgraph Staff["Authenticated Portals (RBAC Protected)"]
        REC[Receptionist] -->|Check-in & Walk-ins| APPT
        DOC[Doctor] -->|Consultation & Diagnosis| VIS[(Visits / EHR Collection)]
        DOC -->|Generate Prescription| RX[(Medicines / Dispense Order)]
        PHARM[Pharmacist] -->|Dispense & Inventory Deduct| RX
        ADMIN[Admin] -->|Manage Users, Slots, Hospitals| CORE_MGMT[System Management API]
    end
```

---

## 📁 Directory Structure

```text
├── backend/                       # Node.js + Express 5 Backend
│   ├── src/
│   │   ├── config/                # Environment variables, constants & MongoDB connection
│   │   │   ├── constants.ts
│   │   │   ├── db.ts              # Mongoose connection logic
│   │   │   └── env.ts             # Process env validation & defaults
│   │   ├── controllers/           # HTTP Request & Response handlers
│   │   │   ├── analyticsController.ts
│   │   │   ├── appointmentController.ts
│   │   │   ├── bookingController.ts
│   │   │   ├── hospitalController.ts
│   │   │   ├── leadController.ts
│   │   │   ├── metadataController.ts
│   │   │   ├── patientController.ts
│   │   │   ├── pharmacistController.ts
│   │   │   ├── slotController.ts
│   │   │   ├── userController.ts
│   │   │   └── visitController.ts
│   │   ├── jobs/                  # Background worker tasks
│   │   │   └── releaseLocksJob.ts # Auto-release expired slot locks
│   │   ├── middlewares/           # Authentication, RBAC & error handling
│   │   │   ├── authMiddleware.ts  # JWT verification
│   │   │   ├── roleMiddleware.ts  # Role guard (admin, doctor, etc.)
│   │   │   ├── rateLimiter.ts
│   │   │   ├── validateBody.ts
│   │   │   └── errorMiddleware.ts
│   │   ├── models/                # Mongoose Schema Definitions
│   │   │   ├── Appointment.ts
│   │   │   ├── Hospital.ts
│   │   │   ├── Lead.ts
│   │   │   ├── Medicine.ts
│   │   │   ├── Metadata.ts
│   │   │   ├── Patient.ts
│   │   │   ├── SlotLock.ts
│   │   │   ├── SlotWindow.ts
│   │   │   ├── Token.ts
│   │   │   ├── User.ts
│   │   │   └── Visit.ts
│   │   ├── routes/                # Modular Express Route Definitions
│   │   │   ├── analyticsRoutes.ts
│   │   │   ├── appointmentRoutes.ts
│   │   │   ├── bookingRoutes.ts
│   │   │   ├── hospitalRoutes.ts
│   │   │   ├── leadRoutes.ts
│   │   │   ├── metadataRoutes.ts
│   │   │   ├── patientRoutes.ts
│   │   │   ├── pharmacistRoutes.ts
│   │   │   ├── slotRoutes.ts
│   │   │   ├── userRoutes.ts
│   │   │   └── visitRoutes.ts
│   │   ├── services/              # Pure Business Logic Layer
│   │   ├── utils/                 # Password hashing, JWT, time helpers, nanoid
│   │   ├── app.ts                 # Express application instantiation & route mounts
│   │   └── server.ts              # Server lifecycle entry point
│   │   ├── scripts/pmsSeed.ts     # Demo data seed (npm run seed)
│   ├── pmsSeed/                   # Seed data as JSON, one file per collection
│   ├── package.json
│   └── tsconfig.json
│
├── src/                           # React 19 Frontend
│   ├── components/                # Reusable UI & Layout components
│   │   ├── auth/                  # ProtectedRoute & Auth Guards
│   │   └── ui/                    # Radix & Tailwind UI primitives
│   ├── context/                   # React Context (AuthContext, etc.)
│   ├── pages/                     # Role-based dashboard interfaces
│   │   ├── admin/                 # Administrator dashboards & management tabs
│   │   ├── auth/                  # Login & Signup pages
│   │   ├── doctor/                # Doctor consultation, history & visits
│   │   ├── pharmacist/            # Medicine stock, dispensation & updates
│   │   └── receptionist/          # Appointments desk & check-in
│   ├── patientBookingApp/         # Self-contained public booking wizard
│   │   ├── BookingApp.tsx
│   │   └── components/            # Step-by-step wizard components
│   ├── routes/                    # Frontend client routes (AppRoutes.tsx)
│   ├── services/                  # Axios API connectors & fallback mock datasets
│   ├── App.tsx                    # React root component with routing & toast providers
│   └── main.tsx                   # DOM mounting point
│
├── vercel.json                    # SPA fallback + /api proxy to the Render backend
├── SECURITY.md                    # Security model and deployment checklist
├── index.html                     # HTML root template
├── package.json                   # Frontend dependencies
├── tailwind.config.js             # Tailwind CSS configuration
└── vite.config.ts                 # Vite setup
```

---

## 🚦 Getting Started

### Prerequisites
* **Node.js**: v18.0.0 or higher (v20+ recommended)
* **npm** or **pnpm** / **yarn**
* **MongoDB**: Local MongoDB instance or MongoDB Atlas cluster URI

---

### 1. Clone the Repository
```bash
git clone https://github.com/sagarsinha668/Hospital-Management-System.git
cd Hospital-Management-System
```

---

### 2. Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   npm install
   ```

2. Create an environment file `.env` in the `backend/` folder:
   ```env
   # Server Port
   PORT=3000
   NODE_ENV=development

   # Database Connection
   MONGODB_URI=mongodb://localhost:27017/openhms

   # Authentication Secret
   JWT_SECRET=your_super_secret_jwt_key_here
   JWT_EXPIRES_IN=24h
   ```

3. Start the backend in development mode:
   ```bash
   npm run dev
   ```
   The backend API will be available at: `http://localhost:3000`

---

### 3. Frontend Setup

1. Open a new terminal and navigate to the project root:
   ```bash
   cd ..
   npm install
   ```

2. Create an environment file `.env` in the root folder:
   ```env
   VITE_API_URL=http://localhost:3000/api
   ```

3. Launch the Vite development server:
   ```bash
   npm run dev
   ```
   Open your browser at `http://localhost:5173`.

---

### 4. Seeding Demo Data

`backend/src/scripts/pmsSeed.ts` rebuilds every collection with linked data (hospitals, users, doctors, medicines, metadata, patients, slots, appointments, visits, tokens, leads) and validates each document against the same Mongoose schemas the API uses. Dates are relative to the day it runs, so the receptionist, doctor and pharmacist queues all have entries for "today". Re-run it to refresh the demo.

**Option A: seed script (recommended)**

```bash
cd backend

# Check every document against the schemas (no database needed)
SEED_ADMIN_EMAIL=admin@example.com SEED_ADMIN_PASSWORD=x SEED_STAFF_PASSWORD=y npm run seed -- --dry-run

# Wipe and seed the database (destructive)
MONGODB_URI="<your connection string>" \
SEED_ADMIN_EMAIL="<admin email>" SEED_ADMIN_PASSWORD="<admin password>" \
SEED_STAFF_PASSWORD="<password for doctor, reception and pharmacy accounts>" \
npm run seed -- --confirm-reset
```

> [!TIP]
> `querySrv ECONNREFUSED _mongodb._tcp...mongodb.net` means your network's DNS refused the SRV lookup that `mongodb+srv://` needs. Atlas IP access is not the cause. Add `DNS_SERVERS=8.8.8.8,1.1.1.1` to `backend/.env` (local only) and run again.

Accounts created: your admin, `manager@hms.demo` / `manager@123` (public demo manager: full doctor, reception and pharmacy access, admin view-only), `reception@hms.demo`, `pharmacy@hms.demo` and 10 doctors (`<first>.<last>@hms.demo`).

**Option A2: run the seed on GitHub** (no local setup, works when your network blocks Atlas)

Add repository secrets `MONGODB_URI`, `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`, `SEED_STAFF_PASSWORD` (Settings → Secrets and variables → Actions), then open **Actions → Seed demo database → Run workflow** and type `RESET`. The same workflow also runs **every night at 02:47 IST**, so changes made by demo visitors are wiped and the demo always has "today" data. Remove the `schedule:` block in `.github/workflows/seed-demo.yml` to stop it.

**Option B: import the JSON in `backend/pmsSeed/`**

The files are Extended JSON arrays (one per collection). They contain no admin account, and staff accounts have an unusable random password: keep your existing admin and set staff passwords from the admin panel. Their dates are fixed to the day they were exported; regenerate with `npm run seed -- --export pmsSeed`.

```bash
cd backend/pmsSeed
for c in hospitals medicines metadatas patients slotwindows appointments visits tokens leads; do
  mongoimport --uri "$MONGODB_URI" --collection "$c" --file "$c.json" --jsonArray --drop
done
# users: upsert by email so your admin account is kept
mongoimport --uri "$MONGODB_URI" --collection users --file users.json --jsonArray --mode=upsert --upsertFields=email
```

In MongoDB Compass you can instead open each collection, choose **Add Data → Import JSON**, and select the matching file.

Demo booking link: `/book?leadId=65d000000000000000000001`, or start fresh at `/book/start`.

---

## 📡 API Reference Overview

All endpoints live under `/api`. In production the frontend calls them on its own origin (`https://hospital-management-system-phi-three.vercel.app/api/...`) and Vercel forwards them to the Render backend. Managers can fully use the doctor, reception and pharmacy endpoints; on admin-only endpoints they can read but every write is refused.

| Endpoint | Access | Description |
|---|---|---|
| `POST /api/users/login` / `POST /api/users/logout` | Public | Sign in (sets an HTTP-only JWT cookie) / sign out |
| `GET /api/users/me` | Logged in | Current user and roles |
| `GET, POST /api/users`, `PUT /api/users/:userId`, `POST /api/users/:userId/change-password` | Admin | Staff management |
| `GET /api/hospitals` | Public | List hospitals |
| `POST /api/hospitals`, `PUT /api/hospitals/:hospitalId` | Admin | Create / update a hospital |
| `POST /api/slots`, `GET /api/slots/hospital/:hospitalId`, `DELETE /api/slots/:slotId` | Admin | Generate and manage slot windows |
| `GET /api/public/booking/slots/:hospitalId` | Public | Available slots for booking |
| `POST /api/public/booking/slots/lock`, `POST /api/public/booking/confirm` | Public | Lock a slot, then confirm the booking |
| `POST /api/leads` | Public | Create a lead (see Lead Generation API below) |
| `GET /api/leads/:id`, `PATCH /api/leads/:id/status` | Public | Used by the booking flow |
| `GET /api/leads/analysis/unconverted` | Admin | Missed leads |
| `GET /api/appointments/today`, `PATCH /api/appointments/:appointmentId/check-in` | Receptionist, Admin | Front desk |
| `GET /api/appointments/admin/all`, `/admin/analysis` | Admin | Upcoming appointments and analysis |
| `GET /api/patients/:patientId`, `POST /api/patients` | Receptionist, Admin | Patient lookup and registration |
| `POST /api/visits`, `POST /api/visits/offline` | Receptionist, Admin | Check in a booked or walk-in patient |
| `GET /api/visits/today`, `/search`, `PUT /api/visits/:visitId` | Doctor, Admin | Doctor queue and consultation notes |
| `GET /api/pharmacist/medicines`, `POST /api/pharmacist/give-medicine` | Pharmacist, Admin | Inventory and dispensing |
| `GET /api/metadata`, `PATCH /api/metadata` | Public read, Admin write | Diseases, treatments, symptoms, medicines lists |
| `GET /api/analytics/hospitals`, `/diseases`, `/treatments` | Admin | Analytics |

---

## 📈 Lead Generation API

For external systems (website forms, ad landing pages, CRMs) that send patient enquiries into the system.

### Create a lead

- **Endpoint**: `POST https://hospital-management-system-phi-three.vercel.app/api/leads`
- **Content-Type**: `application/json`
- **Auth**: none

| Field | Type | Description | Required |
| :--- | :--- | :--- | :--- |
| `name` | `string` | Full name | Yes |
| `email` | `string` | Email address | Yes |
| `phoneNumber` | `string` | Contact phone number | Yes |
| `city` | `string` | City of residence | Yes |
| `healthIssue` | `string` | Short description of the health concern | Yes |

```bash
curl -X POST https://hospital-management-system-phi-three.vercel.app/api/leads \
  -H "Content-Type: application/json" \
  -d '{"name":"Amit Sharma","email":"amit.sharma@example.com","phoneNumber":"9876543210","city":"Lucknow","healthIssue":"Chronic Lower Back Pain"}'
```

**Success** (`201 Created`):

```json
{ "_id": "64f1a2b3c4d5e6f7a8b9c0d1" }
```

A missing field returns `400` with `{ "message": "..." }`.

Patients without a link can start at **`/book/start`**: a short form (name, mobile, email, health concern, optional city) that creates the lead and continues straight into the booking wizard. Visiting `/book` without a `leadId` redirects there.

> [!IMPORTANT]
> Use the returned `_id` to build the patient's personal booking link:
> `https://hospital-management-system-phi-three.vercel.app/book?leadId=64f1a2b3c4d5e6f7a8b9c0d1`
>
> Opening `/api/leads` in a browser shows `Cannot GET /api/leads`. That is expected: the endpoint only accepts `POST`.

---

## ☁️ Deployment

| Part | Platform | Settings |
|---|---|---|
| Frontend | Vercel ([live](https://hospital-management-system-phi-three.vercel.app/)) | Preset **Vite**, root `./`, output `dist`. Env: `VITE_API_URL=/api`. `vercel.json` serves `index.html` for client routes and proxies `/api/*` to Render, so the auth cookie stays first-party. |
| Backend | Render (`https://hospital-management-system-hqnw.onrender.com`) | Root `backend/`, build `npm ci --include=dev && npm run build`, start `npm start`. Env: `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`. Optional `APP_TIMEZONE` (default `Asia/Kolkata`): slot times and "today" are computed in this zone. |
| Database | MongoDB Atlas | Network Access must allow Render (free Render instances have no fixed IP, so `0.0.0.0/0`). |

**Cold starts:** free Render services sleep after 15 minutes without requests and take about a minute to wake. The frontend polls `/api/health` on load; if the API does not answer within 2 seconds it shows a "server is starting" screen with a noughts-and-crosses game, and continues automatically once the API is up (`src/components/common/ServerWakeGate.tsx`).

If you change the Render URL, update the `/api` rewrite in `vercel.json`. `VITE_API_URL` is read at build time, so redeploy after changing it.

---|---|---|
| `POST /api/users/login` | Public | Authenticates user and issues HTTP-only JWT cookie |
| `POST /api/users/register` | Public / Admin | Registers new staff or user credentials |
| `GET /api/users` | Admin | Fetches paginated staff users |
| `GET /api/hospitals` | Public / Authenticated | Lists all registered hospitals/clinics |
| `POST /api/hospitals` | Admin | Registers a new clinic or hospital branch |
| `GET /api/slots` | Public / Authenticated | Retrieves available time slots for doctors |
| `POST /api/slots` | Admin / Doctor | Configures and generates doctor time-slot windows |
| `POST /api/public/booking` | Public | Patient booking endpoint with slot-lock validation |
| `GET /api/patients` | Doctor / Receptionist | Retrieves patient records and history |
| `POST /api/patients` | Doctor / Receptionist | Creates a new patient profile |
| `GET /api/visits` | Doctor / Admin | Electronic health records and consultation logs |
| `POST /api/visits` | Doctor | Records a patient visit, diagnosis, and prescription |
| `GET /api/pharmacist/medicines` | Pharmacist / Admin | Fetches medicine inventory |
| `PUT /api/pharmacist/dispense` | Pharmacist | Marks prescriptions as fulfilled and updates stock |
| `GET /api/analytics` | Admin | Clinic performance metrics and appointment statistics |

---

## 🔒 Security & Best Practices

See [`SECURITY.md`](SECURITY.md) for the full security model, known limitations and the deployment checklist.

* **HTTP-Only Cookies**: Prevents client-side script access to JWT tokens, mitigating XSS attacks.
* **Role-Based Guards**: Every private endpoint is validated through `authMiddleware` and `roleMiddleware`.
* **Atomic Slot Reservation**: Concurrency control prevents slot collision in high-demand environments.
* **Input Sanitization**: Request payloads are validated before reaching the service layer.

---

## 🤝 Contributing

Contributions make the open-source community an incredible place to learn, inspire, and create. Any contributions you make are **greatly appreciated**.

1. Fork the Project.
2. Create your Feature Branch:
   ```bash
   git checkout -b feature/AmazingFeature
   ```
3. Commit your Changes:
   ```bash
   git commit -m 'Add some AmazingFeature'
   ```
4. Push to the Branch:
   ```bash
   git push origin feature/AmazingFeature
   ```
5. Open a **Pull Request**.

---

## 📜 License

Distributed under the **MIT License**. See [`LICENSE`](LICENSE) for details. © 2026 Sagar Sinha.
