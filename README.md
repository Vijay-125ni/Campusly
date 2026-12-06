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

This repository is configured as two Vercel projects from the same Git repository: the Vite frontend with `frontend` as its project root and the Express API with `backend` as its project root. Use a TiDB Cloud Starter or Essential cluster; a local database at `localhost` is not reachable by deployed functions.

1. Create a TiDB Cloud Starter or Essential cluster and a database named `student_management`. Apply `backend\database\schema.sql` to that cluster.
2. In Vercel, import the repository for the API project and set **Root Directory** to `backend`. Vercel detects the Express app exported from `src\server.js`.
3. Add the TiDB Cloud integration to the API project only. Choose **General**, select the cluster and `student_management` database, and confirm it created `TIDB_HOST`, `TIDB_PORT`, `TIDB_USER`, `TIDB_PASSWORD`, and `TIDB_DATABASE`.
4. Add these variables to the API project for Production and Preview:
   - `TIDB_ENABLE_SSL=true` (required for TiDB Cloud Starter/Essential public connections)
   - `FRONTEND_ORIGINS` with the exact deployed frontend origin, such as `https://your-frontend.vercel.app`
   - `DB_CONNECTION_LIMIT` set to a small per-function pool size, such as `3`
5. Deploy the API and copy its deployment origin, for example `https://your-api.vercel.app`.
6. Create a second Vercel project from the same repository with **Root Directory** set to `frontend`. `frontend\vercel.json` configures the Vite build and `dist` output.
7. Set `VITE_API_BASE_URL` in the frontend project to the API origin, with no trailing slash, then deploy. This value is public; do not put database credentials in frontend environment variables.
8. If the frontend URL changes, update `FRONTEND_ORIGINS` on the API project and redeploy it. Add each Preview origin that should be allowed.

Check `https://your-api.vercel.app/api/health` after deployment. The API project exports its Express app for Vercel Functions and uses the Vercel database-pool lifecycle helper. Keep `.env` files out of Git. TiDB's [Vercel integration guide](https://docs.pingcap.com/tidbcloud/integrate-tidbcloud-with-vercel/) has the connection steps.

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
