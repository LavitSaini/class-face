import { useState } from "react";
import {
    Link,
    useNavigate,
} from "react-router-dom";

import { registerTeacher } from "../services/authApi";


const Register = () => {

    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        registration_key: "",
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");


    // --------------------------------------------------------
    // Handle input changes
    // --------------------------------------------------------

    const handleChange = (event) => {

        const {
            name,
            value,
        } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));

        setError("");
        setSuccess("");
    };


    // --------------------------------------------------------
    // Handle registration
    // --------------------------------------------------------

    const handleSubmit = async (event) => {

        event.preventDefault();

        setError("");
        setSuccess("");


        if (
            !formData.name.trim() ||
            !formData.email.trim() ||
            !formData.password ||
            !formData.registration_key
        ) {

            setError(
                "Please fill in all fields."
            );

            return;
        }


        try {

            setLoading(true);

            await registerTeacher({
                name: formData.name.trim(),
                email: formData.email.trim(),
                password: formData.password,
                registration_key: formData.registration_key,
            });


            setSuccess(
                "Teacher account created successfully."
            );


            setTimeout(() => {
                navigate("/login");
            }, 1000);


        } catch (error) {

            setError(
                error.message ||
                "Teacher registration failed."
            );

        } finally {

            setLoading(false);
        }
    };


    return (
        <div className="register-page">

            <div className="register-card">

                {/* Header */}

                <div className="register-header">

                    <h1>
                        Create Teacher Account
                    </h1>

                    <p>
                        Authorized teachers only
                    </p>

                </div>


                {/* Error */}

                {error && (
                    <div className="register-error">
                        {error}
                    </div>
                )}


                {/* Success */}

                {success && (
                    <div className="register-success">
                        {success}
                    </div>
                )}


                {/* Form */}

                <form
                    className="register-form"
                    onSubmit={handleSubmit}
                >

                    {/* Name */}

                    <div className="register-form-group">

                        <label htmlFor="name">
                            Full Name
                        </label>

                        <input
                            id="name"
                            name="name"
                            type="text"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="Enter your name"
                            autoComplete="name"
                            disabled={loading}
                        />

                    </div>


                    {/* Email */}

                    <div className="register-form-group">

                        <label htmlFor="email">
                            Email
                        </label>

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

                    <div className="register-form-group">

                        <label htmlFor="password">
                            Password
                        </label>

                        <input
                            id="password"
                            name="password"
                            type="password"
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="Create a password"
                            autoComplete="new-password"
                            disabled={loading}
                        />

                    </div>


                    {/* Private key */}

                    <div className="register-form-group">

                        <label htmlFor="private_key">
                            Private Registration Key
                        </label>

                        <input
                            id="private_key"
                            name="registration_key"
                            type="password"
                            value={formData.registration_key}
                            onChange={handleChange}
                            placeholder="Enter registration key"
                            autoComplete="off"
                            disabled={loading}
                        />

                        <small>
                            An authorized registration key is
                            required to create a teacher account.
                        </small>

                    </div>


                    {/* Submit */}

                    <button
                        type="submit"
                        className="register-submit-button"
                        disabled={loading}
                    >

                        {loading
                            ? "Creating account..."
                            : "Create Account"
                        }

                    </button>

                </form>


                {/* Footer */}

                <div className="register-footer">

                    <span>
                        Already have an account?
                    </span>

                    <Link to="/login">
                        Login
                    </Link>

                </div>

            </div>

        </div>
    );
};


export default Register;