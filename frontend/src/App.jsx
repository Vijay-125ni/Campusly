import React, { useEffect, useState } from "react";
import { createStudent, deleteStudent as removeStudent, listStudents, updateStudent } from "./api.js";

const initialForm = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  course: "",
  year: "",
};

const courses = [
  "Computer Science",
  "Business Administration",
  "Information Technology",
  "Mechanical Engineering",
  "Graphic Design",
  "Data Science",
  "Other",
];

function Sidebar({ activePage, onPageChange, isOpen, onClose }) {
  const links = ["Overview", "Students", "Courses", "Reports"];

  return (
    <>
      {isOpen && <button className="sidebar-backdrop" onClick={onClose} aria-label="Close navigation" />}
      <aside className={`sidebar${isOpen ? " sidebar-open" : ""}`} aria-label="Navigation menu" aria-hidden={!isOpen}>
        <div className="menu-heading">
          <div>
            <div className="brand-name">Campus<span>ly</span></div>
            <div className="menu-caption">Navigation</div>
          </div>
          <button className="menu-close" onClick={onClose}>Close</button>
        </div>
        <div className="sidebar-label">WORKSPACE</div>
        <nav className="side-nav" aria-label="Main navigation">
          {links.map((label) => (
            <button
              className={`nav-link${activePage === label ? " nav-link-active" : ""}`}
              key={label}
              onClick={() => {
                onPageChange(label);
                onClose();
              }}
            >
              <span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="profile">
            <div className="profile-info"><strong>Admin Desk</strong><span>Administrator</span></div>
          </div>
        </div>
      </aside>
    </>
  );
}

function SummaryCard({ label, value, detail }) {
  return (
    <article className="summary-card">
      <div className="summary-label">{label}</div>
      <div className="summary-value">{value}</div>
      <div className="summary-detail">{detail}</div>
    </article>
  );
}

function StudentRow({ student, onEdit, onDelete }) {
  return (
    <tr>
      <td>
        <div className="student-cell">
          <div className="student-identity">
            <strong>{[student.firstName, student.lastName].filter(Boolean).join(" ") || "Unnamed student"}</strong>
            <span>{student.studentId}</span>
          </div>
        </div>
      </td>
      <td><span className="student-email">{student.email || "-"}</span></td>
      <td><span className="course-pill">{student.course || "-"}</span></td>
      <td>{student.year || "-"}</td>
      <td><span className="status-pill">Enrolled</span></td>
      <td className="actions-cell">
        <button className="text-action" onClick={() => onEdit(student)}>Edit</button>
        <button className="text-action delete-action" onClick={() => onDelete(student)}>Delete</button>
      </td>
    </tr>
  );
}

function StudentForm({ student, onSubmit, onClose }) {
  const [values, setValues] = useState(student ? {
    firstName: student.firstName || "",
    lastName: student.lastName || "",
    email: student.email || "",
    phone: student.phone || "",
    course: student.course || "",
    year: student.year || "",
  } : initialForm);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  function updateField(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};
    if (!values.firstName.trim()) nextErrors.firstName = "Enter the student’s first name.";
    if (!values.lastName.trim()) nextErrors.lastName = "Enter the student’s last name.";
    if (!values.email.trim()) nextErrors.email = "Enter an email address.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) nextErrors.email = "Enter a valid email address.";
    if (!values.phone.trim()) nextErrors.phone = "Enter a phone number.";
    if (!values.course) nextErrors.course = "Choose a course.";
    if (!values.year) nextErrors.year = "Choose a study year.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setFormError("");
    setIsSaving(true);
    try {
      await onSubmit(values);
    } catch (error) {
      setErrors(error.details || {});
      setFormError(error.message);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section className="student-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="modal-heading">
          <div>
            <span className="eyebrow">{student ? "STUDENT RECORD" : "NEW ENROLLMENT"}</span>
            <h2 id="modal-title">{student ? "Edit student" : "Register a student"}</h2>
            <p>{student ? "Update the student’s information below." : "Fill in the details to add a student to your records."}</p>
          </div>
          <button className="menu-close" type="button" onClick={onClose}>Close</button>
        </div>
        <form onSubmit={handleSubmit} noValidate>
          {formError && <div className="storage-alert" role="alert">{formError}</div>}
          <div className="form-grid">
            <label className="field">
              <span>First name <b>*</b></span>
              <input autoFocus required name="firstName" value={values.firstName} onChange={updateField} placeholder="Enter first name" aria-invalid={Boolean(errors.firstName)} />
              {errors.firstName && <small className="field-error">{errors.firstName}</small>}
            </label>
            <label className="field">
              <span>Last name <b>*</b></span>
              <input required name="lastName" value={values.lastName} onChange={updateField} placeholder="Enter last name" aria-invalid={Boolean(errors.lastName)} />
              {errors.lastName && <small className="field-error">{errors.lastName}</small>}
            </label>
            <label className="field">
              <span>Email address <b>*</b></span>
              <input required type="email" name="email" value={values.email} onChange={updateField} placeholder="Enter email address" aria-invalid={Boolean(errors.email)} />
              {errors.email && <small className="field-error">{errors.email}</small>}
            </label>
            <label className="field">
              <span>Phone number <b>*</b></span>
              <input required type="tel" name="phone" value={values.phone} onChange={updateField} placeholder="Enter phone number" aria-invalid={Boolean(errors.phone)} />
              {errors.phone && <small className="field-error">{errors.phone}</small>}
            </label>
            <label className="field">
              <span>Course <b>*</b></span>
              <select required name="course" value={values.course} onChange={updateField} aria-invalid={Boolean(errors.course)}>
                <option value="">Select a course</option>
                {courses.map((course) => <option key={course} value={course}>{course}</option>)}
              </select>
              {errors.course && <small className="field-error">{errors.course}</small>}
            </label>
            <label className="field">
              <span>Study year <b>*</b></span>
              <select required name="year" value={values.year} onChange={updateField} aria-invalid={Boolean(errors.year)}>
                <option value="">Select study year</option>
                {["Year 1", "Year 2", "Year 3", "Year 4", "Postgraduate"].map((year) => <option key={year} value={year}>{year}</option>)}
              </select>
              {errors.year && <small className="field-error">{errors.year}</small>}
            </label>
          </div>
          <div className="form-footer">
            <span><b>*</b> Required fields</span>
            <div className="form-actions">
              <button type="button" className="button button-secondary" onClick={onClose}>Cancel</button>
              <button type="submit" className="button button-primary" disabled={isSaving}>
                {isSaving ? "Saving..." : student ? "Save changes" : "Add student"}
              </button>
            </div>
          </div>
        </form>
      </section>
    </div>
  );
}

function App() {
  const [students, setStudents] = useState([]);
  const [activePage, setActivePage] = useState("Students");
  const [query, setQuery] = useState("");
  const [modalStudent, setModalStudent] = useState(null);
  const [isCreating, setIsCreating] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [apiError, setApiError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    const timer = window.setTimeout(async () => {
      try {
        setStudents(await listStudents(query, controller.signal));
        setApiError("");
      } catch (error) {
        if (error.name !== "AbortError") setApiError(error.message);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, query ? 250 : 0);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, refreshKey]);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = window.setTimeout(() => setNotice(""), 3200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const visibleStudents = students;

  const thisMonthCount = students.filter((student) => {
    const created = new Date(student.createdAt);
    const now = new Date();
    return created.getMonth() === now.getMonth() && created.getFullYear() === now.getFullYear();
  }).length;

  async function saveStudent(values) {
    if (modalStudent) {
      await updateStudent(modalStudent.id, values);
      setNotice("Student details updated.");
    } else {
      await createStudent(values);
      setNotice("Student registered successfully.");
    }
    setIsCreating(false);
    setModalStudent(null);
    setRefreshKey((current) => current + 1);
  }

  async function deleteStudent(student) {
    const name = [student.firstName, student.lastName].filter(Boolean).join(" ") || student.studentId;
    if (!window.confirm(`Delete ${name} from student records? This cannot be undone.`)) return;
    setApiError("");
    try {
      await removeStudent(student.id);
      setStudents((current) => current.filter((entry) => entry.id !== student.id));
      setNotice("Student record deleted.");
    } catch (error) {
      setApiError(error.message);
    }
  }

  const isStudentsPage = activePage === "Students";

  return (
    <div className="app-shell">
      <Sidebar
        activePage={activePage}
        onPageChange={setActivePage}
        isOpen={menuOpen}
        onClose={() => setMenuOpen(false)}
      />
      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb"><span>Workspace</span><span className="breadcrumb-divider">/</span><strong>{activePage}</strong></div>
          <div className="topbar-right">
            <span className="today-label">{new Date().toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })}</span>
            <button className="menu-trigger" onClick={() => setMenuOpen(true)} aria-expanded={menuOpen}>Menu</button>
          </div>
        </header>

        <div className="page-content">
          {isStudentsPage ? (
            <>
              <section className="welcome-row">
                <div>
                  <div className="eyebrow">STUDENT DIRECTORY</div>
                  <h1>Students <span className="count-badge">{students.length}</span></h1>
                  <p className="page-subtitle">Manage student registrations and records in one place.</p>
                  <p className="page-subtitle">You can Add, Edit, and Delete student records.</p>
                </div>
                <button className="button button-primary add-button" onClick={() => setIsCreating(true)}>Register student</button>
              </section>

              {apiError && (
                <div className="storage-alert" role="alert">
                  {apiError}{" "}
                  <button className="text-action" onClick={() => setRefreshKey((current) => current + 1)}>Retry</button>
                </div>
              )}

              <section className="summary-grid" aria-label="Student summary">
                <SummaryCard label="Total students" value={students.length.toLocaleString()} detail="Registered in your directory" />
                <SummaryCard label="Enrolled" value={students.length.toLocaleString()} detail="Currently active students" />
                <SummaryCard label="Courses" value={new Set(students.map((student) => student.course).filter(Boolean)).size.toLocaleString()} detail="Courses represented" />
                <SummaryCard label="Added this month" value={thisMonthCount.toLocaleString()} detail="New student registrations" />
              </section>

              <section className="directory-panel">
                <div className="panel-heading">
                  <div>
                    <h2>All students</h2>
                    <p>Manage student information and enrollment details.</p>
                  </div>
                  <div className="search-field">
                    <input
                      type="search"
                      aria-label="Search students"
                      placeholder="Search students..."
                      value={query}
                      onChange={(event) => setQuery(event.target.value)}
                    />
                    {query && <button onClick={() => setQuery("")}>Clear</button>}
                  </div>
                </div>
                <div className="table-scroll">
                  {loading && visibleStudents.length === 0 ? (
                    <div className="empty-state" role="status"><p>Loading student records...</p></div>
                  ) : (
                    <table>
                      <thead>
                        <tr><th>STUDENT</th><th>EMAIL ADDRESS</th><th>COURSE</th><th>YEAR</th><th>STATUS</th><th><span className="visually-hidden">Actions</span></th></tr>
                      </thead>
                      <tbody>
                        {visibleStudents.map((student) => (
                          <StudentRow key={student.id} student={student} onEdit={setModalStudent} onDelete={deleteStudent} />
                        ))}
                      </tbody>
                    </table>
                  )}
                  {!loading && !apiError && visibleStudents.length === 0 && (
                    <div className="empty-state">
                      <h3>{query ? "No students found" : "Your student list starts here"}</h3>
                      <p>{query ? "Try a different name, email, student ID, or course." : "Register your first student to keep their details organized in one place."}</p>
                      {query ? <button className="button button-secondary" onClick={() => setQuery("")}>Clear search</button> : <button className="button button-primary" onClick={() => setIsCreating(true)}>Register first student</button>}
                    </div>
                  )}
                </div>
              </section>
            </>
          ) : (
            <section className="coming-soon">
              <div className="eyebrow">WORKSPACE</div>
              <h1>{activePage}</h1>
              <p>This section is ready for a future update. Student records are available in the Students directory.</p>
              <button className="button button-primary" onClick={() => setActivePage("Students")}>Go to students</button>
            </section>
          )}
        </div>
      </main>
      {(isCreating || modalStudent) && (
        <StudentForm
          key={modalStudent?.id ?? "new-student"}
          student={modalStudent}
          onSubmit={saveStudent}
          onClose={() => {
            setIsCreating(false);
            setModalStudent(null);
          }}
        />
      )}
      {notice && <div className="toast" role="status">{notice}</div>}
    </div>
  );
}

export default App;
