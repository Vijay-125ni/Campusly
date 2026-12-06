const allowedStudyYears = new Set([
  "Year 1",
  "Year 2",
  "Year 3",
  "Year 4",
  "Postgraduate",
]);

export function validateStudent(input) {
  const errors = {};
  const values = {
    firstName: typeof input?.firstName === "string" ? input.firstName.trim() : "",
    lastName: typeof input?.lastName === "string" ? input.lastName.trim() : "",
    email: typeof input?.email === "string" ? input.email.trim().toLowerCase() : "",
    phone: typeof input?.phone === "string" ? input.phone.trim() : "",
    course: typeof input?.course === "string" ? input.course.trim() : "",
    year: typeof input?.year === "string" ? input.year.trim() : "",
  };

  if (!values.firstName) errors.firstName = "First name is required.";
  else if (values.firstName.length > 80) errors.firstName = "First name must be 80 characters or fewer.";

  if (!values.lastName) errors.lastName = "Last name is required.";
  else if (values.lastName.length > 80) errors.lastName = "Last name must be 80 characters or fewer.";

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email) || values.email.length > 254) {
    errors.email = "A valid email address is required.";
  }

  const phoneDigits = values.phone.replace(/\D/g, "");
  if (!/^[+\d\s().-]+$/.test(values.phone) || phoneDigits.length < 7 || phoneDigits.length > 15) {
    errors.phone = "Enter a valid phone number with 7 to 15 digits.";
  }

  if (!values.course) errors.course = "Course is required.";
  else if (values.course.length > 120) errors.course = "Course must be 120 characters or fewer.";

  if (!allowedStudyYears.has(values.year)) errors.year = "Choose a valid study year.";

  return { values, errors };
}
