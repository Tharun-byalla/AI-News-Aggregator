import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function ReadingHistory() {
    const navigate = useNavigate();

    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const API_URL = "http://127.0.0.1:8000/api/history/";

    // =========================
    // FETCH READING HISTORY
    // =========================

    useEffect(() => {
        fetchHistory();
    }, []);

    const fetchHistory = async () => {
        const token = localStorage.getItem("access_token");

        if (!token) {
            navigate("/login");
            return;
        }

        try {
            setLoading(true);
            setError("");

            const response = await axios.get(API_URL, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            console.log("Reading History:", response.data);

            // DRF pagination support
            if (Array.isArray(response.data)) {
                setHistory(response.data);
            } else if (Array.isArray(response.data.results)) {
                setHistory(response.data.results);
            } else {
                setHistory([]);
            }
        } catch (err) {
            console.error(
                "Reading history error:",
                err.response?.data || err.message
            );

            if (err.response?.status === 401) {
                localStorage.removeItem("access_token");
                navigate("/login");
                return;
            }

            setError("Unable to load your reading history.");
        } finally {
            setLoading(false);
        }
    };

    // =========================
    // OPEN ARTICLE
    // =========================

    const handleOpenArticle = (item) => {
        if (item.news_id) {
            navigate(`/news/${item.news_id}`);
            return;
        }

        if (item.id) {
            navigate(`/news/${item.id}`);
            return;
        }

        if (item.url) {
            window.open(
                item.url,
                "_blank",
                "noopener,noreferrer"
            );
        }
    };

    // =========================
    // DELETE HISTORY ITEM
    // =========================

    const handleDelete = async (historyId) => {
        const token = localStorage.getItem("access_token");

        if (!token) {
            navigate("/login");
            return;
        }

        try {
            await axios.delete(
                `${API_URL}${historyId}/`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            setHistory((previousHistory) =>
                previousHistory.filter(
                    (item) => item.id !== historyId
                )
            );
        } catch (err) {
            console.error(
                "Delete history error:",
                err.response?.data || err.message
            );

            alert("Unable to delete this history item.");
        }
    };

    // =========================
    // LOADING
    // =========================

    if (loading) {
        return (
            <div className="history-page">
                <div className="history-message">
                    <div className="history-spinner"></div>

                    <h2>Loading Reading History...</h2>

                    <p>
                        Please wait while we load your recently
                        viewed articles.
                    </p>
                </div>
            </div>
        );
    }

    // =========================
    // PAGE
    // =========================

    return (
        <div className="history-page">

            <div className="history-container">

                {/* HEADER */}

                <div className="history-header">

                    <div>
                        <span className="history-label">
                            YOUR ACTIVITY
                        </span>

                        <h1>
                            Reading History
                        </h1>

                        <p>
                            Articles you have recently viewed.
                        </p>
                    </div>

                    <div className="history-icon">
                        🕘
                    </div>

                </div>

                {/* ERROR */}

                {error && (
                    <div className="history-error">
                        ⚠️ {error}
                    </div>
                )}

                {/* EMPTY */}

                {!error && history.length === 0 && (
                    <div className="empty-history">

                        <div className="empty-icon">
                            📖
                        </div>

                        <h2>
                            No Reading History
                        </h2>

                        <p>
                            Articles you open will appear here.
                        </p>

                        <button
                            className="primary-button"
                            onClick={() =>
                                navigate("/news")
                            }
                        >
                            Browse News
                        </button>

                    </div>
                )}

                {/* HISTORY LIST */}

                {history.length > 0 && (
                    <div className="history-list">

                        {history.map((item) => (
                            <article
                                className="history-card"
                                key={item.id}
                            >

                                {/* IMAGE */}

                                <div className="history-image-wrapper">

                                    {item.image ? (
                                        <img
                                            src={item.image}
                                            alt={item.title}
                                            className="history-image"
                                            onError={(event) => {
                                                event.currentTarget.style.display =
                                                    "none";
                                            }}
                                        />
                                    ) : (
                                        <div className="history-image-placeholder">
                                            📰
                                        </div>
                                    )}

                                </div>

                                {/* CONTENT */}

                                <div className="history-content">

                                    <div className="history-top">

                                        <span className="history-category">
                                            {item.category ||
                                                "Uncategorized"}
                                        </span>

                                        {item.source && (
                                            <span className="history-source">
                                                📰 {item.source}
                                            </span>
                                        )}

                                    </div>

                                    <h2>
                                        {item.title ||
                                            "Untitled Article"}
                                    </h2>

                                    {item.description && (
                                        <p>
                                            {item.description}
                                        </p>
                                    )}

                                    <div className="history-meta">

                                        <span>
                                            🕒{" "}
                                            {item.viewed_at
                                                ? new Date(
                                                    item.viewed_at
                                                ).toLocaleString()
                                                : "Recently viewed"}
                                        </span>

                                    </div>

                                    <div className="history-actions">

                                        <button
                                            className="view-button"
                                            onClick={() =>
                                                handleOpenArticle(
                                                    item
                                                )
                                            }
                                        >
                                            Read Article →
                                        </button>

                                        <button
                                            className="delete-button"
                                            onClick={() =>
                                                handleDelete(
                                                    item.id
                                                )
                                            }
                                        >
                                            🗑️ Remove
                                        </button>

                                    </div>

                                </div>

                            </article>
                        ))}

                    </div>
                )}

            </div>

            <style>{`

                /* =========================
                   PAGE
                ========================= */

                .history-page {
                    min-height: 100vh;
                    background: #0f172a;
                    color: #f8fafc;
                    padding: 40px 6%;
                }

                .history-container {
                    max-width: 1100px;
                    margin: 0 auto;
                }

                /* =========================
                   HEADER
                ========================= */

                .history-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: 20px;
                    margin-bottom: 35px;
                }

                .history-label {
                    color: #38bdf8;
                    font-size: 11px;
                    font-weight: 800;
                    letter-spacing: 2px;
                }

                .history-header h1 {
                    font-size: 40px;
                    margin: 8px 0;
                }

                .history-header p {
                    color: #94a3b8;
                    margin: 0;
                    font-size: 16px;
                }

                .history-icon {
                    width: 65px;
                    height: 65px;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    background: #172554;
                    border: 1px solid #1e40af;
                    border-radius: 16px;
                    font-size: 30px;
                }

                /* =========================
                   HISTORY LIST
                ========================= */

                .history-list {
                    display: flex;
                    flex-direction: column;
                    gap: 18px;
                }

                .history-card {
                    display: grid;
                    grid-template-columns: 220px 1fr;
                    gap: 22px;
                    background: #111827;
                    border: 1px solid #334155;
                    border-radius: 18px;
                    padding: 18px;
                    transition: 0.2s;
                }

                .history-card:hover {
                    border-color: #38bdf8;
                    transform: translateY(-2px);
                }

                /* =========================
                   IMAGE
                ========================= */

                .history-image-wrapper {
                    width: 100%;
                    height: 160px;
                    overflow: hidden;
                    border-radius: 12px;
                    background: #1e293b;
                }

                .history-image {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                    display: block;
                }

                .history-image-placeholder {
                    width: 100%;
                    height: 100%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 45px;
                    background: #172033;
                }

                /* =========================
                   CONTENT
                ========================= */

                .history-content {
                    min-width: 0;
                }

                .history-top {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    flex-wrap: wrap;
                    margin-bottom: 10px;
                }

                .history-category {
                    background: #172554;
                    color: #38bdf8;
                    padding: 6px 10px;
                    border-radius: 20px;
                    font-size: 11px;
                    font-weight: 800;
                }

                .history-source {
                    color: #64748b;
                    font-size: 12px;
                }

                .history-content h2 {
                    font-size: 21px;
                    line-height: 1.35;
                    margin: 0 0 10px;
                    color: #f8fafc;
                }

                .history-content p {
                    color: #94a3b8;
                    font-size: 14px;
                    line-height: 1.6;
                    margin: 0 0 12px;

                    display: -webkit-box;
                    -webkit-line-clamp: 2;
                    -webkit-box-orient: vertical;
                    overflow: hidden;
                }

                .history-meta {
                    color: #64748b;
                    font-size: 12px;
                    margin-bottom: 15px;
                }

                /* =========================
                   ACTIONS
                ========================= */

                .history-actions {
                    display: flex;
                    gap: 10px;
                    flex-wrap: wrap;
                }

                .view-button,
                .delete-button {
                    border: none;
                    padding: 10px 15px;
                    border-radius: 8px;
                    font-weight: 800;
                    cursor: pointer;
                    transition: 0.2s;
                }

                .view-button {
                    background: #0284c7;
                    color: white;
                }

                .view-button:hover {
                    background: #0369a1;
                }

                .delete-button {
                    background: #1e293b;
                    color: #fca5a5;
                    border: 1px solid #334155;
                }

                .delete-button:hover {
                    background: #450a0a;
                    border-color: #7f1d1d;
                }

                /* =========================
                   EMPTY
                ========================= */

                .empty-history {
                    background: #111827;
                    border: 1px solid #334155;
                    border-radius: 18px;
                    padding: 60px 30px;
                    text-align: center;
                }

                .empty-icon {
                    font-size: 55px;
                    margin-bottom: 15px;
                }

                .empty-history h2 {
                    margin: 0 0 10px;
                }

                .empty-history p {
                    color: #94a3b8;
                    margin-bottom: 25px;
                }

                .primary-button {
                    border: none;
                    padding: 12px 22px;
                    border-radius: 9px;
                    background: #0284c7;
                    color: white;
                    font-weight: 800;
                    cursor: pointer;
                }

                .primary-button:hover {
                    background: #0369a1;
                }

                /* =========================
                   ERROR
                ========================= */

                .history-error {
                    margin-bottom: 20px;
                    padding: 15px;
                    background: #450a0a;
                    border: 1px solid #7f1d1d;
                    border-radius: 10px;
                    color: #fca5a5;
                }

                /* =========================
                   LOADING
                ========================= */

                .history-message {
                    min-height: 80vh;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    text-align: center;
                }

                .history-message h2 {
                    margin-bottom: 8px;
                }

                .history-message p {
                    color: #94a3b8;
                }

                .history-spinner {
                    width: 45px;
                    height: 45px;
                    border: 4px solid #334155;
                    border-top-color: #38bdf8;
                    border-radius: 50%;
                    animation: historySpin 1s linear infinite;
                    margin-bottom: 20px;
                }

                @keyframes historySpin {
                    to {
                        transform: rotate(360deg);
                    }
                }

                /* =========================
                   RESPONSIVE
                ========================= */

                @media (max-width: 750px) {

                    .history-page {
                        padding: 25px 15px;
                    }

                    .history-header {
                        align-items: flex-start;
                    }

                    .history-header h1 {
                        font-size: 30px;
                    }

                    .history-icon {
                        display: none;
                    }

                    .history-card {
                        grid-template-columns: 1fr;
                    }

                    .history-image-wrapper {
                        height: 200px;
                    }

                    .history-actions {
                        flex-direction: column;
                    }

                    .view-button,
                    .delete-button {
                        width: 100%;
                    }
                }

            `}</style>

        </div>
    );
}

export default ReadingHistory;