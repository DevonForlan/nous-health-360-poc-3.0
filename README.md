# Nous Health 360 POC 3.0

Nous Health 360 POC 3.0 is a WP1 simulated HIS/EMR environment for demonstrating a patient 360 view, clinical data lookup, and physician-side data entry workflows.

## Features

- Simulated HIS patient search and patient profile workspace
- Patient overview, encounters, diagnoses, lab results, medications, SOAP notes, appointments, and timeline
- Multiple demo patients with synthetic clinical histories
- Physician data-entry workspace
  - Add encounter records
  - Add SOAP clinical notes
  - Add lab or vital-sign observations
  - Add medications
  - Add appointments
- Newly entered data is persisted to PostgreSQL and added to the patient timeline
- Functional HIS-style left navigation
  - `01 Work Home`: workload summary, patient list, and quick links
  - `02 Patient Search`: patient 360 profile and detailed tabs
  - `03 Outpatient Workflow`: physician entry forms
  - `04 Medical Record Management`: SOAP notes, diagnoses, and timeline
  - `05 Lab Results`: lab list and abnormal-result alerts
  - `06 Medication Management`: medication list and medication status
  - `07 Appointment Management`: appointment list and appointment alerts

## Architecture

```text
React/Vite frontend
  -> Nginx /api proxy
  -> FastAPI backend
  -> PostgreSQL
```

## Default Ports

The host ports intentionally avoid common development defaults such as `3000`, `8000`, and `5432`.

```text
Frontend UI: http://localhost:13080
Backend API: http://localhost:18080
PostgreSQL:  localhost:15432
```

Internal container ports remain standard:

```text
frontend nginx: 80
backend api:    8000
postgres:       5432
```

## Run Locally

```powershell
docker compose up -d --build
```

Open the application:

```text
http://localhost:13080
```

Open Swagger:

```text
http://localhost:18080/docs
```

Example API endpoints:

```text
GET http://localhost:13080/api/patients
GET http://localhost:18080/api/patients/P000001/medical-record
```

## Demo Patients

```text
P000001 / Wang Xiaomei / Type 2 diabetes
P000002 / Lin Zhiming / Hypertension and hyperlipidemia
P000003 / Chen Yating / Iron-deficiency anemia
P000004 / Zhang Guohua / Chronic kidney disease
```

All demo data is synthetic and intended for POC demonstration only.

## DBeaver Connection

```text
Host: localhost
Port: 15432
Database: nous_health
Username: nous_user
Password: change_me
```

## Custom Ports

Copy `.env.example` to `.env`, then edit the host ports:

```text
FRONTEND_HOST_PORT=13080
BACKEND_HOST_PORT=18080
POSTGRES_HOST_PORT=15432
```

For example, to expose the frontend on `23080`:

```text
FRONTEND_HOST_PORT=23080
```

Restart after changing ports:

```powershell
docker compose down
docker compose up -d --build
```

## Reset the Database

To recreate the database and reapply `database/init.sql` and `database/seed.sql`:

```powershell
docker compose down -v
docker compose up -d --build
```

To re-run only the seed script against the current database:

```powershell
cmd /c "docker compose exec -T db psql -U nous_user -d nous_health < database\seed.sql"
```

## Stop

```powershell
docker compose down
```

## GitHub

Repository:

```text
https://github.com/DevonForlan/nous-health-360-poc-3.0
```
