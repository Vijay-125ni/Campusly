# Student Management API

Standalone Node.js, Express, and MySQL backend. It is intentionally not connected to the React frontend; use Postman to test it manually.

## Requirements

- Node.js 20 or newer
- MySQL Server 8 or newer

## Setup

1. Start the MySQL Server service.
2. From the repository root, create the database and table using MySQL Workbench, or run this in Command Prompt:

   ```bat
   mysql -u root -p < backend\database\schema.sql
   ```

3. In `backend`, copy `.env.example` to `.env` and set `DB_PASSWORD` to your MySQL password. Keep `.env` private; it is ignored by Git.
4. Install backend dependencies and run the API:

   ```powershell
   cd backend
   npm install
   npm run dev
   ```

The server checks MySQL connectivity before listening. The API is available at `http://localhost:3001` by default. Change `API_PORT` in `.env` if needed.

## Endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Verify API and MySQL connectivity |
| POST | `/api/students` | Register a student |
| GET | `/api/students` | Retrieve all students |
| GET | `/api/students?search=computer` | Search by student ID, name, email, or course |
| GET | `/api/students/:id` | Retrieve one student by numeric database ID |
| PUT | `/api/students/:id` | Replace a student's editable details |
| DELETE | `/api/students/:id` | Delete a student |

POST and PUT require JSON with `firstName`, `lastName`, `email`, `phone`, `course`, and `year`. Valid years are `Year 1`, `Year 2`, `Year 3`, `Year 4`, and `Postgraduate`. Email addresses are unique. Responses use camelCase property names; list responses have the shape `{ "data": [], "count": 0 }`.

## Postman

Import `postman\Student Management API.postman_collection.json` into Postman. Run **Health check** first, then **Register student**. A successful registration stores its numeric database ID in the collection variable `studentId`; use it to run retrieve, update, and delete requests.

## Tests

Run the backend validation tests and mock-database HTTP CRUD smoke test from the `backend` directory:

```powershell
npm test
```
