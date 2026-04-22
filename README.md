# Vehicle Service Management System

A full-stack web application for managing vehicle services, repairs, components, pricing, and revenue visualization.

## Tech Stack

- **Backend:** Django + Django REST Framework
- **Frontend:** React.js + Vite
- **Database:** SQLite
- **Charts:** Recharts

## Features

- Component Registration & Pricing Management
- Vehicle Repair Tracking
- Issue Reporting with Component Selection
- Final Price Calculation & Payment Simulation
- Revenue Graphs (Daily, Monthly, Yearly)
- Unit Tests (14 tests)

## Project Structure

```
vehicle-service-management/
├── backend/          # Django project
│   ├── backend/      # Django settings
│   ├── service/      # Main app (models, views, serializers, tests)
│   └── manage.py
├── frontend/         # React app
│   ├── src/
│   │   ├── pages/    # Components, Vehicles, Issues, Billing, Revenue
│   │   ├── App.jsx
│   │   └── api.js
│   └── package.json
└── README.md
```
## Setup Instructions

### Backend

1. Navigate to the project root:
```bash
   cd vehicle-service-management
```

2. Create and activate virtual environment:
```bash
   python -m venv venv
   # Windows
   venv\Scripts\activate
   # Mac/Linux
   source venv/bin/activate
```

3. Install dependencies:
```bash
   pip install django djangorestframework django-cors-headers
```

4. Navigate to backend and run migrations:
```bash
   cd backend
   python manage.py migrate
```

5. Start the backend server:
```bash
   python manage.py runserver
```

Backend runs at: `http://127.0.0.1:8000`

### Frontend

1. Open a new terminal and navigate to frontend:
```bash
   cd vehicle-service-management/frontend
```

2. Install dependencies:
```bash
   npm install
```

3. Start the frontend server:
```bash
   npm run dev
```

Frontend runs at: `http://localhost:5173`

## Running Tests

```bash
cd backend
python manage.py test
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET/POST | `/api/components/` | List and create components |
| GET/POST | `/api/vehicles/` | List and create vehicles |
| GET/POST | `/api/issues/` | List and create issues |
| POST | `/api/issues/{id}/add_component/` | Add component to issue |
| POST | `/api/service-records/calculate/` | Calculate service bill |
| POST | `/api/service-records/{id}/pay/` | Simulate payment |
| GET | `/api/service-records/revenue/?period=daily` | Revenue data |

## Screenshots

See `/screenshots` folder for application screenshots.