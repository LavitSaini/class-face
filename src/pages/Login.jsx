import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";


const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const { login } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // --------------------------------------------------------
  // Handle input changes
  // --------------------------------------------------------

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (error) {
      setError("");
    }
  };

  // --------------------------------------------------------
  // Handle login
  // --------------------------------------------------------

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");

    if (!formData.email.trim() || !formData.password) {
      setError("Please enter email and password.");

      return;
    }

    try {
      setLoading(true);

      await login(formData.email.trim(), formData.password);

      const redirectTo = location.state?.from?.pathname || "/dashboard";

      navigate(redirectTo, {
        replace: true,
      });
    } catch (error) {
      setError(error.message || "Invalid email or password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        {/* Header */}

        <div className="auth-header">
          <h1>Teacher Login</h1>

          <p>Login to manage attendance</p>
        </div>

        {/* Error */}

        {error && <div className="auth-error">{error}</div>}

        {/* Form */}

        <form className="auth-form" onSubmit={handleSubmit}>
          {/* Email */}

          <div className="form-group">
            <label htmlFor="email">Email</label>

            <input
              id="email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="teacher@example.com"
              autoComplete="email"
              disabled={loading}
            />
          </div>

          {/* Password */}

          <div className="form-group">
            <label htmlFor="password">Password</label>

            <input
              id="password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              autoComplete="current-password"
              disabled={loading}
            />
          </div>

          {/* Submit */}

          <button
            type="submit"
            className="auth-submit-button"
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        {/* Register */}

        <div className="auth-footer">
          <span>Don't have a teacher account?</span>

          <Link to="/register">Create account</Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
