import StudentForm from "../components/student/StudentForm";
import StudentList from "../components/student/StudentList";

function Students() {
  return (
    <div className="students-page">

      <StudentForm />

      <StudentList />

    </div>
  );
}

export default Students;