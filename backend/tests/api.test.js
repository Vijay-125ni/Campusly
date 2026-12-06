import test from "node:test";
import assert from "node:assert/strict";
import app, { createApp } from "../src/app.js";

function createFakePool() {
  const students = [];
  let nextId = 1;

  return {
    async execute(query, params = []) {
      const sql = query.replace(/\s+/g, " ").trim();

      if (sql === "SELECT 1") return [[{ 1: 1 }], []];

      if (sql.startsWith("INSERT INTO students")) {
        const [studentId, firstName, lastName, email, phone, course, year] = params;
        const now = new Date();
        const student = {
          id: nextId++,
          student_id: studentId,
          first_name: firstName,
          last_name: lastName,
          email,
          phone,
          course,
          study_year: year,
          created_at: now,
          updated_at: now,
        };
        students.push(student);
        return [{ insertId: student.id, affectedRows: 1 }, []];
      }

      if (sql.startsWith("SELECT") && sql.includes("FROM students WHERE id = ?")) {
        const student = students.find((item) => item.id === Number(params[0]));
        return [student ? [student] : [], []];
      }

      if (sql.startsWith("SELECT") && sql.includes("student_id LIKE ?")) {
        const search = params[0].slice(1, -1).toLowerCase();
        const matches = students.filter((student) =>
          [student.student_id, student.first_name, student.last_name, student.email, student.course]
            .some((value) => value.toLowerCase().includes(search)),
        );
        return [matches, []];
      }

      if (sql.startsWith("SELECT") && sql.includes("FROM students")) {
        return [[...students].reverse(), []];
      }

      if (sql.startsWith("UPDATE students")) {
        const assignments = sql.slice("UPDATE students SET ".length, sql.indexOf(" WHERE id = ?")).split(", ");
        const id = params[params.length - 1];
        const student = students.find((item) => item.id === Number(id));
        if (!student) return [{ affectedRows: 0 }, []];
        for (const [index, assignment] of assignments.entries()) {
          const column = assignment.split(" = ")[0];
          student[column] = params[index];
        }
        return [{ affectedRows: 1 }, []];
      }

      if (sql.startsWith("DELETE FROM students")) {
        const index = students.findIndex((item) => item.id === Number(params[0]));
        if (index < 0) return [{ affectedRows: 0 }, []];
        students.splice(index, 1);
        return [{ affectedRows: 1 }, []];
      }

      throw new Error(`Unexpected SQL in API test: ${sql}`);
    },
  };
}

test("default export is an Express handler for serverless deployment", () => {
  assert.equal(typeof app, "function");
});

test("student API supports health, validation, search, and the CRUD lifecycle", async (t) => {
  const app = createApp(createFakePool());
  const server = app.listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  }));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  const health = await fetch(`${baseUrl}/api/health`);
  assert.equal(health.status, 200);
  assert.deepEqual(await health.json(), { status: "ok", database: "connected" });

  const invalid = await fetch(`${baseUrl}/api/students`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email: "invalid" }),
  });
  assert.equal(invalid.status, 400);
  assert.ok((await invalid.json()).details.email);

  const sparseRegistration = await fetch(`${baseUrl}/api/students`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({}),
  });
  assert.equal(sparseRegistration.status, 400);
  assert.deepEqual(Object.keys((await sparseRegistration.json()).details).sort(), [
    "course",
    "email",
    "firstName",
    "lastName",
    "phone",
    "year",
  ]);

  const registration = await fetch(`${baseUrl}/api/students`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      firstName: "Jordan",
      lastName: "Lee",
      email: "jordan.lee@example.com",
      phone: "+1 555 123 4567",
      course: "Computer Science",
      year: "Year 1",
    }),
  });
  assert.equal(registration.status, 201);
  const created = (await registration.json()).data;
  assert.equal(created.firstName, "Jordan");
  assert.match(created.studentId, /^STU-[A-F0-9]{12}$/);

  const list = await fetch(`${baseUrl}/api/students`);
  assert.equal((await list.json()).count, 1);

  const search = await fetch(`${baseUrl}/api/students?search=Computer`);
  assert.equal((await search.json()).count, 1);

  const update = await fetch(`${baseUrl}/api/students/${created.id}`, {
    method: "PUT",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      firstName: "Jordan",
      lastName: "Lee",
      email: "jordan.lee@example.com",
      phone: "+1 555 123 4567",
      course: "Data Science",
      year: "Year 2",
    }),
  });
  assert.equal(update.status, 200);
  const updated = (await update.json()).data;
  assert.equal(updated.course, "Data Science");
  assert.equal(updated.firstName, "Jordan");

  const deletion = await fetch(`${baseUrl}/api/students/${created.id}`, { method: "DELETE" });
  assert.equal(deletion.status, 204);

  const missing = await fetch(`${baseUrl}/api/students/${created.id}`);
  assert.equal(missing.status, 404);
});

test("API CORS allows the configured frontend origin", async (t) => {
  const previousOrigins = process.env.FRONTEND_ORIGINS;
  process.env.FRONTEND_ORIGINS = "https://campusly.example";
  const app = createApp(createFakePool());
  if (previousOrigins === undefined) delete process.env.FRONTEND_ORIGINS;
  else process.env.FRONTEND_ORIGINS = previousOrigins;

  const server = app.listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  }));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  const allowed = await fetch(`${baseUrl}/api/students`, {
    method: "OPTIONS",
    headers: {
      origin: "https://campusly.example",
      "access-control-request-method": "POST",
      "access-control-request-headers": "content-type",
    },
  });
  assert.equal(allowed.status, 204);
  assert.equal(allowed.headers.get("access-control-allow-origin"), "https://campusly.example");

  const blocked = await fetch(`${baseUrl}/api/students`, {
    method: "OPTIONS",
    headers: { origin: "https://untrusted.example" },
  });
  assert.equal(blocked.status, 403);
});
