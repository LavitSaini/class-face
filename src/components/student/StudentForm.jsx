import { useState } from "react";
import { createStudent } from "../../services/studentsApi";
import { Link } from "react-router-dom";
import { ArrowLeftIcon } from "lucide-react";

function StudentForm() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    roll_number: "",
    department: "",
    semester: "",
  });

  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setSuccessMessage("");
    setErrorMessage("");

    if (!formData.name.trim()) {
      setErrorMessage("Student name is required.");
      return;
    }

    if (!formData.email.trim()) {
      setErrorMessage("Student email is required.");
      return;
    }

    if (!formData.roll_number.trim()) {
      setErrorMessage("Student roll number is required.");
      return;
    }

    setLoading(true);

    try {
      const studentData = {
        name: formData.name.trim(),

        email: formData.email.trim() ? formData.email.trim() : null,

        roll_number: formData.roll_number.trim()
          ? formData.roll_number.trim()
          : null,

        department: formData.department.trim()
          ? formData.department.trim()
          : null,

        semester: formData.semester ? Number(formData.semester) : null,
      };

      const student = await createStudent(studentData);

      setSuccessMessage(`Student "${student.name}" created successfully.`);

      setFormData({
        name: "",
        email: "",
        roll_number: "",
        department: "",
        semester: "",
      });
    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="student-form-container">
      <div className="student-form-header">
        <Link to="/dashboard" className="back-link">
          <ArrowLeftIcon className="back-icon" />
          Back to Dashboard
        </Link>

        <h2>Add Student</h2>

        <p>Register a student before enrolling their face data.</p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="name">Name</label>

          <input
            id="name"
            name="name"
            type="text"
            value={formData.name}
            onChange={handleChange}
            placeholder="Enter student name"
          />
        </div>

        <div className="form-group">
          <label htmlFor="email">Email</label>

          <input
            id="email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="Enter email"
          />
        </div>

        <div className="form-group">
          <label htmlFor="roll_number">Roll Number</label>

          <input
            id="roll_number"
            name="roll_number"
            type="text"
            value={formData.roll_number}
            onChange={handleChange}
            placeholder="Enter roll number"
          />
        </div>

        <div className="form-group">
          <label htmlFor="department">Department</label>

          <input
            id="department"
            name="department"
            type="text"
            value={formData.department}
            onChange={handleChange}
            placeholder="e.g. MCA"
          />
        </div>

        <div className="form-group">
          <label htmlFor="semester">Semester</label>

          <input
            id="semester"
            name="semester"
            type="number"
            min="1"
            value={formData.semester}
            onChange={handleChange}
            placeholder="Enter semester"
          />
        </div>

        {errorMessage && (
          <div className="form-message error">{errorMessage}</div>
        )}

        {successMessage && (
          <div className="form-message success">{successMessage}</div>
        )}

        <button type="submit" className="primary-button" disabled={loading}>
          {loading ? "Creating Student..." : "Create Student"}
        </button>
      </form>
    </div>
  );
}

export default StudentForm;
