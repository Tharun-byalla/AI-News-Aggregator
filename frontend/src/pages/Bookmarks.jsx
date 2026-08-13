import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function Bookmarks() {
    const navigate = useNavigate();

    const API = "http://127.0.0.1:8000/api";

    const [bookmarks, setBookmarks] = useState([]);

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const [error, setError] = useState("");
    const [errorDetails, setErrorDetails] = useState("");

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
    // CLEAR AUTH DATA
    // ============================================================

    const clearAuth = () => {
        localStorage.removeItem("access");
        localStorage.removeItem("access_token");
    };

    // ============================================================
    // FETCH BOOKMARKS
    // ============================================================

    const fetchBookmarks = async (isRefresh = false) => {
        try {
            if (isRefresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            setError("");
            setErrorDetails("");

            const token = getToken();

            // ----------------------------------------------------
            // TOKEN CHECK
            // ----------------------------------------------------

            if (!token) {
                setError(
                    "Please login to view your bookmarks."
                );

                setErrorDetails(
                    "No access token was found. Please login again."
                );

                return;
            }

            // ----------------------------------------------------
            // API REQUEST
            // ----------------------------------------------------

            const response = await axios.get(
                `${API}/bookmarks/`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                    timeout: 10000,
                }
            );

            console.log(
                "Bookmarks API:",
                response.data
            );

            // ----------------------------------------------------
            // HANDLE DIFFERENT API RESPONSE FORMATS
            // ----------------------------------------------------

            const data = response.data;

            let bookmarkData = [];

            if (Array.isArray(data)) {
                bookmarkData = data;
            } else if (
                Array.isArray(data?.results)
            ) {
                bookmarkData = data.results;
            } else if (
                Array.isArray(data?.bookmarks)
            ) {
                bookmarkData = data.bookmarks;
            } else {
                bookmarkData = [];
            }

            setBookmarks(bookmarkData);

        } catch (err) {
            console.error(
                "Bookmarks API Error:",
                err.response?.data || err.message
            );

            const status = err.response?.status;
            const backendData = err.response?.data;

            // ====================================================
            // 401 - UNAUTHORIZED
            // ====================================================

            if (status === 401) {
                setError(
                    "Your login session has expired."
                );

                setErrorDetails(
                    "The Django API returned 401 Unauthorized. Please login again."
                );

                clearAuth();

                setTimeout(() => {
                    navigate("/login");
                }, 1500);

                return;
            }

            // ====================================================
            // 403 - FORBIDDEN
            // ====================================================

            if (status === 403) {
                setError(
                    "You are not allowed to access bookmarks."
                );

                setErrorDetails(
                    "The Django API returned 403 Forbidden."
                );

                return;
            }

            // ====================================================
            // 404 - NOT FOUND
            // ====================================================

            if (status === 404) {
                setError(
                    "Bookmarks API endpoint was not found."
                );

                setErrorDetails(
                    `Django returned 404 for ${API}/bookmarks/`
                );

                return;
            }

            // ====================================================
            // 500 - SERVER ERROR
            // ====================================================

            if (status === 500) {
                setError(
                    "Django server error while loading bookmarks."
                );

                setErrorDetails(
                    typeof backendData === "string"
                        ? backendData
                        : JSON.stringify(
                            backendData || {},
                            null,
                            2
                        )
                );

                return;
            }

            // ====================================================
            // NETWORK ERROR
            // ====================================================

            if (
                err.request &&
                !err.response
            ) {
                setError(
                    "Unable to connect to Django server."
                );

                setErrorDetails(
                    "Make sure Django is running on http://127.0.0.1:8000."
                );

                return;
            }

            // ====================================================
            // TIMEOUT ERROR
            // ====================================================

            if (
                err.code === "ECONNABORTED"
            ) {
                setError(
                    "The request took too long."
                );

                setErrorDetails(
                    "The Django server did not respond within 10 seconds."
                );

                return;
            }

            // ====================================================
            // OTHER API ERROR
            // ====================================================

            setError(
                "Unable to load bookmarks."
            );

            setErrorDetails(
                backendData
                    ? JSON.stringify(
                        backendData,
                        null,
                        2
                    )
                    : err.message
            );

        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    // ============================================================
    // INITIAL LOAD
    // ============================================================

    useEffect(() => {
        fetchBookmarks();
    }, []);

    // ============================================================
    // OPEN ARTICLE
    // ============================================================

    const openArticle = (bookmark) => {
        if (!bookmark?.url) {
            setError(
                "This bookmark does not contain a valid article URL."
            );

            setErrorDetails(
                "The saved bookmark is missing its URL."
            );

            return;
        }

        /*
         * Your Bookmark model currently stores
         * the article URL, but not necessarily
         * the News article ID.
         *
         * If the URL contains /news/<id>/,
         * open the internal news page.
         */

        const match =
            bookmark.url.match(
                /\/news\/(\d+)/
            );

        if (match) {
            navigate(
                `/news/${match[1]}`
            );
            return;
        }

        // External article
        window.open(
            bookmark.url,
            "_blank",
            "noopener,noreferrer"
        );
    };

    // ============================================================
    // LOADING
    // ============================================================

    if (loading) {
        return (
            <div className="page-message">

                <div className="spinner"></div>

                <h2>
                    Loading bookmarks...
                </h2>

                <p>
                    Fetching your saved articles.
                </p>

                <style>{`
                    .page-message {
                        min-height: 80vh;
                        display: flex;
                        flex-direction: column;
                        justify-content: center;
                        align-items: center;
                        background: #f8fafc;
                        color: #0f172a;
                        text-align: center;
                        padding: 30px;
                    }

                    .spinner {
                        width: 45px;
                        height: 45px;
                        border: 4px solid #e2e8f0;
                        border-top-color: #2563eb;
                        border-radius: 50%;
                        animation: bookmarkSpin 1s linear infinite;
                        margin-bottom: 15px;
                    }

                    .page-message h2 {
                        margin: 0 0 8px;
                    }

                    .page-message p {
                        margin: 0;
                        color: #64748b;
                    }

                    @keyframes bookmarkSpin {
                        to {
                            transform: rotate(360deg);
                        }
                    }
                `}</style>

            </div>
        );
    }

    // ============================================================
    // ERROR PAGE
    // ============================================================

    if (error) {
        return (
            <div className="message-page">

                <div className="message-card">

                    <div className="message-icon">
                        ⚠️
                    </div>

                    <span className="error-label">
                        BOOKMARKS
                    </span>

                    <h2>
                        Unable to Load Bookmarks
                    </h2>

                    <p className="error-message">
                        {error}
                    </p>

                    {errorDetails && (
                        <div className="error-details">
                            {errorDetails}
                        </div>
                    )}

                    <div className="error-actions">

                        <button
                            className="try-button"
                            onClick={() =>
                                fetchBookmarks(false)
                            }
                            disabled={refreshing}
                        >
                            {refreshing
                                ? "⏳ Trying..."
                                : "↻ Try Again"}
                        </button>

                        <button
                            className="login-button"
                            onClick={() =>
                                navigate("/login")
                            }
                        >
                            🔐 Login
                        </button>

                    </div>

                </div>

                <style>{`
                    .message-page {
                        min-height: 80vh;
                        display: flex;
                        justify-content: center;
                        align-items: center;
                        background: #f8fafc;
                        padding: 30px;
                    }

                    .message-card {
                        width: 100%;
                        max-width: 600px;
                        background: white;
                        padding: 40px;
                        text-align: center;
                        border-radius: 18px;
                        border: 1px solid #e2e8f0;
                        box-shadow:
                            0 10px 30px
                            rgba(15, 23, 42, 0.08);
                    }

                    .message-icon {
                        font-size: 50px;
                        margin-bottom: 12px;
                    }

                    .error-label {
                        color: #2563eb;
                        font-size: 11px;
                        font-weight: 800;
                        letter-spacing: 2px;
                    }

                    .message-card h2 {
                        color: #0f172a;
                        margin: 8px 0 12px;
                        font-size: 26px;
                    }

                    .error-message {
                        color: #475569;
                        line-height: 1.6;
                    }

                    .error-details {
                        margin: 18px 0;
                        padding: 12px;
                        background: #fef2f2;
                        border: 1px solid #fecaca;
                        border-radius: 10px;
                        color: #991b1b;
                        font-size: 12px;
                        text-align: left;
                        white-space: pre-wrap;
                        word-break: break-word;
                        max-height: 180px;
                        overflow-y: auto;
                    }

                    .error-actions {
                        display: flex;
                        justify-content: center;
                        gap: 10px;
                        flex-wrap: wrap;
                    }

                    .try-button,
                    .login-button {
                        border: none;
                        padding: 11px 18px;
                        border-radius: 9px;
                        font-weight: 700;
                        cursor: pointer;
                    }

                    .try-button {
                        background: #2563eb;
                        color: white;
                    }

                    .try-button:hover {
                        background: #1d4ed8;
                    }

                    .try-button:disabled {
                        opacity: 0.6;
                        cursor: not-allowed;
                    }

                    .login-button {
                        background: #e2e8f0;
                        color: #0f172a;
                    }

                    .login-button:hover {
                        background: #cbd5e1;
                    }

                    @media (max-width: 550px) {
                        .message-card {
                            padding: 30px 20px;
                        }

                        .error-actions {
                            flex-direction: column;
                        }

                        .try-button,
                        .login-button {
                            width: 100%;
                        }
                    }
                `}</style>

            </div>
        );
    }

    // ============================================================
    // MAIN PAGE
    // ============================================================

    return (
        <div className="bookmarks-page">

            <div className="bookmarks-container">

                {/* ==================================================
                    BACK BUTTON
                ================================================== */}

                <button
                    className="back-button"
                    onClick={() =>
                        navigate("/dashboard")
                    }
                >
                    ← Back to Dashboard
                </button>

                {/* ==================================================
                    HEADER
                ================================================== */}

                <div className="page-header">

                    <div>

                        <span>
                            BOOKMARKS
                        </span>

                        <h1>
                            Saved Articles
                        </h1>

                        <p>
                            Your bookmarked news articles.
                        </p>

                    </div>

                    <button
                        className="refresh-button"
                        onClick={() =>
                            fetchBookmarks(true)
                        }
                        disabled={refreshing}
                    >
                        {refreshing
                            ? "⏳ Refreshing..."
                            : "🔄 Refresh"}
                    </button>

                </div>

                {/* ==================================================
                    EMPTY STATE
                ================================================== */}

                {bookmarks.length === 0 ? (

                    <div className="empty-card">

                        <div className="empty-icon">
                            🔖
                        </div>

                        <h2>
                            No Saved Articles
                        </h2>

                        <p>
                            Articles you bookmark
                            will appear here.
                        </p>

                        <button
                            onClick={() =>
                                navigate("/news")
                            }
                        >
                            Browse News
                        </button>

                    </div>

                ) : (

                    /* ==================================================
                       BOOKMARK GRID
                    ================================================== */

                    <div className="articles-grid">

                        {bookmarks.map(
                            (bookmark) => (

                                <article
                                    className="bookmark-card"
                                    key={bookmark.id}
                                >

                                    <div className="bookmark-icon">
                                        🔖
                                    </div>

                                    <h2>
                                        {bookmark.title ||
                                            "Untitled Article"}
                                    </h2>

                                    <p>
                                        {bookmark.description ||
                                            "No description available."}
                                    </p>

                                    <div className="article-meta">

                                        <span>
                                            {bookmark.category ||
                                                "Uncategorized"}
                                        </span>

                                        <span>
                                            {bookmark.source ||
                                                "Unknown Source"}
                                        </span>

                                    </div>

                                    <button
                                        className="read-button"
                                        onClick={() =>
                                            openArticle(
                                                bookmark
                                            )
                                        }
                                    >
                                        Read Article →
                                    </button>

                                </article>

                            )
                        )}

                    </div>
                )}

            </div>

            {/* ========================================================
                CSS
            ======================================================== */}

            <style>{`
                * {
                    box-sizing: border-box;
                }

                .bookmarks-page {
                    min-height: 100vh;
                    background: #f8fafc;
                    padding: 40px 6%;
                }

                .bookmarks-container {
                    max-width: 1200px;
                    margin: auto;
                }

                /* BACK */

                .back-button {
                    border: none;
                    background: transparent;
                    color: #2563eb;
                    font-weight: 700;
                    cursor: pointer;
                    font-size: 15px;
                    margin-bottom: 25px;
                }

                .back-button:hover {
                    color: #1d4ed8;
                }

                /* HEADER */

                .page-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: 20px;
                    margin-bottom: 35px;
                }

                .page-header span {
                    color: #2563eb;
                    font-size: 12px;
                    font-weight: 800;
                    letter-spacing: 2px;
                }

                .page-header h1 {
                    font-size: 38px;
                    margin: 8px 0;
                    color: #0f172a;
                }

                .page-header p {
                    color: #64748b;
                    margin: 0;
                }

                /* REFRESH */

                .refresh-button {
                    border: none;
                    padding: 12px 20px;
                    border-radius: 9px;
                    background: white;
                    color: #2563eb;
                    font-weight: 700;
                    cursor: pointer;
                    box-shadow:
                        0 5px 20px
                        rgba(15, 23, 42, 0.06);
                }

                .refresh-button:hover {
                    background: #eff6ff;
                }

                .refresh-button:disabled {
                    opacity: 0.6;
                    cursor: not-allowed;
                }

                /* GRID */

                .articles-grid {
                    display: grid;
                    grid-template-columns:
                        repeat(2, minmax(0, 1fr));
                    gap: 22px;
                }

                /* CARD */

                .bookmark-card {
                    background: white;
                    padding: 28px;
                    border-radius: 18px;
                    border: 1px solid #e2e8f0;
                    box-shadow:
                        0 7px 25px
                        rgba(15, 23, 42, 0.05);
                    transition:
                        transform 0.2s,
                        box-shadow 0.2s;
                }

                .bookmark-card:hover {
                    transform: translateY(-4px);
                    box-shadow:
                        0 12px 30px
                        rgba(15, 23, 42, 0.09);
                }

                .bookmark-icon {
                    font-size: 30px;
                    margin-bottom: 12px;
                }

                .bookmark-card h2 {
                    color: #0f172a;
                    font-size: 21px;
                    line-height: 1.4;
                    margin: 0 0 12px;
                }

                .bookmark-card p {
                    color: #64748b;
                    line-height: 1.6;
                    margin: 0;
                }

                /* META */

                .article-meta {
                    display: flex;
                    gap: 10px;
                    flex-wrap: wrap;
                    margin: 18px 0;
                }

                .article-meta span {
                    background: #eff6ff;
                    color: #2563eb;
                    padding: 6px 10px;
                    border-radius: 15px;
                    font-size: 12px;
                    font-weight: 700;
                }

                /* READ */

                .read-button {
                    border: none;
                    padding: 11px 18px;
                    border-radius: 9px;
                    background: #2563eb;
                    color: white;
                    font-weight: 700;
                    cursor: pointer;
                }

                .read-button:hover {
                    background: #1d4ed8;
                }

                /* EMPTY */

                .empty-card {
                    background: white;
                    padding: 70px 30px;
                    text-align: center;
                    border-radius: 20px;
                    border: 1px solid #e2e8f0;
                }

                .empty-icon {
                    font-size: 55px;
                }

                .empty-card h2 {
                    color: #0f172a;
                    margin: 15px 0 8px;
                }

                .empty-card p {
                    color: #64748b;
                    margin-bottom: 20px;
                }

                .empty-card button {
                    border: none;
                    background: #2563eb;
                    color: white;
                    padding: 12px 22px;
                    border-radius: 9px;
                    font-weight: 700;
                    cursor: pointer;
                }

                .empty-card button:hover {
                    background: #1d4ed8;
                }

                /* TABLET */

                @media (max-width: 850px) {
                    .articles-grid {
                        grid-template-columns: 1fr;
                    }
                }

                /* MOBILE */

                @media (max-width: 600px) {
                    .bookmarks-page {
                        padding: 30px 4%;
                    }

                    .page-header {
                        flex-direction: column;
                        align-items: flex-start;
                    }

                    .refresh-button {
                        width: 100%;
                    }

                    .page-header h1 {
                        font-size: 30px;
                    }

                    .bookmark-card {
                        padding: 22px;
                    }
                }
            `}</style>

        </div>
    );
}

export default Bookmarks;