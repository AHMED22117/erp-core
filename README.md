# Enterprise Hub ERP

A full-stack ERP starter with a Django REST API and a React dashboard. It includes employee and department management, inventory, customer records, role-based access, JWT authentication, and a summary report.

## Requirements

- Python 3.11 or newer
- Node.js 18 or newer (for the React dashboard)
- PostgreSQL only if you choose it instead of the default SQLite development database

## Run the backend on Windows

From the repository root:

```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
python manage.py makemigrations
python manage.py migrate
python manage.py seed_data      # Seeds demo users, departments, inventory, and customers
python manage.py runserver
```

### Pre-configured Demo Accounts:
- **Admin**: `username: admin` | `password: admin123` (Full read, write, update, delete)
- **Manager**: `username: manager` | `password: manager123` (Read, write, update)
- **Staff**: `username: staff` | `password: staff123` (Read-only)

The backend uses SQLite by default, so PostgreSQL and `psql` are not needed to get started. Visit `http://127.0.0.1:8000/admin/` to create users and manage data.

To use PostgreSQL instead, install and start PostgreSQL, create a database and user, then set `DB_ENGINE=postgresql` and update `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, and `DB_PORT` in `backend/.env` before running migrations.

## Run the frontend

In another terminal from the repository root:

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. If the API uses a different address, copy `frontend/.env.example` to `frontend/.env.local` and set `VITE_API_URL`.

## Roles

- **Admin:** read, create, update, and delete records.
- **Manager:** read, create, and update records.
- **Staff:** read-only access.

Create user accounts in Django Admin and assign their ERP role there. Sign in to the dashboard with that username and password.

## API

All API routes are under `/api/`. Login returns access and refresh JWTs.

| Route | Purpose |
| --- | --- |
| `POST /api/auth/login/` | Obtain JWT tokens |
| `POST /api/auth/refresh/` | Refresh an access token |
| `GET /api/auth/me/` | Current user and role |
| `/api/departments/` | Department CRUD |
| `/api/employees/` | Employee CRUD |
| `/api/products/` | Inventory CRUD |
| `/api/customers/` | Customer CRUD |
| `GET /api/reports/summary/` | Dashboard counts and low-stock report |

List routes support pagination, search, ordering, and the filters configured for each resource.

## Configuration and security

`backend/.env.example` documents the local environment variables. Keep `backend/.env` private; it is ignored by Git. The development secret-key fallback is only for local use. Set a unique `SECRET_KEY`, `DEBUG=False`, and appropriate `ALLOWED_HOSTS` before deployment.
