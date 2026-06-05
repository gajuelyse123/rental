# VRS - Vehicle Reservation and Rental System

VRS is a simple full-stack web application built with React, Tailwind CSS, Node.js, Express, MySQL, raw SQL, and express-session authentication.

The system is designed for a realistic vehicle rental workflow:

- customers create their own accounts
- customers view available vehicles
- customers reserve/rent vehicles
- customers choose their own return date while booking
- customers can cancel rentals that are not completed
- admins manage vehicles
- admins view customers who registered in the system
- admins view rental records and generate reports
- statuses are handled automatically by the system

---

## Tech Stack

### Frontend

- React Vite
- Tailwind CSS
- React Router
- Axios
- Lucide React icons

### Backend

- Node.js
- Express.js
- MySQL2
- Raw SQL queries
- bcrypt password hashing
- express-session authentication
- express-mysql-session session store

### Database

- MySQL
- Database name: `VRS`

---

## Main Business Logic

### Customer registration

A customer creates their own account. The system creates records in two tables:

1. `users` table for login information
2. `customers` table for customer profile information

The admin does not create customers manually.

### Admin account

The admin account is seeded in `database/schema.sql`.

Default login:

```txt
username: admin
password: admin123
```

The password is already hashed with bcrypt in the SQL seed.

---

## Database Tables

### users

Stores login accounts.

Important fields:

- `userId`
- `username`
- `password`
- `gender`
- `role`

Roles:

- `admin`
- `customer`

### customers

Stores full customer profile details.

Important fields:

- `customerId`
- `userId`
- `full_name`
- `national_ID`
- `phone`
- `email`
- `address`

`userId` connects the customer profile to the login account.

### vehicles

Stores rental vehicles.

Important fields:

- `vehicleId`
- `plate_number`
- `brand`
- `model`
- `year`
- `vehicle_type`
- `purchase_price`
- `status`

Vehicle statuses:

- `available`
- `unavailable`
- `maintenance`

Vehicle status is mostly automatic:

- `available` means no current or future rental is attached to the vehicle
- `unavailable` means the vehicle has a reserved or active rental
- `maintenance` is the only manual status an admin can use

### reservation_rentals

Stores customer vehicle rental/reservation records.

Important fields:

- `reserveId`
- `customerId`
- `vehicleId`
- `recordedBy`
- `reservation_date`
- `start_date`
- `end_date`
- `return_date`
- `reservation_status`
- `rental_fee`
- `rental_status`
- `cancelled_at`

`return_date` is set by the customer while booking. The admin does not set it from the report page.

---

## Automatic Status Logic

Statuses are not manually changed by the admin.

The backend recalculates statuses using dates and cancellation state.

### reservation_status

- `reserved`: rental start date has not arrived yet
- `in_use`: today is between start date and return date
- `completed`: return date has passed
- `cancelled`: customer cancelled the rental

### rental_status

- `waiting`: rental is reserved for a future date
- `in_progress`: rental is currently happening
- `completed`: return date has passed
- `cancelled`: customer cancelled the rental

### vehicle.status

- `available`: no active or future rental exists for the vehicle
- `unavailable`: the vehicle has a reserved or active rental
- `maintenance`: admin placed the vehicle under maintenance

The automatic status logic is located in:

```txt
backend/src/utils/statusSync.js
```

---

## Report

The admin report includes:

- customer fullname
- customer national ID
- customer phone number
- reservation date
- rental date
- rental end date
- reservation status
- return date
- rental fee
- rental status
- vehicle information

The report is read-only. The admin cannot edit statuses or return date from the report.

Export options:

- CSV export
- PDF export using browser print

---

## Folder Structure

```txt
VRS-autostatus/
├── database/
│   └── schema.sql
├── backend/
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── app.js
│       ├── server.js
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── routes/
│       └── utils/
└── frontend/
    ├── .env.example
    ├── package.json
    └── src/
        ├── components/
        ├── context/
        ├── pages/
        ├── services/
        ├── styles/
        └── utils/
```

---

## How To Run The Project

### 1. Import the database

Open MySQL Workbench or your MySQL terminal and run:

```txt
database/schema.sql
```

This creates the `VRS` database, tables, admin account, and sample vehicles.

---

### 2. Setup backend

```bash
cd backend
npm install
copy .env.example .env
npm run dev
```

On macOS/Linux use:

```bash
cp .env.example .env
```

Backend runs on:

```txt
http://localhost:5000
```

---

### 3. Setup frontend

Open a new terminal:

```bash
cd frontend
npm install
copy .env.example .env
npm run dev
```

On macOS/Linux use:

```bash
cp .env.example .env
```

Frontend runs on:

```txt
http://localhost:5173
```

---

## Important Routes

### Auth routes

```txt
POST /api/auth/register
POST /api/auth/login
GET  /api/auth/me
POST /api/auth/logout
```

### Vehicle routes

```txt
GET    /api/vehicles/available
GET    /api/vehicles
POST   /api/vehicles
PUT    /api/vehicles/:id
DELETE /api/vehicles/:id
```

### Rental routes

```txt
POST /api/rentals
GET  /api/rentals/my
PUT  /api/rentals/my/:id/cancel
GET  /api/rentals/admin
GET  /api/rentals/admin/report
GET  /api/rentals/admin/stats
```

### Customer routes

```txt
GET /api/customers
```

---

## Notes For Developers

- All backend database operations use raw SQL.
- Passwords are hashed with bcrypt.
- Login state is stored using express-session.
- React components are separated into reusable files.
- Frontend API calls are centralized in `frontend/src/services/api.js`.
- Route protection is handled by `ProtectedRoute.jsx`.
- Admin pages and customer pages are separated.
- The UI is intentionally simple, clean, and believable for a school project.

