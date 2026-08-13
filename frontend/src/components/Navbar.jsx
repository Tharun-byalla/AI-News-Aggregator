import React from "react";
import { Link, useNavigate } from "react-router-dom";

function Navbar() {
    const navigate = useNavigate();

    const isLoggedIn = !!localStorage.getItem("access_token");
    const username = localStorage.getItem("username");

    const handleLogout = () => {
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        localStorage.removeItem("username");

        navigate("/login");
    };

    return (
        <nav className="navbar">
            <div className="navbar-container">

                {/* Logo */}
                <Link to="/" className="navbar-logo">
                    📰 <span>AI News</span>
                </Link>

                {/* Navigation */}
                <div className="navbar-links">

                    <Link to="/" className="nav-link">
                        Home
                    </Link>

                    <Link to="/recommendations" className="nav-link">
                        Recommendations
                    </Link>

                    <Link to="/dashboard" className="nav-link">
                        Dashboard
                    </Link>

                    {!isLoggedIn ? (
                        <>
                            <Link to="/login" className="nav-link">
                                Login
                            </Link>

                            <Link to="/register" className="register-btn">
                                Register
                            </Link>
                        </>
                    ) : (
                        <>
                            <span className="welcome-user">
                                👤 {username}
                            </span>

                            <button
                                onClick={handleLogout}
                                className="logout-btn"
                            >
                                Logout
                            </button>
                        </>
                    )}

                </div>
            </div>
        </nav>
    );
}

export default Navbar;