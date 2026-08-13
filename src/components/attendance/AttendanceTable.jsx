function AttendanceTable({ students = [] }) {
  return (
    <div className="attendance-table-container">
      <div className="attendance-table-header">
        <div>
          <h3>Student Attendance</h3>

          <p>Live attendance status</p>
        </div>
      </div>

      <div className="attendance-table-wrapper">
        <table className="attendance-table">
          <thead>
            <tr>
              <th>Student</th>

              <th>Roll Number</th>

              <th>Department</th>

              <th>Status</th>

              <th>Marked At</th>
            </tr>
          </thead>

          <tbody>
            {students.length === 0 ? (
              <tr>
                <td colSpan="5" className="attendance-empty">
                  No students found.
                </td>
              </tr>
            ) : (
              students.map((student) => (
                <tr key={student.student_id}>
                  <td>
                    <strong>{student.name}</strong>
                  </td>

                  <td>{student.roll_number || "—"}</td>

                  <td>{student.department || "—"}</td>

                  <td>
                    <span
                      className={
                        student.status === "PRESENT"
                          ? "attendance-status present"
                          : "attendance-status absent"
                      }
                    >
                      {student.status}
                    </span>
                  </td>

                  <td>
                    {student.marked_at
                      ? new Date(student.marked_at).toLocaleTimeString()
                      : "—"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AttendanceTable;
