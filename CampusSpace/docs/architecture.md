# CampusSpace Architecture Overview (Phase 1)

## Separation of Concerns (MVC-Inspired)

- **Frontend (`frontend/src/`)**:
  - `models/`: TypeScript domain models and data shapes
  - `controllers/`: Frontend interaction coordinators
  - `services/`: Service interfaces and mock/Firebase implementations
  - `context/`: Application-wide state (Theme, Auth/Role, Notifications)
  - `components/` & `pages/` & `layouts/`: Views
- **Backend (`backend/src/`)**:
  - `functions/`: Cloud Function entry points
  - `controllers/`: Request orchestration
  - `services/`: Business logic, atomic transactions, conflict validation
  - `validators/`: Input schema validation
  - `middleware/`: Auth and role verification
  - `models/`: Firestore document models
