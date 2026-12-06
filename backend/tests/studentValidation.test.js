import test from "node:test";
import assert from "node:assert/strict";
import { validateStudent } from "../src/utils/studentValidation.js";

const validStudent = {
  firstName: "  Alex ",
  lastName: "Morgan  ",
  email: " ALEX.MORGAN@example.com ",
  phone: "+1 (555) 123-4567",
  course: "Computer Science",
  year: "Year 2",
};

test("trims text and normalizes email", () => {
  const { values, errors } = validateStudent(validStudent);

  assert.deepEqual(errors, {});
  assert.equal(values.firstName, "Alex");
  assert.equal(values.lastName, "Morgan");
  assert.equal(values.email, "alex.morgan@example.com");
});

test("rejects missing required fields, invalid email, and invalid study year", () => {
  const { errors } = validateStudent({
    firstName: "",
    lastName: "",
    email: "not-an-email",
    phone: "",
    course: "",
    year: "Year 8",
  });

  assert.deepEqual(Object.keys(errors).sort(), ["course", "email", "firstName", "lastName", "phone", "year"]);
});

test("rejects a phone number with too few digits", () => {
  const { errors } = validateStudent({ ...validStudent, phone: "12-34" });

  assert.equal(errors.phone, "Enter a valid phone number with 7 to 15 digits.");
});
