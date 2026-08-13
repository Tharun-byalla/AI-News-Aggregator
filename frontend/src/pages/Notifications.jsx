import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";

const API_BASE_URL = "http://127.0.0.1:8000";

function Notifications() {
    const navigate = useNavigate();

    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // ============================================================
    // TOKEN
    // ============================================================

    const getToken = () => {
        return (
            localStorage.getItem("access_token") ||
            localStorage.getItem("access")
        );
    };

    // ============================================================
    // LOAD NOTIFICATIONS
    // ============================================================

    const loadNotifications = async () => {
        const token = getToken();

        if (!token) {
            navigate("/login");
            return;
        }

        try {
            setLoading(true);
            setError("");

            const response = await axios.get(
                `${API_BASE_URL}/api/notifications/`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            console.log(
                "Notifications API:",
                response.data
            );

            setNotifications(
                response.data.notifications || []
            );

            setUnreadCount(
                response.data.unread_count || 0
            );

        } catch (err) {
            console.error(
                "Notifications error:",
                err.response?.data || err.message
            );

            if (err.response?.status === 401) {
                localStorage.removeItem("access");
                localStorage.removeItem("access_token");
                localStorage.removeItem("refresh");

                navigate("/login");
                return;
            }

            setError(
                err.response?.data?.detail ||
                "Unable to load notifications."
            );
        } finally {
            setLoading(false);
        }
    };

    // ============================================================
    // LOAD ON PAGE OPEN
    // ============================================================

    useEffect(() => {
        loadNotifications();
    }, []);

    // ============================================================
    // MARK ONE AS READ
    // ============================================================

    const markAsRead = async (id) => {
        const token = getToken();

        try {
            await axios.put(
                `${API_BASE_URL}/api/notifications/${id}/read/`,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            loadNotifications();

        } catch (err) {
            console.error(
                "Mark read error:",
                err.response?.data || err.message
            );
        }
    };

    // ============================================================
    // MARK ALL AS READ
    // ============================================================

    const markAllAsRead = async () => {
        const token = getToken();

        try {
            await axios.put(
                `${API_BASE_URL}/api/notifications/read-all/`,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            loadNotifications();

        } catch (err) {
            console.error(
                "Mark all read error:",
                err.response?.data || err.message
            );
        }
    };

    // ============================================================
    // DELETE
    // ============================================================

    const deleteNotification = async (id) => {
        const token = getToken();

        try {
            await axios.delete(
                `${API_BASE_URL}/api/notifications/${id}/delete/`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            loadNotifications();

        } catch (err) {
            console.error(
                "Delete notification error:",
                err.response?.data || err.message
            );
        }
    };

    // ============================================================
    // DATE FORMAT
    // ============================================================

    const formatDate = (date) => {
        if (!date) {
            return "";
        }

        return new Date(date).toLocaleString();
    };

    // ============================================================
    // LOADING
    // ============================================================

    if (loading) {
        return (
            <div className="notifications-layout">
                <Sidebar />

                <main className="notifications-main">
                    <div className="loading-container">
                        <div className="spinner"></div>

                        <h2>
                            Loading Notifications...
                        </h2>

                        <p>
                            Checking your latest activity.
                        </p>
                    </div>
                </main>

                <style>{styles}</style>
            </div>
        );
    }

    // ============================================================
    // PAGE
    // ============================================================

    return (
        <div className="notifications-layout">

            <Sidebar />

            <main className="notifications-main">

                {/* HEADER */}

                <div className="notifications-header">

                    <div>
                        <span className="page-label">
                            ACCOUNT
                        </span>

                        <h1>
                            Notifications
                        </h1>

                        <p>
                            Stay updated with your latest
                            AI News Aggregator activity.
                        </p>
                    </div>

                    <button
                        className="refresh-button"
                        onClick={loadNotifications}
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

                {/* STAT CARDS */}

                <div className="stats-grid">

                    <div className="stat-card">

                        <div className="stat-icon">
                            🔔
                        </div>

                        <div>
                            <span>
                                TOTAL NOTIFICATIONS
                            </span>

                            <strong>
                                {notifications.length}
                            </strong>
                        </div>

                    </div>

                    <div className="stat-card">

                        <div className="stat-icon unread">
                            🔵
                        </div>

                        <div>
                            <span>
                                UNREAD
                            </span>

                            <strong>
                                {unreadCount}
                            </strong>
                        </div>

                    </div>

                </div>

                {/* ACTION */}

                {unreadCount > 0 && (
                    <div className="top-actions">

                        <button
                            onClick={markAllAsRead}
                            className="mark-all-button"
                        >
                            ✓ Mark All as Read
                        </button>

                    </div>
                )}

                {/* NOTIFICATIONS */}

                <section className="notifications-section">

                    {notifications.length === 0 ? (

                        <div className="empty-card">

                            <div className="empty-icon">
                                🔔
                            </div>

                            <h2>
                                No Notifications
                            </h2>

                            <p>
                                You don't have any
                                notifications right now.
                            </p>

                            <button
                                onClick={loadNotifications}
                                className="empty-refresh"
                            >
                                🔄 Refresh
                            </button>

                        </div>

                    ) : (

                        <div className="notification-list">

                            {notifications.map(
                                (notification) => (

                                    <div
                                        key={notification.id}
                                        className={`notification-card ${notification.is_read
                                                ? "read"
                                                : "unread"
                                            }`}
                                    >

                                        <div className="notification-icon">
                                            {notification.notification_type ===
                                                "system"
                                                ? "⚙️"
                                                : "🔔"}
                                        </div>

                                        <div className="notification-content">

                                            <div className="notification-top">

                                                <h3>
                                                    {notification.title}
                                                </h3>

                                                {!notification.is_read && (
                                                    <span className="new-badge">
                                                        NEW
                                                    </span>
                                                )}

                                            </div>

                                            <p>
                                                {notification.message}
                                            </p>

                                            <small>
                                                {formatDate(
                                                    notification.created_at
                                                )}
                                            </small>

                                            <div className="notification-actions">

                                                {!notification.is_read && (
                                                    <button
                                                        className="read-button"
                                                        onClick={() =>
                                                            markAsRead(
                                                                notification.id
                                                            )
                                                        }
                                                    >
                                                        ✓ Mark as Read
                                                    </button>
                                                )}

                                                <button
                                                    className="delete-button"
                                                    onClick={() =>
                                                        deleteNotification(
                                                            notification.id
                                                        )
                                                    }
                                                >
                                                    🗑 Delete
                                                </button>

                                            </div>

                                        </div>

                                    </div>
                                ))}

                        </div>
                    )}

                </section>

            </main>

            <style>{styles}</style>

        </div>
    );
}

const styles = `
* {
    box-sizing: border-box;
}

.notifications-layout {
    min-height: 100vh;
    background: #f8fafc;
}

.notifications-main {
    margin-left: 250px;
    min-height: 100vh;
    padding: 40px;
}

.notifications-header {
    max-width: 1000px;
    margin: 0 auto 30px;

    display: flex;
    justify-content: space-between;
    align-items: center;

    gap: 20px;
}

.page-label {
    color: #2563eb;
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 2px;
}

.notifications-header h1 {
    margin: 8px 0;

    color: #0f172a;
    font-size: 34px;
}

.notifications-header p {
    margin: 0;
    color: #64748b;
}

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

.error-card {
    max-width: 1000px;
    margin: 0 auto 20px;

    padding: 15px;

    background: #fef2f2;

    border: 1px solid #fecaca;

    color: #991b1b;

    border-radius: 10px;
}

.stats-grid {
    max-width: 1000px;
    margin: 0 auto 20px;

    display: grid;
    grid-template-columns: repeat(2, 1fr);

    gap: 18px;
}

.stat-card {
    background: white;

    border: 1px solid #e2e8f0;

    border-radius: 16px;

    padding: 22px;

    display: flex;
    align-items: center;

    gap: 15px;
}

.stat-icon {
    width: 52px;
    height: 52px;

    display: flex;
    align-items: center;
    justify-content: center;

    background: #dbeafe;

    border-radius: 13px;

    font-size: 24px;
}

.stat-icon.unread {
    background: #ede9fe;
}

.stat-card span {
    display: block;

    color: #64748b;

    font-size: 11px;

    margin-bottom: 5px;

    font-weight: 700;
}

.stat-card strong {
    display: block;

    color: #0f172a;

    font-size: 27px;
}

.top-actions {
    max-width: 1000px;
    margin: 0 auto 18px;

    display: flex;
    justify-content: flex-end;
}

.mark-all-button {
    border: none;

    background: #eff6ff;

    color: #2563eb;

    padding: 10px 15px;

    border-radius: 8px;

    font-weight: 700;

    cursor: pointer;
}

.notifications-section {
    max-width: 1000px;
    margin: auto;
}

.notification-list {
    display: flex;
    flex-direction: column;

    gap: 15px;
}

.notification-card {
    background: white;

    border: 1px solid #e2e8f0;

    border-radius: 15px;

    padding: 20px;

    display: flex;

    gap: 15px;

    transition: 0.2s;
}

.notification-card.unread {
    border-left: 4px solid #2563eb;
    background: #f8fbff;
}

.notification-card.read {
    opacity: 0.8;
}

.notification-card:hover {
    transform: translateY(-2px);

    box-shadow:
        0 8px 25px
        rgba(15, 23, 42, 0.08);
}

.notification-icon {
    width: 48px;
    height: 48px;

    flex-shrink: 0;

    display: flex;
    align-items: center;
    justify-content: center;

    background: #eff6ff;

    border-radius: 12px;

    font-size: 22px;
}

.notification-content {
    flex: 1;
}

.notification-top {
    display: flex;
    align-items: center;

    gap: 10px;
}

.notification-top h3 {
    margin: 0;

    color: #0f172a;

    font-size: 17px;
}

.new-badge {
    background: #2563eb;

    color: white;

    padding: 3px 7px;

    border-radius: 10px;

    font-size: 9px;

    font-weight: 800;
}

.notification-content p {
    color: #475569;

    margin: 8px 0;

    line-height: 1.5;
}

.notification-content small {
    color: #94a3b8;

    font-size: 11px;
}

.notification-actions {
    margin-top: 13px;

    display: flex;

    gap: 8px;
}

.read-button,
.delete-button {
    border: none;

    padding: 8px 12px;

    border-radius: 7px;

    font-size: 11px;

    font-weight: 700;

    cursor: pointer;
}

.read-button {
    background: #eff6ff;
    color: #2563eb;
}

.delete-button {
    background: #fee2e2;
    color: #b91c1c;
}

.empty-card {
    background: white;

    border: 1px dashed #cbd5e1;

    border-radius: 18px;

    padding: 60px 30px;

    text-align: center;
}

.empty-icon {
    font-size: 50px;
}

.empty-card h2 {
    color: #334155;

    margin: 15px 0 8px;
}

.empty-card p {
    color: #64748b;

    margin-bottom: 20px;
}

.empty-refresh {
    border: none;

    background: #2563eb;

    color: white;

    padding: 10px 16px;

    border-radius: 8px;

    font-weight: 700;

    cursor: pointer;
}

.loading-container {
    min-height: 70vh;

    display: flex;
    flex-direction: column;

    align-items: center;
    justify-content: center;

    text-align: center;
}

.loading-container h2 {
    color: #0f172a;

    margin: 20px 0 8px;
}

.loading-container p {
    color: #64748b;
}

.spinner {
    width: 45px;
    height: 45px;

    border: 4px solid #dbeafe;

    border-top-color: #2563eb;

    border-radius: 50%;

    animation: spin 0.8s linear infinite;
}

@keyframes spin {
    to {
        transform: rotate(360deg);
    }
}

@media (max-width: 800px) {

    .notifications-main {
        margin-left: 70px;
        padding: 25px 18px;
    }

    .notifications-header {
        align-items: flex-start;
        flex-direction: column;
    }

    .refresh-button {
        width: 100%;
    }

    .stats-grid {
        grid-template-columns: 1fr;
    }
}

@media (max-width: 550px) {

    .notification-card {
        flex-direction: column;
    }

    .notification-actions {
        flex-direction: column;
    }

    .read-button,
    .delete-button {
        width: 100%;
    }
}
`;

export default Notifications;