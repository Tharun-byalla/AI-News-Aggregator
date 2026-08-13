import React, { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";

function Login() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        username: "",
        password: "",
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    // =========================
    // HANDLE INPUT
    // =========================

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });

        setError("");
    };

    // =========================
    // LOGIN
    // =========================

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");

        // Validate
        if (!formData.username || !formData.password) {
            setError("Please enter username and password.");
            return;
        }

        try {
            setLoading(true);

            const response = await axios.post(
                "http://127.0.0.1:8000/api/accounts/login/",
                {
                    username: formData.username,
                    password: formData.password,
                }
            );

            console.log("LOGIN RESPONSE:", response.data);

            // =========================
            // GET TOKENS
            // =========================

            const accessToken =
                response.data.access ||
                response.data.access_token;

            const refreshToken =
                response.data.refresh ||
                response.data.refresh_token;

            if (!accessToken) {
                setError(
                    "Login successful, but access token was not received."
                );
                return;
            }

            // =========================
            // SAVE LOGIN DATA
            // =========================

            localStorage.setItem(
                "access_token",
                accessToken
            );

            localStorage.setItem(
                "access",
                accessToken
            );

            if (refreshToken) {
                localStorage.setItem(
                    "refresh_token",
                    refreshToken
                );

                localStorage.setItem(
                    "refresh",
                    refreshToken
                );
            }

            localStorage.setItem(
                "username",
                formData.username
            );

            localStorage.setItem(
                "isLoggedIn",
                "true"
            );

            // =========================
            // TELL NAVBAR LOGIN CHANGED
            // =========================

            window.dispatchEvent(
                new Event("authChanged")
            );

            // =========================
            // GO TO DASHBOARD
            // =========================

            navigate("/dashboard");

        } catch (error) {
            console.error(
                "LOGIN ERROR:",
                error.response?.data || error.message
            );

            if (error.response) {
                const data = error.response.data;

                if (data.detail) {
                    setError(data.detail);
                } else if (data.non_field_errors) {
                    setError(
                        Array.isArray(data.non_field_errors)
                            ? data.non_field_errors.join(" ")
                            : data.non_field_errors
                    );
                } else if (data.username) {
                    setError(
                        Array.isArray(data.username)
                            ? data.username.join(" ")
                            : data.username
                    );
                } else if (data.password) {
                    setError(
                        Array.isArray(data.password)
                            ? data.password.join(" ")
                            : data.password
                    );
                } else {
                    setError(
                        JSON.stringify(data)
                    );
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

    // =========================
    // UI
    // =========================

    return (
        <div className="login-page">

            <div className="login-card">

                {/* LOGO */}

                <div className="login-logo">
                    🤖
                </div>

                <h1>
                    Welcome Back
                </h1>

                <p className="login-subtitle">
                    Login to AI News Aggregator
                </p>

                {/* ERROR */}

                {error && (
                    <div className="login-error">
                        ⚠️ {error}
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
                            autoComplete="username"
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
                            autoComplete="current-password"
                        />

                    </div>

                    {/* LOGIN BUTTON */}

                    <button
                        type="submit"
                        className="login-submit"
                        disabled={loading}
                    >
                        {loading
                            ? "Logging in..."
                            : "Login"}
                    </button>

                </form>

                {/* REGISTER LINK */}

                <div className="register-section">

                    <span>
                        Don't have an account?
                    </span>

                    <Link to="/register">
                        Register
                    </Link>

                </div>

            </div>

            {/* FOOTER */}

            <div className="login-footer">
                🤖 AI News Aggregator
            </div>

            <style>{`

                * {
                    box-sizing: border-box;
                }

                .login-page {
                    min-height: 100vh;
                    background: #f4f7fb;

                    display: flex;
                    flex-direction: column;

                    align-items: center;
                    justify-content: center;

                    padding: 30px 20px;
                }

                .login-card {
                    width: 100%;
                    max-width: 420px;

                    background: white;

                    padding: 40px;

                    border-radius: 18px;

                    box-shadow:
                        0 10px 35px
                        rgba(15, 23, 42, 0.10);

                    border: 1px solid #e2e8f0;
                }

                .login-logo {
                    width: 64px;
                    height: 64px;

                    margin: 0 auto 15px;

                    display: flex;
                    align-items: center;
                    justify-content: center;

                    background: #eff6ff;

                    border-radius: 16px;

                    font-size: 32px;
                }

                .login-card h1 {
                    text-align: center;

                    margin: 0;

                    color: #0f172a;

                    font-size: 30px;
                    font-weight: 800;
                }

                .login-subtitle {
                    text-align: center;

                    color: #64748b;

                    margin: 8px 0 25px;

                    font-size: 14px;
                }

                .login-error {
                    background: #fef2f2;

                    border: 1px solid #fecaca;

                    color: #dc2626;

                    padding: 12px 14px;

                    border-radius: 9px;

                    margin-bottom: 20px;

                    font-size: 13px;

                    line-height: 1.5;
                }

                .form-group {
                    margin-bottom: 18px;
                }

                .form-group label {
                    display: block;

                    margin-bottom: 7px;

                    color: #0f172a;

                    font-size: 14px;

                    font-weight: 700;
                }

                .form-group input {
                    width: 100%;

                    padding: 13px 14px;

                    border: 1px solid #cbd5e1;

                    border-radius: 9px;

                    outline: none;

                    font-size: 14px;

                    color: #0f172a;

                    background: white;

                    transition: 0.2s;
                }

                .form-group input:focus {
                    border-color: #2563eb;

                    box-shadow:
                        0 0 0 3px
                        rgba(37, 99, 235, 0.12);
                }

                .login-submit {
                    width: 100%;

                    border: none;

                    padding: 13px;

                    border-radius: 9px;

                    background: #2563eb;

                    color: white;

                    font-size: 16px;

                    font-weight: 700;

                    cursor: pointer;

                    margin-top: 5px;

                    transition: 0.2s;
                }

                .login-submit:hover {
                    background: #1d4ed8;

                    transform: translateY(-1px);
                }

                .login-submit:disabled {
                    opacity: 0.6;

                    cursor: not-allowed;

                    transform: none;
                }

                .register-section {
                    text-align: center;

                    margin-top: 25px;

                    font-size: 14px;

                    color: #64748b;
                }

                .register-section a {
                    margin-left: 6px;

                    color: #2563eb;

                    font-weight: 700;

                    text-decoration: none;
                }

                .register-section a:hover {
                    text-decoration: underline;
                }

                .login-footer {
                    margin-top: 20px;

                    color: #94a3b8;

                    font-size: 12px;
                }

                @media (max-width: 500px) {

                    .login-card {
                        padding: 30px 22px;
                    }

                    .login-card h1 {
                        font-size: 26px;
                    }

                }

            `}</style>

        </div>
    );
}

export default Login;