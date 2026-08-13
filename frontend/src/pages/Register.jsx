import React, { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";

function Register() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        username: "",
        password: "",
        confirm_password: "",
    });

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });

        setError("");
        setSuccess("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (
            !formData.username.trim() ||
            !formData.password ||
            !formData.confirm_password
        ) {
            setError("Please fill in all fields.");
            return;
        }

        if (formData.password !== formData.confirm_password) {
            setError("Passwords do not match.");
            return;
        }

        try {
            setLoading(true);

            const response = await axios.post(
                "http://127.0.0.1:8000/api/accounts/register/",
                {
                    username: formData.username,
                    password: formData.password,
                    confirm_password: formData.confirm_password,
                }
            );

            console.log("Registration successful:", response.data);

            setSuccess(
                "Registration successful! Redirecting to Login..."
            );

            setFormData({
                username: "",
                password: "",
                confirm_password: "",
            });

            // Go to login after 1.5 seconds
            setTimeout(() => {
                navigate("/login");
            }, 1500);

        } catch (error) {
            console.error("Registration error:", error);

            if (error.response) {
                const data = error.response.data;

                if (typeof data === "object") {
                    const messages = Object.entries(data)
                        .map(([key, value]) => {
                            if (Array.isArray(value)) {
                                return `${key}: ${value.join(", ")}`;
                            }

                            return `${key}: ${value}`;
                        })
                        .join(" | ");

                    setError(messages);
                } else {
                    setError(String(data));
                }

            } else if (error.request) {
                setError(
                    "Django server is not responding. Please start the Django server."
                );
            } else {
                setError(error.message);
            }

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="register-page">

            <div className="register-card">

                {/* LOGO */}

                <div className="register-logo">
                    🤖
                </div>

                <h1>
                    Create Account
                </h1>

                <p className="register-subtitle">
                    Register for AI News Aggregator
                </p>

                {/* ERROR */}

                {error && (
                    <div className="register-error">
                        ⚠️ {error}
                    </div>
                )}

                {/* SUCCESS */}

                {success && (
                    <div className="register-success">
                        ✅ {success}
                    </div>
                )}

                {/* FORM */}

                <form onSubmit={handleSubmit}>

                    {/* USERNAME */}

                    <div className="form-group">

                        <label>
                            Username
                        </label>

                        <input
                            type="text"
                            name="username"
                            placeholder="Enter username"
                            value={formData.username}
                            onChange={handleChange}
                            disabled={loading}
                        />

                    </div>

                    {/* PASSWORD */}

                    <div className="form-group">

                        <label>
                            Password
                        </label>

                        <input
                            type="password"
                            name="password"
                            placeholder="Enter password"
                            value={formData.password}
                            onChange={handleChange}
                            disabled={loading}
                        />

                    </div>

                    {/* CONFIRM PASSWORD */}

                    <div className="form-group">

                        <label>
                            Confirm Password
                        </label>

                        <input
                            type="password"
                            name="confirm_password"
                            placeholder="Confirm password"
                            value={formData.confirm_password}
                            onChange={handleChange}
                            disabled={loading}
                        />

                    </div>

                    {/* REGISTER BUTTON */}

                    <button
                        type="submit"
                        className="register-button"
                        disabled={loading}
                    >
                        {loading
                            ? "Creating Account..."
                            : "Register"}
                    </button>

                </form>

                {/* LOGIN OPTION */}

                <div className="login-option">

                    <span>
                        Already have an account?
                    </span>

                    <Link
                        to="/login"
                        className="login-link"
                    >
                        Login
                    </Link>

                </div>

            </div>

            {/* FOOTER */}

            <div className="register-footer">

                <strong>
                    🤖 AI News Aggregator
                </strong>

                <span>
                    Intelligent news analysis platform
                </span>

                <small>
                    © {new Date().getFullYear()} AI News Aggregator
                </small>

            </div>

            <style>{`

                * {
                    box-sizing: border-box;
                }

                .register-page {
                    min-height: 100vh;
                    background: #f4f7fb;

                    display: flex;
                    flex-direction: column;

                    justify-content: center;
                    align-items: center;

                    padding: 40px 20px;
                }

                .register-card {
                    width: 100%;
                    max-width: 430px;

                    background: white;

                    padding: 38px;

                    border-radius: 18px;

                    box-shadow:
                        0 10px 35px
                        rgba(15, 23, 42, 0.10);
                }

                .register-logo {
                    width: 60px;
                    height: 60px;

                    margin: 0 auto 15px;

                    display: flex;
                    align-items: center;
                    justify-content: center;

                    background: #eff6ff;

                    border-radius: 15px;

                    font-size: 30px;
                }

                .register-card h1 {
                    margin: 0;

                    text-align: center;

                    color: #0f172a;

                    font-size: 30px;
                }

                .register-subtitle {
                    text-align: center;

                    color: #64748b;

                    margin: 8px 0 25px;

                    font-size: 14px;
                }

                .register-error {
                    background: #fef2f2;

                    color: #dc2626;

                    border: 1px solid #fecaca;

                    padding: 12px;

                    border-radius: 8px;

                    margin-bottom: 18px;

                    font-size: 13px;
                }

                .register-success {
                    background: #ecfdf5;

                    color: #15803d;

                    border: 1px solid #bbf7d0;

                    padding: 12px;

                    border-radius: 8px;

                    margin-bottom: 18px;

                    font-size: 13px;
                }

                .form-group {
                    margin-bottom: 18px;
                }

                .form-group label {
                    display: block;

                    margin-bottom: 7px;

                    color: #0f172a;

                    font-weight: 600;

                    font-size: 14px;
                }

                .form-group input {
                    width: 100%;

                    padding: 13px 14px;

                    border: 1px solid #cbd5e1;

                    border-radius: 9px;

                    outline: none;

                    font-size: 14px;

                    transition: 0.2s;
                }

                .form-group input:focus {
                    border-color: #2563eb;

                    box-shadow:
                        0 0 0 3px
                        rgba(37, 99, 235, 0.10);
                }

                .form-group input:disabled {
                    background: #f1f5f9;

                    cursor: not-allowed;
                }

                .register-button {
                    width: 100%;

                    padding: 13px;

                    border: none;

                    border-radius: 9px;

                    background: #2563eb;

                    color: white;

                    font-size: 16px;

                    font-weight: 700;

                    cursor: pointer;

                    transition: 0.2s;
                }

                .register-button:hover {
                    background: #1d4ed8;
                }

                .register-button:disabled {
                    opacity: 0.65;

                    cursor: not-allowed;
                }

                .login-option {
                    margin-top: 23px;

                    padding-top: 20px;

                    border-top: 1px solid #e2e8f0;

                    display: flex;

                    justify-content: center;

                    align-items: center;

                    gap: 6px;

                    font-size: 14px;

                    color: #64748b;
                }

                .login-link {
                    color: #2563eb;

                    font-weight: 700;

                    text-decoration: none;

                    cursor: pointer;
                }

                .login-link:hover {
                    text-decoration: underline;
                }

                .register-footer {
                    margin-top: 25px;

                    display: flex;

                    flex-direction: column;

                    align-items: center;

                    gap: 5px;

                    color: #64748b;

                    font-size: 13px;
                }

                .register-footer strong {
                    color: #0f172a;

                    font-size: 14px;
                }

                .register-footer small {
                    margin-top: 5px;

                    color: #94a3b8;
                }

                @media (max-width: 500px) {

                    .register-page {
                        padding: 25px 15px;
                    }

                    .register-card {
                        padding: 28px 22px;
                    }

                    .register-card h1 {
                        font-size: 26px;
                    }

                }

            `}</style>

        </div>
    );
}

export default Register;