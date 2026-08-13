import { Route, Routes } from "react-router-dom";

import Dashboard from "./pages/Dashboard";
import Students from "./pages/Students";
import FaceEnrollment from "./pages/FaceEnrollment";
import Attendance from "./pages/Attendance";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Sessions from "./pages/Sessions";
import SessionDetails from "./pages/SessionDetails";
import Reports from "./pages/Reports";
import Home from "./pages/Home";

import ProtectedRoute from "./components/auth/ProtectedRoute";

function App() {
  return (
    <div>
      <main className="main-content">
        <Routes>
          {/* ==================================================
              PUBLIC ROUTES
          ================================================== */}

          <Route path="/" element={<Home />} />

          <Route path="/login" element={<Login />} />

          <Route path="/register" element={<Register />} />

          {/* ==================================================
              PROTECTED ROUTES
          ================================================== */}

          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<Dashboard />} />

            <Route path="/students" element={<Students />} />

            <Route
              path="/students/:studentId/enroll-face"
              element={<FaceEnrollment />}
            />

            <Route path="/attendance" element={<Attendance />} />

            <Route path="/sessions" element={<Sessions />} />

            <Route path="/sessions/:sessionId" element={<SessionDetails />} />

            <Route path="/reports" element={<Reports />} />
          </Route>
        </Routes>
      </main>
    </div>
  );
}

export default App;
