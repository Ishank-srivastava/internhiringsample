# Equipment Management System

A full-stack web application to manage equipment and their maintenance lifecycle, built with React + Spring Boot + PostgreSQL.

## Tech Stack

| Layer    | Technology                                      |
|----------|------------------------------------------------|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS v4, shadcn/ui |
| Backend  | Java 17, Spring Boot 3.2.5, Spring Data JPA     |
| Database | PostgreSQL 17                                    |

## Prerequisites

- **Java 17+** (JDK)
- **Maven 3.9+**
- **Node.js 18+** and **npm**
- **PostgreSQL 14+**

## Database Setup

1. Start PostgreSQL:
   ```bash
   # macOS (Homebrew)
   brew services start postgresql@17
   ```

2. Create the database:
   ```bash
   psql -U <your_username> -d postgres -c "CREATE DATABASE equipment_management;"
   ```

3. Run the schema:
   ```bash
   psql -U <your_username> -d equipment_management -f db/schema.sql
   ```

4. Update database credentials in `backend/src/main/resources/application.properties`:
   ```properties
   spring.datasource.url=jdbc:postgresql://localhost:5432/equipment_management
   spring.datasource.username=<your_username>
   spring.datasource.password=<your_password>
   ```

## Running the Backend

```bash
cd backend
mvn spring-boot:run
```

The backend starts on **http://localhost:8080**.

## Running the Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend starts on **http://localhost:5173**.

## API Endpoints

### Equipment
| Method | Endpoint                     | Description                    |
|--------|------------------------------|--------------------------------|
| GET    | `/api/equipment`             | List equipment (paginated, filterable, sortable) |
| GET    | `/api/equipment/{id}`        | Get equipment by ID            |
| POST   | `/api/equipment`             | Create equipment               |
| PUT    | `/api/equipment/{id}`        | Update equipment               |
| DELETE | `/api/equipment/{id}`        | Delete equipment               |

### Equipment Types
| Method | Endpoint                     | Description                    |
|--------|------------------------------|--------------------------------|
| GET    | `/api/equipment-types`       | List all equipment types       |

### Maintenance
| Method | Endpoint                             | Description                    |
|--------|--------------------------------------|--------------------------------|
| POST   | `/api/maintenance`                   | Log a maintenance event        |
| GET    | `/api/equipment/{id}/maintenance`    | Get maintenance history        |

### Query Parameters (GET /api/equipment)
| Parameter | Default | Description                     |
|-----------|---------|---------------------------------|
| page      | 0       | Page number (0-indexed)         |
| size      | 10      | Page size                       |
| status    | —       | Filter by status                |
| search    | —       | Search by name                  |
| sortBy    | id      | Sort column                     |
| sortDir   | asc     | Sort direction (asc/desc)       |

## Business Rules

1. **Maintenance Logging:** When a maintenance record is created, the equipment's status is automatically set to "Active" and the `lastCleanedDate` is updated to the maintenance date.

2. **30-Day Active Constraint:** Equipment cannot be set to "Active" if the `lastCleanedDate` is older than 30 days. The backend rejects such requests with a 400 error and a descriptive message.

## Project Structure

```
├── backend/
│   └── src/main/java/com/equipment/
│       ├── controller/       # REST controllers
│       ├── service/          # Business logic
│       ├── repository/       # Data access (JPA)
│       ├── model/            # Entity classes
│       ├── dto/              # Request/Response DTOs
│       └── exception/        # Exception handling
├── frontend/
│   └── src/
│       ├── api/              # API client functions
│       ├── components/       # React components
│       │   └── ui/           # shadcn/ui components
│       ├── types/            # TypeScript type definitions
│       └── lib/              # Utility functions
├── db/
│   └── schema.sql            # Database schema
├── COMPLIANCE.md
└── README.md
```

## Additional Libraries

### Frontend
- **axios** — HTTP client for API calls (`npm install axios`)
- **lucide-react** — Icon library used with shadcn/ui (`npm install lucide-react`)
- **shadcn/ui** — Component library built on Radix UI primitives (initialized via `npx shadcn@latest init`)

### Backend
- Spring Boot Starter Web
- Spring Boot Starter Data JPA
- Spring Boot Starter Validation
- PostgreSQL JDBC Driver

All backend dependencies are managed via Maven (`pom.xml`).

## Assumptions

- PostgreSQL is running locally on port 5432.
- The backend runs on port 8080 and the frontend on port 5173.
- Equipment types are pre-seeded via the schema SQL file (Mechanical, Electrical, Hydraulic, Pneumatic, Electronic). Additional types can be added directly to the `equipment_types` table without code changes.
- CORS is configured to allow requests from `http://localhost:5173`.

## Bonus Features Implemented

- **Filtering by status** — Dropdown filter in the UI
- **Search** — Search equipment by name
- **Pagination** — Server-side pagination with page navigation
- **Server-side sorting** — Click column headers to sort
