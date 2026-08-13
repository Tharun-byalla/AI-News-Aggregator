import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";

const API_BASE_URL = "http://127.0.0.1:8000";

function Profile() {
    const navigate = useNavigate();

    const [profile, setProfile] = useState({
        id: "",
        username: "",
        email: "",
        first_name: "",
        last_name: "",
        phone_number: "",
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // ============================================================
    // GET TOKEN
    // ============================================================

    const getToken = () => {
        return (
            localStorage.getItem("access_token") ||
            localStorage.getItem("access")
        );
    };

    // ============================================================
    // LOAD PROFILE
    // ============================================================

    const loadProfile = async () => {
        const token = getToken();

        if (!token) {
            navigate("/login");
            return;
        }

        try {
            setLoading(true);
            setError("");

            const response = await axios.get(
                `${API_BASE_URL}/api/accounts/profile/`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            console.log("Profile API:", response.data);

            setProfile({
                id: response.data.id || "",
                username: response.data.username || "",
                email: response.data.email || "",
                first_name: response.data.first_name || "",
                last_name: response.data.last_name || "",
                phone_number:
                    response.data.phone_number || "",
            });
        } catch (err) {
            console.error(
                "Profile error:",
                err.response?.data || err.message
            );

            // Unauthorized
            if (err.response?.status === 401) {
                localStorage.removeItem("access");
                localStorage.removeItem("access_token");
                localStorage.removeItem("refresh");

                navigate("/login");
                return;
            }

            setError(
                err.response?.data?.detail ||
                "Unable to load profile."
            );
        } finally {
            setLoading(false);
        }
    };

    // ============================================================
    // LOAD ON PAGE OPEN
    // ============================================================

    useEffect(() => {
        loadProfile();
    }, []);

    // ============================================================
    // LOGOUT
    // ============================================================

    const handleLogout = () => {
        localStorage.removeItem("access");
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh");

        navigate("/login");
    };

    // ============================================================
    // FULL NAME
    // ============================================================

    const fullName =
        `${profile.first_name} ${profile.last_name}`.trim();

    // ============================================================
    // LOADING
    // ============================================================

    if (loading) {
        return (
            <div className="profile-layout">

                <Sidebar />

                <main className="profile-main">

                    <div className="profile-loading">

                        <div className="spinner"></div>

                        <h2>
                            Loading Profile...
                        </h2>

                        <p>
                            Getting your account information.
                        </p>

                    </div>

                </main>

                <style>{`

                    * {
                        box-sizing: border-box;
                    }

                    .profile-layout {
                        min-height: 100vh;
                        background: #f8fafc;
                    }

                    .profile-main {
                        margin-left: 250px;
                        min-height: 100vh;
                        padding: 40px;
                    }

                    .profile-loading {
                        min-height: 70vh;

                        display: flex;
                        flex-direction: column;

                        justify-content: center;
                        align-items: center;

                        text-align: center;
                    }

                    .spinner {
                        width: 45px;
                        height: 45px;

                        border: 4px solid #dbeafe;
                        border-top-color: #2563eb;

                        border-radius: 50%;

                        animation:
                            spin 0.8s linear infinite;
                    }

                    .profile-loading h2 {
                        color: #0f172a;
                        margin: 20px 0 8px;
                    }

                    .profile-loading p {
                        color: #64748b;
                    }

                    @keyframes spin {
                        to {
                            transform: rotate(360deg);
                        }
                    }

                    @media (max-width: 800px) {
                        .profile-main {
                            margin-left: 70px;
                            padding: 25px 18px;
                        }
                    }

                `}</style>

            </div>
        );
    }

    // ============================================================
    // PROFILE PAGE
    // ============================================================

    return (
        <div className="profile-layout">

            <Sidebar />

            <main className="profile-main">

                {/* HEADER */}

                <div className="profile-header">

                    <div>

                        <span className="profile-label">
                            ACCOUNT
                        </span>

                        <h1>
                            My Profile
                        </h1>

                        <p>
                            View and manage your account
                            information.
                        </p>

                    </div>

                    <button
                        className="refresh-button"
                        onClick={loadProfile}
                    >
                        🔄 Refresh
                    </button>

                </div>

                {/* ERROR */}

                {error && (
                    <div className="error-card">
                        ⚠️ {error}
                    </div>
                )}

                {/* PROFILE CARD */}

                <div className="profile-card">

                    {/* PROFILE TOP */}

                    <div className="profile-top">

                        <div className="profile-avatar">
                            👤
                        </div>

                        <div className="profile-identity">

                            <h2>
                                {fullName ||
                                    profile.username ||
                                    "User"}
                            </h2>

                            <p>
                                @{profile.username ||
                                    "username"}
                            </p>

                        </div>

                    </div>

                    {/* INFORMATION */}

                    <div className="profile-info">

                        <div className="info-item">

                            <span className="info-icon">
                                🆔
                            </span>

                            <div>
                                <label>
                                    User ID
                                </label>

                                <strong>
                                    {profile.id ||
                                        "Not available"}
                                </strong>
                            </div>

                        </div>

                        <div className="info-item">

                            <span className="info-icon">
                                👤
                            </span>

                            <div>
                                <label>
                                    Username
                                </label>

                                <strong>
                                    {profile.username ||
                                        "Not available"}
                                </strong>
                            </div>

                        </div>

                        <div className="info-item">

                            <span className="info-icon">
                                📧
                            </span>

                            <div>
                                <label>
                                    Email
                                </label>

                                <strong>
                                    {profile.email ||
                                        "Not available"}
                                </strong>
                            </div>

                        </div>

                        <div className="info-item">

                            <span className="info-icon">
                                📝
                            </span>

                            <div>
                                <label>
                                    First Name
                                </label>

                                <strong>
                                    {profile.first_name ||
                                        "Not provided"}
                                </strong>
                            </div>

                        </div>

                        <div className="info-item">

                            <span className="info-icon">
                                📝
                            </span>

                            <div>
                                <label>
                                    Last Name
                                </label>

                                <strong>
                                    {profile.last_name ||
                                        "Not provided"}
                                </strong>
                            </div>

                        </div>

                        <div className="info-item">

                            <span className="info-icon">
                                📱
                            </span>

                            <div>
                                <label>
                                    Phone Number
                                </label>

                                <strong>
                                    {profile.phone_number ||
                                        "Not provided"}
                                </strong>
                            </div>

                        </div>

                    </div>

                    {/* ACTIONS */}

                    <div className="profile-actions">

                        <button
                            className="dashboard-button"
                            onClick={() =>
                                navigate("/dashboard")
                            }
                        >
                            ← Back to Dashboard
                        </button>

                        <button
                            className="logout-button"
                            onClick={handleLogout}
                        >
                            🚪 Logout
                        </button>

                    </div>

                </div>

            </main>

            <style>{`

                * {
                    box-sizing: border-box;
                }

                .profile-layout {
                    min-height: 100vh;
                    background: #f8fafc;
                }

                .profile-main {
                    margin-left: 250px;
                    min-height: 100vh;
                    padding: 40px;
                }

                /* HEADER */

                .profile-header {
                    max-width: 1000px;
                    margin: 0 auto 30px;

                    display: flex;
                    justify-content: space-between;
                    align-items: center;

                    gap: 20px;
                }

                .profile-label {
                    color: #2563eb;

                    font-size: 11px;
                    font-weight: 800;

                    letter-spacing: 2px;
                }

                .profile-header h1 {
                    margin: 8px 0;

                    color: #0f172a;

                    font-size: 34px;
                }

                .profile-header p {
                    margin: 0;

                    color: #64748b;
                }

                /* REFRESH */

                .refresh-button {
                    border: none;

                    background: #2563eb;
                    color: white;

                    padding: 12px 18px;

                    border-radius: 10px;

                    font-weight: 700;

                    cursor: pointer;
                }

                .refresh-button:hover {
                    background: #1d4ed8;
                }

                /* ERROR */

                .error-card {
                    max-width: 1000px;

                    margin: 0 auto 20px;

                    padding: 15px;

                    background: #fef2f2;

                    border: 1px solid #fecaca;

                    color: #991b1b;

                    border-radius: 10px;
                }

                /* PROFILE CARD */

                .profile-card {
                    max-width: 1000px;

                    margin: auto;

                    background: white;

                    border: 1px solid #e2e8f0;

                    border-radius: 20px;

                    overflow: hidden;

                    box-shadow:
                        0 10px 30px
                        rgba(15, 23, 42, 0.06);
                }

                /* PROFILE TOP */

                .profile-top {
                    padding: 35px;

                    background:
                        linear-gradient(
                            135deg,
                            #172554,
                            #2563eb
                        );

                    color: white;

                    display: flex;

                    align-items: center;

                    gap: 20px;
                }

                .profile-avatar {
                    width: 90px;
                    height: 90px;

                    display: flex;

                    align-items: center;
                    justify-content: center;

                    background:
                        rgba(255,255,255,0.15);

                    border:
                        2px solid
                        rgba(255,255,255,0.3);

                    border-radius: 50%;

                    font-size: 42px;
                }

                .profile-identity h2 {
                    margin: 0 0 6px;

                    font-size: 26px;
                }

                .profile-identity p {
                    margin: 0;

                    color: #bfdbfe;
                }

                /* INFORMATION */

                .profile-info {
                    padding: 30px;

                    display: grid;

                    grid-template-columns:
                        repeat(2, 1fr);

                    gap: 20px;
                }

                .info-item {
                    padding: 18px;

                    border:
                        1px solid
                        #e2e8f0;

                    border-radius: 12px;

                    display: flex;

                    align-items: center;

                    gap: 14px;
                }

                .info-icon {
                    width: 42px;
                    height: 42px;

                    flex-shrink: 0;

                    display: flex;

                    align-items: center;
                    justify-content: center;

                    background: #eff6ff;

                    border-radius: 10px;

                    font-size: 19px;
                }

                .info-item label {
                    display: block;

                    color: #64748b;

                    font-size: 11px;

                    margin-bottom: 5px;
                }

                .info-item strong {
                    display: block;

                    color: #0f172a;

                    font-size: 14px;

                    word-break: break-word;
                }

                /* ACTIONS */

                .profile-actions {
                    padding: 0 30px 30px;

                    display: flex;

                    justify-content: flex-end;

                    gap: 12px;
                }

                .dashboard-button,
                .logout-button {
                    border: none;

                    padding: 12px 18px;

                    border-radius: 9px;

                    font-weight: 700;

                    cursor: pointer;
                }

                .dashboard-button {
                    background: #eff6ff;

                    color: #2563eb;
                }

                .dashboard-button:hover {
                    background: #dbeafe;
                }

                .logout-button {
                    background: #fee2e2;

                    color: #b91c1c;
                }

                .logout-button:hover {
                    background: #fecaca;
                }

                /* RESPONSIVE */

                @media (max-width: 800px) {

                    .profile-main {
                        margin-left: 70px;

                        padding: 25px 18px;
                    }

                    .profile-header {
                        align-items: flex-start;

                        flex-direction: column;
                    }

                    .refresh-button {
                        width: 100%;
                    }

                    .profile-info {
                        grid-template-columns: 1fr;

                        padding: 20px;
                    }

                    .profile-top {
                        padding: 25px;

                        flex-direction: column;

                        text-align: center;
                    }

                    .profile-actions {
                        padding: 0 20px 20px;

                        flex-direction: column;
                    }

                    .dashboard-button,
                    .logout-button {
                        width: 100%;
                    }
                }

            `}</style>

        </div>
    );
}

export default Profile;