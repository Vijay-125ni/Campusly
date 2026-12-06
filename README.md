# Campusly Student Management

A React and Vite frontend backed by an Express API and MySQL database. Student registration, listing, search, editing, and deletion use the database through the API.

## Requirements

- Node.js 20 or newer
- MySQL Server 8 or newer, or TiDB Cloud

## Configure the database

From the repository root, create the database and table on your MySQL-compatible server:

```powershell
mysql -u root -p < backend\database\schema.sql
```

For TiDB Cloud, run the schema in its SQL editor or connect with the host, port, username, and TLS settings from its **Connect** dialog. The schema creates the `student_management` database.

Copy `backend\.env.example` to `backend\.env` and set your database credentials. For local MySQL, use the `DB_*` values. For TiDB Cloud, use `TIDB_HOST`, `TIDB_PORT`, `TIDB_USER`, `TIDB_PASSWORD`, and `TIDB_DATABASE=student_management`, and set `TIDB_ENABLE_SSL=true`. Keep `.env` private. Existing local MySQL data is not copied automatically; export/import it separately if you need to keep it.

## Run locally

Install frontend and backend dependencies in their respective folders:

```powershell
npm install --prefix frontend
npm --prefix backend install
```

Start the frontend and API in separate terminals from the repository root:

```powershell
npm run dev
```

```powershell
npm run dev:api
```

Open the frontend URL shown by Vite, normally `http://localhost:5173`. Vite forwards `/api` requests to the Express server at `http://localhost:3001`.

## Production-style local run

Build the frontend and start the Express server, which serves both the built app and API:

```powershell
npm run build
npm start
```

For external deployment, configure the database connection variables on the backend host. Build the frontend as part of deployment before starting the API.

## Deploy with Vercel

This repository uses one Vercel project with two services, configured in the root `vercel.json`: `backend` (Express) and `frontend` (Vite). The backend is routed publicly under `/api/*`; all other paths are routed to the frontend. Both services use the same domain. Use a TiDB Cloud Starter or Essential cluster; a local database at `localhost` is not reachable by deployed functions.

1. Create a TiDB Cloud Starter or Essential cluster and a database named `student_management`. Apply `backend\database\schema.sql` to that cluster.
2. Import this repository into Vercel as a single project, keeping the **Root Directory** at the repository root so Vercel reads `vercel.json`.
3. Add the TiDB Cloud integration to this Vercel project. Choose **General**, select the cluster and `student_management` database, and confirm it created `TIDB_HOST`, `TIDB_PORT`, `TIDB_USER`, `TIDB_PASSWORD`, and `TIDB_DATABASE`.
4. Add these variables to the Vercel project for Production and Preview:
   - `TIDB_ENABLE_SSL=true` (required for TiDB Cloud Starter/Essential public connections)
   - `DB_CONNECTION_LIMIT` set to a small per-function pool size, such as `3`
5. Deploy the project. Leave `VITE_API_BASE_URL` unset so the browser uses the shared deployment origin and Vercel routes `/api/*` to the backend. Do not put database credentials in frontend environment variables.

Check `/api/health` on the deployed project to verify the API and database connection. The backend exports its Express app for Vercel Functions and uses the Vercel database-pool lifecycle helper. The frontend calls the public `/api` route, so no service binding is needed. Use `vercel dev` (or `vercel dev --local`) to run and test both services together locally. Keep `.env` files out of Git. TiDB's [Vercel integration guide](https://docs.pingcap.com/tidbcloud/integrate-tidbcloud-with-vercel/) has the connection steps.

## API

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Check API and database connectivity |
| POST | `/api/students` | Create a student |
| GET | `/api/students` | List students |
| GET | `/api/students?search=computer` | Search student ID, name, email, or course |
| GET | `/api/students/:id` | Get a student |
| PUT | `/api/students/:id` | Update supplied student fields |
| DELETE | `/api/students/:id` | Delete a student |

POST and PUT require non-empty `firstName`, `lastName`, `email`, `phone`, `course`, and `year` values. Email addresses must be unique. Run backend API tests with `npm --prefix backend test`.
