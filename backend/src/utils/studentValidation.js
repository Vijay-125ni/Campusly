const allowedStudyYears = new Set([
  "Year 1",
  "Year 2",
  "Year 3",
  "Year 4",
  "Postgraduate",
]);

const studentFields = {
  firstName: { maxLength: 80, label: "First name" },
  lastName: { maxLength: 80, label: "Last name" },
  email: { maxLength: 254, label: "Email" },
  phone: { label: "Phone" },
  course: { maxLength: 120, label: "Course" },
  year: { label: "Study year" },
};

export function validateStudent(input) {
  const errors = {};
  const values = {};
  const body = input ?? {};

  for (const [field, { maxLength, label }] of Object.entries(studentFields)) {
    const rawValue = body[field];
    if (rawValue !== undefined && typeof rawValue !== "string") {
      errors[field] = `${label} must be a string.`;
      continue;
    }

    const value = typeof rawValue === "string" ? rawValue.trim() : "";
    values[field] = field === "email" ? value.toLowerCase() : value;

    if (!value) {
      errors[field] = `${label} is required.`;
      continue;
    }

    if (maxLength && value.length > maxLength) {
      errors[field] = `${label} must be ${maxLength} characters or fewer.`;
    }
  }

  if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
    errors.email = "Enter a valid email address.";
  }

  if (values.phone) {
    const phoneDigits = values.phone.replace(/\D/g, "");
    if (!/^[+\d\s().-]+$/.test(values.phone) || phoneDigits.length < 7 || phoneDigits.length > 15) {
      errors.phone = "Enter a valid phone number with 7 to 15 digits.";
    }
  }

  if (values.year && !allowedStudyYears.has(values.year)) {
    errors.year = "Choose a valid study year.";
  }

  return { values, errors };
}
