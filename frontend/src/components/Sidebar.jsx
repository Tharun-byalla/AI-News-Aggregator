import React, { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import axios from "axios";

function Sidebar() {
    const navigate = useNavigate();

    const API = "http://127.0.0.1:8000/api";

    const [unreadCount, setUnreadCount] = useState(0);

    // ============================================================
    // MAIN MENU
    // ============================================================

    const mainMenu = [
        {
            name: "Dashboard",
            path: "/dashboard",
            icon: "🏠",
        },
        {
            name: "News",
            path: "/news",
            icon: "📰",
        },
        {
            name: "Recommendations",
            path: "/recommendations",
            icon: "🤖",
        },
        {
            name: "Bookmarks",
            path: "/bookmarks",
            icon: "🔖",
        },
        {
            name: "History",
            path: "/history",
            icon: "📖",
        },
    ];

    // ============================================================
    // ACCOUNT MENU
    // ============================================================

    const accountMenu = [
        {
            name: "Notifications",
            path: "/notifications",
            icon: "🔔",
        },
        {
            name: "Profile",
            path: "/profile",
            icon: "👤",
        },
    ];

    // ============================================================
    // AI TOOLS MENU
    // ============================================================

    const aiToolsMenu = [
        {
            name: "AI Chat",
            path: "/chat",
            icon: "💬",
        },
        {
            name: "AI Chat History",
            path: "/ai-chat-history",
            icon: "🗂️",
        },
    ];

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
    // LOAD UNREAD NOTIFICATIONS
    // ============================================================

    const loadUnreadNotifications = async () => {
        const token = getToken();

        if (!token) {
            setUnreadCount(0);
            return;
        }

        try {
            const response = await axios.get(
                `${API}/notifications/`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            setUnreadCount(
                response.data?.unread_count || 0
            );
        } catch (error) {
            console.error(
                "Notification badge error:",
                error.response?.data ||
                error.message
            );

            setUnreadCount(0);
        }
    };

    // ============================================================
    // LOAD NOTIFICATION COUNT
    // ============================================================

    useEffect(() => {
        loadUnreadNotifications();

        const interval = setInterval(() => {
            loadUnreadNotifications();
        }, 30000);

        return () => {
            clearInterval(interval);
        };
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
    // RENDER MENU ITEM
    // ============================================================

    const renderMenuItem = (item) => {
        return (
            <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                    isActive
                        ? "sidebar-link active"
                        : "sidebar-link"
                }
                title={item.name}
            >
                <span className="menu-icon">
                    {item.icon}
                </span>

                <span className="menu-text">
                    {item.name}
                </span>

                {/* Notification Badge */}

                {item.path === "/notifications" &&
                    unreadCount > 0 && (
                        <span className="notification-badge">
                            {unreadCount > 99
                                ? "99+"
                                : unreadCount}
                        </span>
                    )}
            </NavLink>
        );
    };

    // ============================================================
    // RENDER
    // ============================================================

    return (
        <aside className="sidebar">

            {/* ==================================================
                LOGO
            ================================================== */}

            <div className="sidebar-logo">

                <div className="logo-icon">
                    🤖
                </div>

                <div className="logo-text">

                    <h2>
                        AI News
                    </h2>

                    <span>
                        Aggregator
                    </span>

                </div>

            </div>

            {/* ==================================================
                MENU
            ================================================== */}

            <nav className="sidebar-menu">

                {/* ==================================================
                    MAIN MENU
                ================================================== */}

                <p className="menu-title">
                    MAIN MENU
                </p>

                {mainMenu.map(renderMenuItem)}

                {/* ==================================================
                    ACCOUNT
                ================================================== */}

                <p className="menu-title account-title">
                    ACCOUNT
                </p>

                {accountMenu.map(renderMenuItem)}

                {/* ==================================================
                    AI TOOLS
                ================================================== */}

                <p className="menu-title account-title">
                    AI TOOLS
                </p>

                {aiToolsMenu.map(renderMenuItem)}

            </nav>

            {/* ==================================================
                LOGOUT
            ================================================== */}

            <div className="sidebar-bottom">

                <button
                    className="logout-button"
                    onClick={handleLogout}
                    title="Logout"
                >
                    <span className="logout-icon">
                        🚪
                    </span>

                    <span className="logout-text">
                        Logout
                    </span>
                </button>

            </div>

            {/* ==================================================
                CSS
            ================================================== */}

            <style>{`

                * {
                    box-sizing: border-box;
                }

                /* ==================================================
                   SIDEBAR
                ================================================== */

                .sidebar {
                    position: fixed;

                    top: 0;
                    left: 0;

                    width: 250px;
                    height: 100vh;

                    background: #0f172a;

                    color: white;

                    display: flex;
                    flex-direction: column;

                    border-right:
                        1px solid #1e293b;

                    z-index: 1000;
                }

                /* ==================================================
                   LOGO
                ================================================== */

                .sidebar-logo {
                    height: 85px;

                    display: flex;

                    align-items: center;

                    gap: 12px;

                    padding: 20px;

                    border-bottom:
                        1px solid #1e293b;

                    flex-shrink: 0;
                }

                .logo-icon {
                    width: 42px;
                    height: 42px;

                    display: flex;

                    align-items: center;
                    justify-content: center;

                    background: #172554;

                    border-radius: 12px;

                    font-size: 22px;

                    flex-shrink: 0;
                }

                .sidebar-logo h2 {
                    margin: 0;

                    font-size: 17px;

                    color: #f8fafc;
                }

                .sidebar-logo span {
                    font-size: 11px;

                    color: #64748b;
                }

                /* ==================================================
                   MENU
                ================================================== */

                .sidebar-menu {
                    flex: 1;

                    padding: 25px 14px;

                    overflow-y: auto;
                }

                .menu-title {
                    margin:
                        0 0 10px 12px;

                    font-size: 10px;

                    font-weight: 800;

                    letter-spacing: 1.5px;

                    color: #64748b;
                }

                .account-title {
                    margin-top: 28px;
                }

                /* ==================================================
                   LINKS
                ================================================== */

                .sidebar-link {
                    position: relative;

                    display: flex;

                    align-items: center;

                    gap: 12px;

                    width: 100%;

                    padding: 12px 14px;

                    margin-bottom: 6px;

                    color: #94a3b8;

                    text-decoration: none;

                    border-radius: 10px;

                    font-size: 14px;

                    font-weight: 600;

                    transition:
                        background 0.2s ease,
                        color 0.2s ease,
                        transform 0.2s ease;
                }

                .sidebar-link:hover {
                    color: #f8fafc;

                    background: #1e293b;

                    transform:
                        translateX(2px);
                }

                .sidebar-link.active {
                    color: white;

                    background: #2563eb;

                    box-shadow:
                        0 5px 15px
                        rgba(
                            37,
                            99,
                            235,
                            0.25
                        );
                }

                .sidebar-link.active:hover {
                    background: #1d4ed8;
                }

                /* ==================================================
                   ICON
                ================================================== */

                .menu-icon {
                    width: 22px;

                    display: flex;

                    justify-content: center;

                    align-items: center;

                    font-size: 17px;

                    flex-shrink: 0;
                }

                .menu-text {
                    white-space: nowrap;
                }

                /* ==================================================
                   NOTIFICATION BADGE
                ================================================== */

                .notification-badge {
                    margin-left: auto;

                    min-width: 22px;

                    height: 22px;

                    padding: 0 6px;

                    display: flex;

                    align-items: center;

                    justify-content: center;

                    background: #ef4444;

                    color: white;

                    border-radius: 999px;

                    font-size: 10px;

                    font-weight: 800;

                    line-height: 1;
                }

                .sidebar-link.active
                .notification-badge {
                    background: white;

                    color: #2563eb;
                }

                /* ==================================================
                   BOTTOM
                ================================================== */

                .sidebar-bottom {
                    padding: 15px;

                    border-top:
                        1px solid #1e293b;

                    flex-shrink: 0;
                }

                .logout-button {
                    width: 100%;

                    display: flex;

                    align-items: center;

                    gap: 12px;

                    border: none;

                    padding: 12px 14px;

                    background: transparent;

                    color: #94a3b8;

                    border-radius: 10px;

                    font-size: 14px;

                    font-weight: 600;

                    cursor: pointer;

                    text-align: left;

                    transition:
                        background 0.2s ease,
                        color 0.2s ease;
                }

                .logout-button:hover {
                    background: #450a0a;

                    color: #fca5a5;
                }

                .logout-icon {
                    width: 22px;

                    display: flex;

                    justify-content: center;

                    font-size: 17px;
                }

                /* ==================================================
                   SCROLLBAR
                ================================================== */

                .sidebar-menu::-webkit-scrollbar {
                    width: 5px;
                }

                .sidebar-menu::-webkit-scrollbar-track {
                    background: transparent;
                }

                .sidebar-menu::-webkit-scrollbar-thumb {
                    background: #334155;

                    border-radius: 10px;
                }

                /* ==================================================
                   MOBILE
                ================================================== */

                @media (max-width: 800px) {

                    .sidebar {
                        width: 70px;
                    }

                    .sidebar-logo {
                        justify-content: center;

                        padding: 15px;
                    }

                    .logo-text {
                        display: none;
                    }

                    .sidebar-link {
                        justify-content: center;

                        padding: 13px 8px;
                    }

                    .menu-text {
                        display: none;
                    }

                    .menu-title {
                        display: none;
                    }

                    .account-title {
                        display: none;
                    }

                    .notification-badge {
                        position: absolute;

                        top: 3px;
                        right: 3px;

                        min-width: 17px;

                        height: 17px;

                        padding: 0 4px;

                        font-size: 8px;
                    }

                    .logout-button {
                        justify-content: center;

                        padding: 13px 8px;
                    }

                    .logout-text {
                        display: none;
                    }

                    .logout-icon {
                        width: auto;
                    }
                }

            `}</style>

        </aside>
    );
}

export default Sidebar;