import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function Recommendations() {
    const navigate = useNavigate();

    const [recommendations, setRecommendations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState(false);
    const [error, setError] = useState("");
    const [errorType, setErrorType] = useState("");

    const API_BASE_URL = "http://127.0.0.1:8000";

    // --------------------------------------------------
    // GET TOKEN
    // --------------------------------------------------

    const getToken = () => {
        return (
            localStorage.getItem("access") ||
            localStorage.getItem("access_token")
        );
    };

    // --------------------------------------------------
    // HANDLE API ERRORS
    // --------------------------------------------------

    const getErrorMessage = (status, data) => {
        if (status === 401) {
            return {
                type: "auth",
                message:
                    "Your login session has expired. Please login again.",
            };
        }

        if (status === 403) {
            return {
                type: "permission",
                message:
                    "You do not have permission to access recommendations.",
            };
        }

        if (status === 404) {
            return {
                type: "not-found",
                message:
                    "Recommendations service was not found. Please check the backend API.",
            };
        }

        if (status >= 500) {
            return {
                type: "server",
                message:
                    "The server is currently unavailable. Please try again later.",
            };
        }

        if (data?.error) {
            return {
                type: "api",
                message: data.error,
            };
        }

        if (data?.detail) {
            return {
                type: "api",
                message: data.detail,
            };
        }

        return {
            type: "general",
            message:
                `Unable to complete the request. HTTP ${status}.`,
        };
    };

    // --------------------------------------------------
    // LOAD RECOMMENDATIONS
    // --------------------------------------------------

    const loadRecommendations = async () => {
        setLoading(true);
        setError("");
        setErrorType("");

        const token = getToken();

        if (!token) {
            setError("Please login first.");
            setErrorType("auth");
            setLoading(false);
            return;
        }

        try {
            const response = await fetch(
                `${API_BASE_URL}/api/recommendations/`,
                {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                }
            );

            const contentType =
                response.headers.get("content-type") || "";

            if (!contentType.includes("application/json")) {
                const html = await response.text();

                console.error(
                    "Server returned non-JSON response:",
                    html
                );

                throw new Error(
                    `The server returned an unexpected response. HTTP ${response.status}.`
                );
            }

            const data = await response.json();

            if (!response.ok) {
                const apiError = getErrorMessage(
                    response.status,
                    data
                );

                setError(apiError.message);
                setErrorType(apiError.type);
                return;
            }

            const results = Array.isArray(data)
                ? data
                : Array.isArray(data?.results)
                    ? data.results
                    : [];

            setRecommendations(results);

            // Generate automatically if empty
            if (results.length === 0) {
                await generateRecommendations(token);
            }

        } catch (err) {
            console.error(
                "Recommendation Load Error:",
                err
            );

            if (
                err instanceof TypeError ||
                err.message?.includes("Failed to fetch")
            ) {
                setError(
                    "Unable to connect to the server. Please make sure the Django backend is running."
                );
                setErrorType("network");
            } else {
                setError(
                    err.message ||
                    "Failed to load recommendations."
                );
                setErrorType("general");
            }
        } finally {
            setLoading(false);
        }
    };

    // --------------------------------------------------
    // GENERATE RECOMMENDATIONS
    // --------------------------------------------------

    const generateRecommendations = async (
        token = getToken()
    ) => {
        if (!token) {
            setError("Please login first.");
            setErrorType("auth");
            return;
        }

        setGenerating(true);
        setError("");
        setErrorType("");

        try {
            const response = await fetch(
                `${API_BASE_URL}/api/recommendations/generate/`,
                {
                    method: "POST",

                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },

                    body: JSON.stringify({
                        limit: 10,
                    }),
                }
            );

            const contentType =
                response.headers.get("content-type") || "";

            if (!contentType.includes("application/json")) {
                const serverResponse =
                    await response.text();

                console.error(
                    "Generation returned non-JSON response:",
                    serverResponse
                );

                throw new Error(
                    `The server returned an unexpected response. HTTP ${response.status}.`
                );
            }

            const data = await response.json();

            if (!response.ok) {
                const apiError = getErrorMessage(
                    response.status,
                    data
                );

                setError(apiError.message);
                setErrorType(apiError.type);
                return;
            }

            const results = Array.isArray(data)
                ? data
                : Array.isArray(data?.results)
                    ? data.results
                    : [];

            setRecommendations(results);

        } catch (err) {
            console.error(
                "Recommendation Generation Error:",
                err
            );

            if (
                err instanceof TypeError ||
                err.message?.includes("Failed to fetch")
            ) {
                setError(
                    "Unable to connect to the server. Please make sure the Django backend is running."
                );
                setErrorType("network");
            } else {
                setError(
                    err.message ||
                    "Unable to generate recommendations."
                );
                setErrorType("general");
            }
        } finally {
            setGenerating(false);
        }
    };

    // --------------------------------------------------
    // MARK AS READ
    // --------------------------------------------------

    const markAsRead = async (id) => {
        const token = getToken();

        if (!token) {
            setError("Please login first.");
            setErrorType("auth");
            return false;
        }

        try {
            const response = await fetch(
                `${API_BASE_URL}/api/recommendations/${id}/read/`,
                {
                    method: "PATCH",

                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                }
            );

            if (!response.ok) {
                console.error(
                    "Failed to mark recommendation as read.",
                    response.status
                );

                if (response.status === 401) {
                    setError(
                        "Your login session has expired. Please login again."
                    );
                    setErrorType("auth");
                }

                return false;
            }

            setRecommendations((previous) =>
                previous.map((item) =>
                    item.id === id
                        ? {
                            ...item,
                            is_read: true,
                        }
                        : item
                )
            );

            return true;

        } catch (err) {
            console.error(
                "Mark Read Error:",
                err
            );

            if (
                err instanceof TypeError ||
                err.message?.includes("Failed to fetch")
            ) {
                setError(
                    "Unable to connect to the server."
                );
                setErrorType("network");
            }

            return false;
        }
    };

    // --------------------------------------------------
    // OPEN ARTICLE
    // --------------------------------------------------

    const openArticle = async (recommendation) => {
        const article =
            recommendation?.news_details;

        if (!article || !article.id) {
            setError(
                "Article information is missing. Please try again."
            );
            setErrorType("article");
            return;
        }

        await markAsRead(
            recommendation.id
        );

        navigate(
            `/news/${article.id}`
        );
    };

    // --------------------------------------------------
    // LOAD PAGE
    // --------------------------------------------------

    useEffect(() => {
        loadRecommendations();
    }, []);

    // --------------------------------------------------
    // LOADING SCREEN
    // --------------------------------------------------

    if (loading) {
        return (
            <div className="recommendations-page">

                <div className="loading-card">

                    <div className="spinner"></div>

                    <h2>
                        Loading recommendations...
                    </h2>

                    <p>
                        Finding news based on your activity.
                    </p>

                </div>

                <style>{`

                    .recommendations-page {
                        min-height: 100vh;
                        padding: 40px 25px;
                        background: #f8fafc;
                    }

                    .loading-card {
                        max-width: 700px;
                        margin: 80px auto;
                        padding: 50px;
                        background: white;
                        border-radius: 18px;
                        text-align: center;
                        border: 1px solid #e2e8f0;
                    }

                    .spinner {
                        width: 45px;
                        height: 45px;
                        margin: auto;
                        border: 4px solid #dbeafe;
                        border-top-color: #2563eb;
                        border-radius: 50%;
                        animation: spin 0.8s linear infinite;
                    }

                    .loading-card h2 {
                        color: #0f172a;
                        margin: 20px 0 8px;
                    }

                    .loading-card p {
                        color: #64748b;
                    }

                    @keyframes spin {
                        to {
                            transform: rotate(360deg);
                        }
                    }

                `}</style>
            </div>
        );
    }

    // --------------------------------------------------
    // MAIN UI
    // --------------------------------------------------

    return (
        <div className="recommendations-page">

            {/* HEADER */}

            <div className="recommendations-header">

                <div>

                    <span className="header-badge">
                        🤖 AI POWERED
                    </span>

                    <h1>
                        Recommended For You
                    </h1>

                    <p>
                        Personalized news based on
                        your reading and bookmark activity.
                    </p>

                </div>

                <button
                    className="refresh-button"
                    onClick={() =>
                        generateRecommendations()
                    }
                    disabled={generating}
                >
                    {generating
                        ? "Generating..."
                        : "🔄 Refresh"}
                </button>

            </div>

            {/* ERROR */}

            {error && (
                <div className="error-card">

                    <span className="error-icon">
                        ⚠️
                    </span>

                    <div className="error-content">

                        <strong>
                            Recommendation Error
                        </strong>

                        <p>
                            {error}
                        </p>

                        <div className="error-actions">

                            {errorType === "auth" ? (

                                <button
                                    className="error-button"
                                    onClick={() =>
                                        navigate("/login")
                                    }
                                >
                                    🔐 Login
                                </button>

                            ) : (

                                <button
                                    className="error-button"
                                    onClick={() =>
                                        loadRecommendations()
                                    }
                                >
                                    ↻ Try Again
                                </button>

                            )}

                        </div>

                    </div>

                </div>
            )}

            {/* GENERATING */}

            {generating && (
                <div className="generating-card">

                    <div className="small-spinner"></div>

                    <span>
                        Generating personalized recommendations...
                    </span>

                </div>
            )}

            {/* EMPTY */}

            {!error &&
                recommendations.length === 0 &&
                !generating && (

                    <div className="empty-card">

                        <div className="empty-icon">
                            📰
                        </div>

                        <h2>
                            No recommendations yet
                        </h2>

                        <p>
                            Read or bookmark some news
                            articles and we'll recommend
                            similar content for you.
                        </p>

                        <button
                            onClick={() =>
                                generateRecommendations()
                            }
                        >
                            Generate Recommendations
                        </button>

                    </div>
                )}

            {/* RECOMMENDATION GRID */}

            {recommendations.length > 0 && (

                <div className="recommendation-grid">

                    {recommendations.map(
                        (recommendation) => {

                            const article =
                                recommendation?.news_details;

                            if (!article) {
                                return null;
                            }

                            return (
                                <article
                                    key={recommendation.id}
                                    className={
                                        `recommendation-card ${recommendation.is_read
                                            ? "read"
                                            : ""
                                        }`
                                    }
                                >

                                    {/* IMAGE */}

                                    <div className="article-image">

                                        {article.image ? (

                                            <img
                                                src={
                                                    article.image
                                                }
                                                alt={
                                                    article.title ||
                                                    "News article"
                                                }
                                                onError={(event) => {
                                                    event.currentTarget.style.display =
                                                        "none";

                                                    event.currentTarget
                                                        .parentElement
                                                        .classList
                                                        .add(
                                                            "image-fallback"
                                                        );
                                                }}
                                            />

                                        ) : (

                                            <div className="image-fallback">
                                                📰
                                            </div>

                                        )}

                                        {/* SCORE */}

                                        {recommendation.score !==
                                            null &&
                                            recommendation.score !==
                                            undefined && (

                                                <div className="score-badge">
                                                    ⭐{" "}
                                                    {Math.round(
                                                        Number(
                                                            recommendation.score
                                                        ) * 100
                                                    )}
                                                    %
                                                </div>

                                            )}

                                    </div>

                                    {/* ARTICLE CONTENT */}

                                    <div className="article-content">

                                        {/* CATEGORY */}

                                        {article.category && (

                                            <span className="category">
                                                {article.category}
                                            </span>

                                        )}

                                        {/* TITLE */}

                                        <h2>
                                            {article.title ||
                                                "Untitled Article"}
                                        </h2>

                                        {/* DESCRIPTION */}

                                        {article.description && (

                                            <p className="description">
                                                {
                                                    article.description
                                                }
                                            </p>

                                        )}

                                        {/* REASON */}

                                        {recommendation.reason && (

                                            <div className="reason">

                                                <span>
                                                    💡
                                                </span>

                                                <p>
                                                    {
                                                        recommendation.reason
                                                    }
                                                </p>

                                            </div>

                                        )}

                                        {/* FOOTER */}

                                        <div className="card-footer">

                                            <span
                                                className={
                                                    recommendation.is_read
                                                        ? "read-status"
                                                        : "unread-status"
                                                }
                                            >
                                                {recommendation.is_read
                                                    ? "✓ Read"
                                                    : "● New"}
                                            </span>

                                            <button
                                                onClick={() =>
                                                    openArticle(
                                                        recommendation
                                                    )
                                                }
                                            >
                                                Read Article →
                                            </button>

                                        </div>

                                    </div>

                                </article>
                            );
                        }
                    )}

                </div>
            )}

            {/* CSS */}

            <style>{`

                * {
                    box-sizing: border-box;
                }

                .recommendations-page {
                    min-height: 100vh;
                    padding: 40px 25px 70px;
                    background: #f8fafc;
                }

                .recommendations-header {
                    max-width: 1200px;
                    margin: 0 auto 30px;
                    padding: 30px;
                    background: white;
                    border: 1px solid #e2e8f0;
                    border-radius: 20px;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 25px;
                    box-shadow:
                        0 5px 20px
                        rgba(15, 23, 42, 0.05);
                }

                .header-badge {
                    display: inline-block;
                    padding: 6px 12px;
                    margin-bottom: 10px;
                    background: #dbeafe;
                    color: #1d4ed8;
                    border-radius: 999px;
                    font-size: 11px;
                    font-weight: 800;
                }

                .recommendations-header h1 {
                    margin: 0 0 8px;
                    color: #0f172a;
                    font-size: 32px;
                }

                .recommendations-header p {
                    margin: 0;
                    color: #64748b;
                    font-size: 15px;
                }

                .refresh-button {
                    border: none;
                    background: #2563eb;
                    color: white;
                    padding: 12px 20px;
                    border-radius: 10px;
                    font-weight: 700;
                    cursor: pointer;
                    white-space: nowrap;
                }

                .refresh-button:hover {
                    background: #1d4ed8;
                }

                .refresh-button:disabled {
                    opacity: 0.6;
                    cursor: not-allowed;
                }

                /* ERROR */

                .error-card {
                    max-width: 1200px;
                    margin: 0 auto 25px;
                    padding: 18px;
                    background: #fef2f2;
                    border: 1px solid #fecaca;
                    color: #991b1b;
                    border-radius: 12px;
                    display: flex;
                    gap: 12px;
                }

                .error-icon {
                    font-size: 22px;
                }

                .error-content {
                    flex: 1;
                }

                .error-card strong {
                    display: block;
                    margin-bottom: 5px;
                }

                .error-card p {
                    margin: 0 0 12px;
                    font-size: 13px;
                    line-height: 1.5;
                }

                .error-actions {
                    display: flex;
                    gap: 10px;
                }

                .error-button {
                    border: none;
                    padding: 9px 15px;
                    background: #dc2626;
                    color: white;
                    border-radius: 8px;
                    font-weight: 700;
                    cursor: pointer;
                }

                .error-button:hover {
                    background: #b91c1c;
                }

                /* GENERATING */

                .generating-card {
                    max-width: 1200px;
                    margin: 0 auto 25px;
                    padding: 15px 18px;
                    background: #eff6ff;
                    border: 1px solid #bfdbfe;
                    color: #1d4ed8;
                    border-radius: 10px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 10px;
                    font-weight: 600;
                }

                .small-spinner {
                    width: 20px;
                    height: 20px;
                    border: 3px solid #bfdbfe;
                    border-top-color: #2563eb;
                    border-radius: 50%;
                    animation: spin 0.7s linear infinite;
                }

                /* GRID */

                .recommendation-grid {
                    max-width: 1200px;
                    margin: 0 auto;
                    display: grid;
                    grid-template-columns:
                        repeat(
                            auto-fit,
                            minmax(300px, 1fr)
                        );
                    gap: 24px;
                }

                .recommendation-card {
                    overflow: hidden;
                    background: white;
                    border: 1px solid #e2e8f0;
                    border-radius: 18px;
                    box-shadow:
                        0 5px 18px
                        rgba(15, 23, 42, 0.06);
                    transition:
                        transform 0.2s ease,
                        box-shadow 0.2s ease;
                }

                .recommendation-card:hover {
                    transform: translateY(-4px);
                    box-shadow:
                        0 12px 30px
                        rgba(15, 23, 42, 0.12);
                }

                .recommendation-card.read {
                    opacity: 0.88;
                }

                .article-image {
                    position: relative;
                    height: 210px;
                    overflow: hidden;
                    background: #e2e8f0;
                }

                .article-image img {
                    width: 100%;
                    height: 100%;
                    display: block;
                    object-fit: cover;
                }

                .image-fallback {
                    height: 100%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 55px;
                    color: #94a3b8;
                }

                .score-badge {
                    position: absolute;
                    top: 12px;
                    right: 12px;
                    padding: 7px 11px;
                    background: white;
                    color: #0f172a;
                    border-radius: 999px;
                    font-size: 12px;
                    font-weight: 800;
                    box-shadow:
                        0 3px 10px
                        rgba(0, 0, 0, 0.15);
                }

                .article-content {
                    padding: 20px;
                }

                .category {
                    display: inline-block;
                    padding: 5px 10px;
                    margin-bottom: 10px;
                    background: #eff6ff;
                    color: #2563eb;
                    border-radius: 999px;
                    font-size: 11px;
                    font-weight: 800;
                }

                .article-content h2 {
                    margin: 0 0 12px;
                    color: #0f172a;
                    font-size: 19px;
                    line-height: 1.4;
                    display: -webkit-box;
                    -webkit-line-clamp: 3;
                    -webkit-box-orient: vertical;
                    overflow: hidden;
                }

                .description {
                    margin: 0 0 15px;
                    color: #64748b;
                    font-size: 13px;
                    line-height: 1.6;
                    display: -webkit-box;
                    -webkit-line-clamp: 4;
                    -webkit-box-orient: vertical;
                    overflow: hidden;
                }

                .reason {
                    display: flex;
                    gap: 8px;
                    padding: 11px;
                    margin-bottom: 18px;
                    background: #f8fafc;
                    border-radius: 9px;
                }

                .reason p {
                    margin: 0;
                    color: #64748b;
                    font-size: 12px;
                    line-height: 1.5;
                }

                .card-footer {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 10px;
                    padding-top: 15px;
                    border-top: 1px solid #e2e8f0;
                }

                .card-footer button {
                    border: none;
                    padding: 9px 13px;
                    background: #2563eb;
                    color: white;
                    border-radius: 8px;
                    font-size: 12px;
                    font-weight: 700;
                    cursor: pointer;
                }

                .card-footer button:hover {
                    background: #1d4ed8;
                }

                .unread-status {
                    color: #2563eb;
                    font-size: 12px;
                    font-weight: 700;
                }

                .read-status {
                    color: #16a34a;
                    font-size: 12px;
                    font-weight: 700;
                }

                /* EMPTY */

                .empty-card {
                    max-width: 700px;
                    margin: 70px auto;
                    padding: 50px 30px;
                    background: white;
                    border: 1px dashed #cbd5e1;
                    border-radius: 18px;
                    text-align: center;
                }

                .empty-icon {
                    font-size: 55px;
                    margin-bottom: 15px;
                }

                .empty-card h2 {
                    color: #334155;
                    margin: 0 0 10px;
                }

                .empty-card p {
                    color: #64748b;
                    line-height: 1.6;
                    margin-bottom: 22px;
                }

                .empty-card button {
                    border: none;
                    padding: 12px 20px;
                    background: #2563eb;
                    color: white;
                    border-radius: 9px;
                    font-weight: 700;
                    cursor: pointer;
                }

                /* RESPONSIVE */

                @media (max-width: 700px) {

                    .recommendations-page {
                        padding: 25px 15px 50px;
                    }

                    .recommendations-header {
                        padding: 22px;
                        flex-direction: column;
                        align-items: flex-start;
                    }

                    .recommendations-header h1 {
                        font-size: 25px;
                    }

                    .refresh-button {
                        width: 100%;
                    }

                    .recommendation-grid {
                        grid-template-columns: 1fr;
                    }

                }

            `}</style>

        </div>
    );
}

export default Recommendations;