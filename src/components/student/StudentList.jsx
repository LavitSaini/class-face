import { useEffect, useState } from "react";

import { getStudents } from "../../services/studentsApi";
import { Link } from "react-router-dom";

function StudentList() {
  const [students, setStudents] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  async function loadStudents() {
    try {
      setLoading(true);
      setError("");

      const data = await getStudents();

      setStudents(data);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadStudents();
  }, []);

  if (loading) {
    return (
      <div className="student-list-container">
        <h2>Registered Students</h2>

        <p className="loading-text">Loading students...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="student-list-container">
        <h2>Registered Students</h2>

        <div className="form-message error">{error}</div>

        <button className="secondary-button" onClick={loadStudents}>
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="student-list-container">
      <div className="student-list-header">
        <div>
          <h2>Registered Students</h2>

          <p>
            {students.length} student
            {students.length !== 1 ? "s" : ""} registered
          </p>
        </div>

        <button className="secondary-button" onClick={loadStudents}>
          Refresh
        </button>
      </div>

      {students.length === 0 ? (
        <div className="empty-students">
          <h3>No students registered</h3>

          <p>Add a student to get started.</p>
        </div>
      ) : (
        <div className="students-table-wrapper">
          <table className="students-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Roll Number</th>
                <th>Department</th>
                <th>Semester</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {students.map((student) => (
                <tr key={student.id}>
                  <td>{student.id}</td>

                  <td className="student-name">{student.name}</td>

                  <td>{student.email || "-"}</td>

                  <td>{student.roll_number || "-"}</td>

                  <td>{student.department || "-"}</td>

                  <td>{student.semester || "-"}</td>

                  <td>
                    {student.face_enrolled ? (
                      <span className="face-enrolled">✓ Face Enrolled</span>
                    ) : (
                      <Link
                        to={`/students/${student.id}/enroll-face`}
                        state={{ student }}
                        className="enroll-button"
                      >
                        Enroll Face
                      </Link>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default StudentList;
