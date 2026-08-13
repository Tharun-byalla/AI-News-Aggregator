import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function History() {
    const navigate = useNavigate();

    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [actionError, setActionError] = useState("");
    const [clearing, setClearing] = useState(false);

    // =========================
    // FETCH HISTORY
    // =========================

    useEffect(() => {
        fetchHistory();
    }, []);

    const fetchHistory = async () => {
        try {
            setLoading(true);
            setError("");

            const token = localStorage.getItem("access_token");

            if (!token) {
                setError(
                    "Please login to view your reading history."
                );
                return;
            }

            const response = await axios.get(
                "http://127.0.0.1:8000/api/history/",
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            console.log("History:", response.data);

            const data = Array.isArray(response.data)
                ? response.data
                : Array.isArray(response.data?.results)
                    ? response.data.results
                    : [];

            setHistory(data);

        } catch (err) {
            console.error(
                "History error:",
                err.response?.data || err.message
            );

            if (err.response?.status === 401) {
                localStorage.removeItem("access_token");
                localStorage.removeItem("refresh_token");

                setError(
                    "Your session has expired. Please login again."
                );
            } else if (err.response?.status === 403) {
                setError(
                    "You do not have permission to view your reading history."
                );
            } else if (err.response?.status >= 500) {
                setError(
                    "Server error. Please try again later."
                );
            } else if (err.code === "ERR_NETWORK") {
                setError(
                    "Unable to connect to the server. Please make sure the Django backend is running."
                );
            } else {
                setError(
                    "Unable to load reading history. Please try again."
                );
            }

        } finally {
            setLoading(false);
        }
    };

    // =========================
    // CLEAR HISTORY
    // =========================

    const clearHistory = async () => {
        const token = localStorage.getItem("access_token");

        if (!token) {
            setActionError(
                "Please login to clear your history."
            );
            return;
        }

        const confirmed = window.confirm(
            "Are you sure you want to clear your reading history?"
        );

        if (!confirmed) {
            return;
        }

        try {
            setClearing(true);
            setActionError("");

            await axios.delete(
                "http://127.0.0.1:8000/api/history/clear/",
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            setHistory([]);

        } catch (err) {
            console.error(
                "Clear history error:",
                err.response?.data || err.message
            );

            if (err.response?.status === 401) {
                localStorage.removeItem("access_token");
                localStorage.removeItem("refresh_token");

                setActionError(
                    "Your session has expired. Please login again."
                );
            } else if (err.response?.status === 403) {
                setActionError(
                    "You do not have permission to clear your history."
                );
            } else if (err.response?.status >= 500) {
                setActionError(
                    "Server error. Unable to clear history."
                );
            } else if (err.code === "ERR_NETWORK") {
                setActionError(
                    "Unable to connect to the server."
                );
            } else {
                setActionError(
                    "Unable to clear reading history. Please try again."
                );
            }

        } finally {
            setClearing(false);
        }
    };

    // =========================
    // OPEN ARTICLE
    // =========================

    const openArticle = (item) => {
        const articleId =
            item.news_id ||
            item.news?.id ||
            item.article_id ||
            item.article?.id;

        if (articleId) {
            navigate(`/news/${articleId}`);
            return;
        }

        if (item.url) {
            window.open(
                item.url,
                "_blank",
                "noopener,noreferrer"
            );
            return;
        }

        setActionError(
            "Unable to open this article."
        );
    };

    // =========================
    // FORMAT DATE
    // =========================

    const formatDate = (dateValue) => {
        if (!dateValue) {
            return "Recently viewed";
        }

        const date = new Date(dateValue);

        if (Number.isNaN(date.getTime())) {
            return "Recently viewed";
        }

        return date.toLocaleString();
    };

    // =========================
    // LOADING
    // =========================

    if (loading) {
        return (
            <div className="history-message-page">
                <div className="history-loading-card">

                    <div className="history-spinner"></div>

                    <h2>
                        Loading Reading History...
                    </h2>

                    <p>
                        Please wait while we load your
                        recently viewed articles.
                    </p>

                </div>

                <style>{`
                    .history-message-page {
                        min-height: 80vh;
                        display: flex;
                        justify-content: center;
                        align-items: center;
                        background: #0f172a;
                        padding: 30px;
                    }

                    .history-loading-card {
                        width: 100%;
                        max-width: 450px;
                        padding: 45px 30px;
                        text-align: center;
                        background: #111827;
                        border: 1px solid #334155;
                        border-radius: 18px;
                        color: #f8fafc;
                    }

                    .history-spinner {
                        width: 45px;
                        height: 45px;
                        margin: 0 auto 20px;
                        border: 4px solid #334155;
                        border-top-color: #38bdf8;
                        border-radius: 50%;
                        animation: historySpin 1s linear infinite;
                    }

                    @keyframes historySpin {
                        to {
                            transform: rotate(360deg);
                        }
                    }

                    .history-loading-card h2 {
                        margin-bottom: 10px;
                    }

                    .history-loading-card p {
                        color: #94a3b8;
                        line-height: 1.6;
                    }
                `}</style>
            </div>
        );
    }

    // =========================
    // ERROR
    // =========================

    if (error) {
        const hasToken =
            Boolean(localStorage.getItem("access_token"));

        return (
            <div className="history-error-page">

                <div className="history-error-card">

                    <div className="history-error-icon">
                        ⚠️
                    </div>

                    <h2>
                        Reading History
                    </h2>

                    <p>
                        {error}
                    </p>

                    {!hasToken ? (
                        <button
                            className="history-primary-button"
                            onClick={() => navigate("/login")}
                        >
                            🔐 Login
                        </button>
                    ) : (
                        <button
                            className="history-primary-button"
                            onClick={fetchHistory}
                        >
                            ↻ Try Again
                        </button>
                    )}

                </div>

                <style>{`
                    .history-error-page {
                        min-height: 80vh;
                        display: flex;
                        justify-content: center;
                        align-items: center;
                        background: #0f172a;
                        padding: 30px;
                    }

                    .history-error-card {
                        width: 100%;
                        max-width: 450px;
                        padding: 45px 30px;
                        text-align: center;
                        background: #111827;
                        border: 1px solid #334155;
                        border-radius: 18px;
                        color: #f8fafc;
                    }

                    .history-error-icon {
                        font-size: 48px;
                        margin-bottom: 15px;
                    }

                    .history-error-card p {
                        color: #94a3b8;
                        line-height: 1.6;
                        margin-bottom: 25px;
                    }

                    .history-primary-button {
                        border: none;
                        padding: 12px 24px;
                        border-radius: 9px;
                        background: #38bdf8;
                        color: #0f172a;
                        font-weight: 800;
                        cursor: pointer;
                    }

                    .history-primary-button:hover {
                        background: #7dd3fc;
                    }
                `}</style>

            </div>
        );
    }

    // =========================
    // MAIN UI
    // =========================

    return (
        <div className="history-page">

            <div className="history-container">

                {/* BACK */}

                <button
                    className="history-back-button"
                    onClick={() => navigate("/dashboard")}
                >
                    ← Back to Dashboard
                </button>

                {/* HEADER */}

                <div className="history-header">

                    <div>

                        <div className="history-label">
                            READING HISTORY
                        </div>

                        <h1>
                            Recently Viewed
                        </h1>

                        <p>
                            Keep track of the news articles
                            you've recently read.
                        </p>

                    </div>

                    <div className="history-header-actions">

                        <button
                            className="history-refresh-button"
                            onClick={fetchHistory}
                            disabled={loading}
                        >
                            🔄 Refresh
                        </button>

                        {history.length > 0 && (
                            <button
                                className="history-clear-button"
                                onClick={clearHistory}
                                disabled={clearing}
                            >
                                {clearing
                                    ? "Clearing..."
                                    : "🗑 Clear History"}
                            </button>
                        )}

                    </div>

                </div>

                {/* ACTION ERROR */}

                {actionError && (
                    <div className="history-action-error">

                        <span>
                            ⚠️ {actionError}
                        </span>

                        <button
                            onClick={() => setActionError("")}
                        >
                            ✕
                        </button>

                    </div>
                )}

                {/* STAT CARD */}

                <div className="history-stat-card">

                    <div className="history-stat-icon">
                        📖
                    </div>

                    <div>

                        <span>
                            Articles Read
                        </span>

                        <strong>
                            {history.length}
                        </strong>

                    </div>

                </div>

                {/* EMPTY */}

                {history.length === 0 ? (

                    <div className="history-empty-card">

                        <div className="history-empty-icon">
                            📖
                        </div>

                        <h2>
                            No Reading History
                        </h2>

                        <p>
                            Articles you open will appear
                            here automatically.
                        </p>

                        <button
                            onClick={() => navigate("/news")}
                        >
                            📰 Browse News
                        </button>

                    </div>

                ) : (

                    <div className="history-list">

                        {history.map((item, index) => {

                            const article =
                                item.news ||
                                item.article ||
                                item;

                            const title =
                                item.title ||
                                article.title ||
                                "Untitled Article";

                            const description =
                                item.description ||
                                article.description ||
                                "No description available.";

                            const category =
                                item.category ||
                                article.category ||
                                "Uncategorized";

                            const source =
                                item.source ||
                                article.source ||
                                "Unknown Source";

                            const viewedAt =
                                item.viewed_at ||
                                item.created_at ||
                                item.timestamp ||
                                item.read_at;

                            return (
                                <article
                                    className="history-card"
                                    key={
                                        item.id ||
                                        `${title}-${index}`
                                    }
                                >

                                    <div className="history-card-icon">
                                        📖
                                    </div>

                                    <div className="history-card-content">

                                        <div className="history-card-top">

                                            <span className="history-category">
                                                {category}
                                            </span>

                                            <span className="history-date">
                                                {formatDate(viewedAt)}
                                            </span>

                                        </div>

                                        <h2>
                                            {title}
                                        </h2>

                                        <p>
                                            {description}
                                        </p>

                                        <div className="history-card-footer">

                                            <span className="history-source">
                                                📰 {source}
                                            </span>

                                            <button
                                                className="history-read-button"
                                                onClick={() =>
                                                    openArticle(item)
                                                }
                                            >
                                                Read Article →
                                            </button>

                                        </div>

                                    </div>

                                </article>
                            );
                        })}

                    </div>
                )}

            </div>

            <style>{`
                * {
                    box-sizing: border-box;
                }

                .history-page {
                    min-height: 100vh;
                    background: #0f172a;
                    color: #f8fafc;
                    padding: 40px 6%;
                }

                .history-container {
                    width: 100%;
                    max-width: 1200px;
                    margin: 0 auto;
                }

                .history-back-button {
                    border: none;
                    background: transparent;
                    color: #38bdf8;
                    font-size: 14px;
                    font-weight: 700;
                    cursor: pointer;
                    margin-bottom: 28px;
                    padding: 0;
                }

                .history-back-button:hover {
                    color: #7dd3fc;
                }

                .history-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-start;
                    gap: 25px;
                    margin-bottom: 30px;
                }

                .history-label {
                    color: #38bdf8;
                    font-size: 12px;
                    font-weight: 800;
                    letter-spacing: 2px;
                    margin-bottom: 8px;
                }

                .history-header h1 {
                    margin: 0 0 10px;
                    font-size: 42px;
                    line-height: 1.15;
                    color: #f8fafc;
                }

                .history-header p {
                    margin: 0;
                    color: #94a3b8;
                    font-size: 15px;
                }

                .history-header-actions {
                    display: flex;
                    gap: 10px;
                    flex-wrap: wrap;
                }

                .history-refresh-button,
                .history-clear-button {
                    padding: 11px 18px;
                    border-radius: 9px;
                    font-weight: 700;
                    cursor: pointer;
                }

                .history-refresh-button {
                    border: 1px solid #334155;
                    background: #111827;
                    color: #38bdf8;
                }

                .history-refresh-button:hover {
                    background: #1e293b;
                    border-color: #38bdf8;
                }

                .history-clear-button {
                    border: 1px solid #7f1d1d;
                    background: #450a0a;
                    color: #fca5a5;
                }

                .history-clear-button:hover {
                    background: #7f1d1d;
                    color: white;
                }

                .history-refresh-button:disabled,
                .history-clear-button:disabled {
                    opacity: 0.6;
                    cursor: not-allowed;
                }

                .history-action-error {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: 15px;
                    margin-bottom: 20px;
                    padding: 14px 18px;
                    background: #450a0a;
                    border: 1px solid #7f1d1d;
                    border-radius: 10px;
                    color: #fca5a5;
                }

                .history-action-error button {
                    border: none;
                    background: transparent;
                    color: #fca5a5;
                    font-size: 18px;
                    cursor: pointer;
                }

                .history-stat-card {
                    display: flex;
                    align-items: center;
                    gap: 16px;
                    width: fit-content;
                    min-width: 220px;
                    margin-bottom: 28px;
                    padding: 18px 24px;
                    background: #111827;
                    border: 1px solid #334155;
                    border-radius: 14px;
                }

                .history-stat-icon {
                    width: 48px;
                    height: 48px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border-radius: 12px;
                    background: #172554;
                    font-size: 23px;
                }

                .history-stat-card span {
                    display: block;
                    color: #94a3b8;
                    font-size: 12px;
                    margin-bottom: 4px;
                }

                .history-stat-card strong {
                    font-size: 25px;
                    color: #f8fafc;
                }

                .history-list {
                    display: flex;
                    flex-direction: column;
                    gap: 18px;
                }

                .history-card {
                    display: flex;
                    gap: 20px;
                    padding: 24px;
                    background: #111827;
                    border: 1px solid #334155;
                    border-radius: 16px;
                    transition: 0.2s ease;
                }

                .history-card:hover {
                    transform: translateY(-3px);
                    border-color: #475569;
                    box-shadow:
                        0 12px 35px
                        rgba(0, 0, 0, 0.25);
                }

                .history-card-icon {
                    width: 48px;
                    height: 48px;
                    flex-shrink: 0;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border-radius: 12px;
                    background: #172554;
                    font-size: 22px;
                }

                .history-card-content {
                    flex: 1;
                    min-width: 0;
                }

                .history-card-top {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: 15px;
                    margin-bottom: 9px;
                }

                .history-category {
                    padding: 5px 10px;
                    border-radius: 20px;
                    background: #172554;
                    color: #38bdf8;
                    font-size: 11px;
                    font-weight: 800;
                }

                .history-date {
                    color: #64748b;
                    font-size: 12px;
                }

                .history-card h2 {
                    margin: 0 0 10px;
                    color: #f8fafc;
                    font-size: 20px;
                    line-height: 1.4;
                }

                .history-card p {
                    margin: 0 0 18px;
                    color: #94a3b8;
                    line-height: 1.6;
                    font-size: 14px;
                }

                .history-card-footer {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: 15px;
                }

                .history-source {
                    color: #64748b;
                    font-size: 12px;
                    font-weight: 600;
                }

                .history-read-button {
                    border: 1px solid #0ea5e9;
                    background: #0284c7;
                    color: white;
                    padding: 9px 15px;
                    border-radius: 8px;
                    font-weight: 700;
                    cursor: pointer;
                }

                .history-read-button:hover {
                    background: #0369a1;
                }

                .history-empty-card {
                    padding: 75px 30px;
                    text-align: center;
                    background: #111827;
                    border: 1px solid #334155;
                    border-radius: 18px;
                }

                .history-empty-icon {
                    font-size: 55px;
                    margin-bottom: 15px;
                }

                .history-empty-card h2 {
                    margin: 0 0 10px;
                    color: #f8fafc;
                }

                .history-empty-card p {
                    color: #94a3b8;
                    margin-bottom: 25px;
                }

                .history-empty-card button {
                    border: none;
                    background: #0284c7;
                    color: white;
                    padding: 12px 22px;
                    border-radius: 9px;
                    font-weight: 800;
                    cursor: pointer;
                }

                .history-empty-card button:hover {
                    background: #0369a1;
                }

                @media (max-width: 750px) {
                    .history-page {
                        padding: 30px 18px;
                    }

                    .history-header {
                        flex-direction: column;
                    }

                    .history-header h1 {
                        font-size: 32px;
                    }

                    .history-header-actions {
                        width: 100%;
                    }

                    .history-refresh-button,
                    .history-clear-button {
                        flex: 1;
                    }

                    .history-card {
                        flex-direction: column;
                    }

                    .history-card-top {
                        flex-direction: column;
                        align-items: flex-start;
                    }

                    .history-card-footer {
                        flex-direction: column;
                        align-items: flex-start;
                    }

                    .history-read-button {
                        width: 100%;
                    }
                }
            `}</style>

        </div>
    );
}

export default History;