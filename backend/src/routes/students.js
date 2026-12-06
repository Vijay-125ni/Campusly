import { Router } from "express";
import { randomUUID } from "node:crypto";
import { validateStudent } from "../utils/studentValidation.js";

function toStudent(row) {
  return {
    id: row.id,
    studentId: row.student_id,
    firstName: row.first_name,
    lastName: row.last_name,
    email: row.email,
    phone: row.phone,
    course: row.course,
    year: row.study_year,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function parseId(value) {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function sendValidationError(res, errors) {
  return res.status(400).json({ error: "Validation failed.", details: errors });
}

export function createStudentsRouter(pool) {
  const router = Router();

  router.get("/", async (req, res) => {
    const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
    let rows;

    if (search) {
      const like = `%${search}%`;
      [rows] = await pool.execute(
        `SELECT id, student_id, first_name, last_name, email, phone, course, study_year, created_at, updated_at
         FROM students
         WHERE student_id LIKE ? OR first_name LIKE ? OR last_name LIKE ? OR email LIKE ? OR course LIKE ?
         ORDER BY created_at DESC, id DESC`,
        [like, like, like, like, like],
      );
    } else {
      [rows] = await pool.execute(
        `SELECT id, student_id, first_name, last_name, email, phone, course, study_year, created_at, updated_at
         FROM students
         ORDER BY created_at DESC, id DESC`,
      );
    }

    return res.json({ data: rows.map(toStudent), count: rows.length });
  });

  router.get("/:id", async (req, res) => {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: "Student id must be a positive integer." });

    const [rows] = await pool.execute(
      `SELECT id, student_id, first_name, last_name, email, phone, course, study_year, created_at, updated_at
       FROM students WHERE id = ?`,
      [id],
    );
    if (rows.length === 0) return res.status(404).json({ error: "Student not found." });

    return res.json({ data: toStudent(rows[0]) });
  });

  router.post("/", async (req, res) => {
    const { values, errors } = validateStudent(req.body);
    if (Object.keys(errors).length) return sendValidationError(res, errors);

    const studentId = `STU-${randomUUID().replace(/-/g, "").slice(0, 12).toUpperCase()}`;
    const [result] = await pool.execute(
      `INSERT INTO students (student_id, first_name, last_name, email, phone, course, study_year)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [studentId, values.firstName, values.lastName, values.email, values.phone, values.course, values.year],
    );
    const [rows] = await pool.execute(
      `SELECT id, student_id, first_name, last_name, email, phone, course, study_year, created_at, updated_at
       FROM students WHERE id = ?`,
      [result.insertId],
    );

    return res.status(201).json({ data: toStudent(rows[0]) });
  });

  router.put("/:id", async (req, res) => {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: "Student id must be a positive integer." });

    const { values, errors } = validateStudent(req.body);
    if (Object.keys(errors).length) return sendValidationError(res, errors);

    const [existingRows] = await pool.execute(
      `SELECT id, student_id, first_name, last_name, email, phone, course, study_year, created_at, updated_at
       FROM students WHERE id = ?`,
      [id],
    );
    if (existingRows.length === 0) return res.status(404).json({ error: "Student not found." });

    const columns = {
      firstName: "first_name",
      lastName: "last_name",
      email: "email",
      phone: "phone",
      course: "course",
      year: "study_year",
    };
    const updates = Object.entries(values);
    if (updates.length) {
      const assignments = updates.map(([field]) => `${columns[field]} = ?`).join(", ");
      await pool.execute(
        `UPDATE students SET ${assignments} WHERE id = ?`,
        [...updates.map(([, value]) => value), id],
      );
    }

    const [rows] = await pool.execute(
      `SELECT id, student_id, first_name, last_name, email, phone, course, study_year, created_at, updated_at
       FROM students WHERE id = ?`,
      [id],
    );
    return res.json({ data: toStudent(rows[0]) });
  });

  router.delete("/:id", async (req, res) => {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: "Student id must be a positive integer." });

    const [result] = await pool.execute("DELETE FROM students WHERE id = ?", [id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: "Student not found." });
    return res.status(204).end();
  });

  return router;
}
