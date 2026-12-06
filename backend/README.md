# Student Management API

Express API and MySQL persistence layer for the React student management app.

## Requirements

- Node.js 20 or newer
- MySQL Server 8 or newer

## Setup

1. Start the MySQL Server service.
2. From the repository root, create the database and table using MySQL Workbench, or run this in Command Prompt:

   ```bat
   mysql -u root -p < backend\database\schema.sql
   ```

3. If upgrading an existing database, run the email index migration once:

   ```bat
   mysql -u root -p student_management < backend\database\migrations\001_allow_blank_student_email.sql
   ```

4. In `backend`, copy `.env.example` to `.env` and set `DB_PASSWORD` to your MySQL password. Keep `.env` private; it is ignored by Git.
5. Install dependencies from the repository root and start the frontend and API in separate terminals:

   ```powershell
   npm install
   npm run dev
   ```

   ```powershell
   npm run dev:api
   ```

Open the Vite URL shown in the first terminal (normally `http://localhost:5173`). The dev server proxies `/api` requests to `http://localhost:3001`. The API checks MySQL connectivity before listening.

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

POST and PUT require non-empty `firstName`, `lastName`, `email`, `phone`, `course`, and `year` values. Email addresses are unique, and study years must be `Year 1`, `Year 2`, `Year 3`, `Year 4`, or `Postgraduate`. Responses use camelCase property names; list responses have the shape `{ "data": [], "count": 0 }`.

For a production-style local run, build the frontend and start the API server from the repository root:

```powershell
npm run build
npm start
```

The Express server serves the built frontend and API on the same origin. Configure the database through `backend/.env`.

## Postman

Import `postman\Student Management API.postman_collection.json` into Postman. Run **Health check** first, then **Register student**. A successful registration stores its numeric database ID in the collection variable `studentId`; use it to run retrieve, update, and delete requests.

## Tests

Run the backend validation tests and mock-database HTTP CRUD smoke test from the `backend` directory:

```powershell
npm test
```
