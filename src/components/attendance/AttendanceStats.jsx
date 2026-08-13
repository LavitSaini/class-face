function AttendanceStats({
  totalStudents,
  presentStudents,
  absentStudents,
}) {
  return (
    <div className="attendance-stats">

      <div className="attendance-stat-card">
        <span className="attendance-stat-label">
          Total Students
        </span>

        <strong className="attendance-stat-value">
          {totalStudents}
        </strong>
      </div>


      <div className="attendance-stat-card">
        <span className="attendance-stat-label">
          Present
        </span>

        <strong className="attendance-stat-value">
          {presentStudents}
        </strong>
      </div>


      <div className="attendance-stat-card">
        <span className="attendance-stat-label">
          Absent
        </span>

        <strong className="attendance-stat-value">
          {absentStudents}
        </strong>
      </div>

    </div>
  );
}

export default AttendanceStats;