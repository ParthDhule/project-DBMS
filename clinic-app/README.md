# Clinic Records Management System

A full-stack **Clinic Records Management System** built for a college DBMS project using plain **HTML, CSS, Vanilla JavaScript**, **Node.js + Express**, and **MySQL (`mysql2`)**.

---

## Features

- **Dashboard**: Displays total patients, total doctors, total appointments, and a SQL `GROUP BY` summary table of appointments per doctor (broken down by Scheduled, Completed, and Cancelled).
- **Full CRUD** for **Patients**, **Doctors**, and **Appointments**:
  - **Add**: Forms with client-side and server-side validation (required fields, valid phone, valid email, age between `0` and `120`).
  - **View**: Clean tables populated from MySQL via REST APIs. Appointments table uses a SQL `INNER JOIN` to display patient and doctor names.
  - **Update**: Every row has an **Edit** button that opens a pre-filled modal.
  - **Delete**: Every row has a **Delete** button with a confirmation prompt.
- **Search**: Live name-based search filter on Patients, Doctors, and Appointments.
- **Security**: All SQL queries use parameterized `?` placeholders via `mysql2` to prevent SQL injection.
- **Feedback**: Toast notifications for every success and error response.

---

## ER Diagram (Mermaid)

```mermaid
erDiagram
    PATIENTS ||--o{ APPOINTMENTS : "books"
    DOCTORS ||--o{ APPOINTMENTS : "attends"

    PATIENTS {
        int patient_id PK "AUTO_INCREMENT"
        varchar name "NOT NULL"
        int age "CHECK (0..120)"
        enum gender "Male, Female, Other"
        varchar phone "NOT NULL"
        varchar address "NOT NULL"
        timestamp created_at "DEFAULT CURRENT_TIMESTAMP"
    }

    DOCTORS {
        int doctor_id PK "AUTO_INCREMENT"
        varchar name "NOT NULL"
        varchar specialization "NOT NULL"
        varchar phone "NOT NULL"
        varchar email UK "NOT NULL, UNIQUE"
    }

    APPOINTMENTS {
        int appointment_id PK "AUTO_INCREMENT"
        int patient_id FK "ON DELETE CASCADE"
        int doctor_id FK "ON DELETE CASCADE"
        date appointment_date "NOT NULL"
        time appointment_time "NOT NULL"
        varchar reason "NOT NULL"
        enum status "Scheduled, Completed, Cancelled"
    }
```

---

## Database Tables & Normalization Justification (Up to 3NF)

### 1. `patients`
- **Columns**: `patient_id` (PK), `name`, `age`, `gender`, `phone`, `address`, `created_at`
- **1NF**: Every column holds atomic values (no repeating groups or multi-valued attributes) and `patient_id` uniquely identifies each row.
- **2NF**: Single-column primary key (`patient_id`), so there are no partial dependencies.
- **3NF**: All non-key attributes (`name`, `age`, `gender`, `phone`, `address`, `created_at`) depend directly on `patient_id` and not on each other (no transitive dependencies).

### 2. `doctors`
- **Columns**: `doctor_id` (PK), `name`, `specialization`, `phone`, `email` (UNIQUE)
- **1NF**: All fields are atomic and each row is uniquely identified by `doctor_id`.
- **2NF**: Single-column primary key (`doctor_id`), eliminating partial dependencies.
- **3NF**: Non-key attributes (`name`, `specialization`, `phone`, `email`) depend solely on `doctor_id`, with no transitive dependency between non-key attributes.

### 3. `appointments`
- **Columns**: `appointment_id` (PK), `patient_id` (FK -> `patients.patient_id`), `doctor_id` (FK -> `doctors.doctor_id`), `appointment_date`, `appointment_time`, `reason`, `status`
- **Foreign Key Rule**: Both foreign keys use `ON DELETE CASCADE` so removing a patient or doctor automatically cleans up their dependent appointments without leaving orphan rows.
- **1NF**: Atomic values per cell; unique primary key `appointment_id`.
- **2NF**: Single-column primary key (`appointment_id`), so every attribute depends on the full primary key.
- **3NF**: Patient details (`name`, `phone`, etc.) and doctor details (`name`, `specialization`, etc.) are **not** duplicated in `appointments`. Instead, only `patient_id` and `doctor_id` are stored and resolved at query time using a SQL `JOIN`. Thus, there are no transitive dependencies.

---

## Project Structure

```text
clinic-app/
├── server.js
├── db.js
├── routes/
│   ├── patients.js
│   ├── doctors.js
│   ├── appointments.js
│   ├── dashboard.js
│   └── validators.js
├── public/
│   ├── index.html
│   ├── patients.html
│   ├── doctors.html
│   ├── appointments.html
│   ├── css/
│   │   └── style.css
│   └── js/
│       ├── common.js
│       ├── dashboard.js
│       ├── patients.js
│       ├── doctors.js
│       └── appointments.js
├── database/
│   ├── schema.sql
│   └── seed.sql
├── .env.example
├── package.json
└── README.md
```

---

## Step-by-Step Setup Guide

### 1. Install Prerequisites
- **Node.js** (v18+ recommended): Download from [nodejs.org](https://nodejs.org/)
- **MySQL Server** (v8.0+ recommended): Download from [dev.mysql.com](https://dev.mysql.com/downloads/mysql/) (or use XAMPP / MySQL Workbench)

### 2. Create Database & Load Sample Data
Open your MySQL terminal (or MySQL Workbench) and run `schema.sql` followed by `seed.sql`:

```bash
mysql -u root -p < database/schema.sql
mysql -u root -p < database/seed.sql
```

*(In PowerShell on Windows, you can run `Get-Content database/schema.sql | mysql -u root -p` and `Get-Content database/seed.sql | mysql -u root -p`, or open both files in MySQL Workbench and execute them.)*

### 3. Configure Environment Variables
Copy `.env.example` to `.env` and update your MySQL credentials:

```env
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=clinic_db
```

### 4. Install Dependencies
Inside the `clinic-app` folder, run:

```bash
npm install
```

### 5. Start the Server
```bash
npm start
```

### 6. Open in Browser
Visit:

**http://localhost:3000**

---

## REST API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/dashboard/stats` | Total counts + `GROUP BY` appointments per doctor |
| `GET` | `/api/patients?search=` | List all patients (optional name filter) |
| `POST` | `/api/patients` | Add a new patient |
| `PUT` | `/api/patients/:id` | Update a patient |
| `DELETE` | `/api/patients/:id` | Delete a patient (cascades appointments) |
| `GET` | `/api/doctors?search=` | List all doctors (optional name filter) |
| `POST` | `/api/doctors` | Add a new doctor |
| `PUT` | `/api/doctors/:id` | Update a doctor |
| `DELETE` | `/api/doctors/:id` | Delete a doctor (cascades appointments) |
| `GET` | `/api/appointments?search=` | List appointments with `JOIN` (optional patient/doctor filter) |
| `POST` | `/api/appointments` | Schedule a new appointment |
| `PUT` | `/api/appointments/:id` | Update an appointment |
| `DELETE` | `/api/appointments/:id` | Delete an appointment |

