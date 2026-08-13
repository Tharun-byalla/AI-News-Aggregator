import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";

const API_BASE_URL = "http://127.0.0.1:8000";

function NewsDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [article, setArticle] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [bookmarkLoading, setBookmarkLoading] = useState(false);
    const [bookmarked, setBookmarked] = useState(false);

    const [historyLoading, setHistoryLoading] = useState(false);

    const [aiLoading, setAiLoading] = useState("");
    const [aiResult, setAiResult] = useState(null);
    const [aiError, setAiError] = useState("");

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
    // FETCH ARTICLE
    // ============================================================

    useEffect(() => {
        fetchArticle();
    }, [id]);

    const fetchArticle = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await axios.get(
                `${API_BASE_URL}/api/news/${id}/`
            );

            setArticle(response.data);

        } catch (err) {
            console.error(
                "News details error:",
                err.response?.data || err.message
            );

            setError("Unable to load this news article.");

        } finally {
            setLoading(false);
        }
    };

    // ============================================================
    // SAVE READING HISTORY
    // ============================================================

    useEffect(() => {
        if (article) {
            saveReadingHistory();
        }
    }, [article]);

    const saveReadingHistory = async () => {
        const token = getToken();

        if (!token || !article) {
            return;
        }

        try {
            setHistoryLoading(true);

            const historyData = {
                title: article.title || "",
                description: article.description || "",
                url: article.url || "",
                image: article.image_url || "",
                source: article.source || "",
                category: article.category || "",
            };

            await axios.post(
                `${API_BASE_URL}/api/history/`,
                historyData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                }
            );

        } catch (err) {
            console.error(
                "Reading history error:",
                err.response?.data || err.message
            );

        } finally {
            setHistoryLoading(false);
        }
    };

    // ============================================================
    // BOOKMARK
    // ============================================================

    const handleBookmark = async () => {
        const token = getToken();

        if (!token) {
            navigate("/login");
            return;
        }

        if (!article) {
            return;
        }

        try {
            setBookmarkLoading(true);

            if (bookmarked) {
                setBookmarked(false);
                return;
            }

            await axios.post(
                `${API_BASE_URL}/api/bookmarks/`,
                {
                    title: article.title || "",
                    description: article.description || "",
                    url: article.url || "",
                    image: article.image_url || "",
                    published_at: article.published_at || null,
                    source: article.source || "",
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                }
            );

            setBookmarked(true);

        } catch (err) {
            console.error(
                "Bookmark error:",
                err.response?.data || err.message
            );

        } finally {
            setBookmarkLoading(false);
        }
    };

    // ============================================================
    // OPEN AI CHAT
    // ============================================================

    const openAIChat = () => {
        if (!article) {
            return;
        }

        navigate(`/chat/${article.id}`);
    };

    // ============================================================
    // AI TOOLS
    // ============================================================

    const runAITool = async (tool) => {
        const token = getToken();

        if (!token) {
            navigate("/login");
            return;
        }

        if (!article) {
            return;
        }

        try {
            setAiLoading(tool);
            setAiError("");
            setAiResult(null);

            const endpoints = {
                summary: `${API_BASE_URL}/api/ai/summary/`,
                explanation: `${API_BASE_URL}/api/ai/explanation/`,
                sentiment: `${API_BASE_URL}/api/ai/sentiment/`,
                keywords: `${API_BASE_URL}/api/ai/keywords/`,
                categorization: `${API_BASE_URL}/api/ai/categorize/`,
            };

            const endpoint = endpoints[tool];

            if (!endpoint) {
                throw new Error("Invalid AI tool selected.");
            }

            const response = await axios.post(
                endpoint,
                {
                    news_id: article.id,
                    title: article.title || "",
                    description: article.description || "",
                    content:
                        article.content ||
                        article.description ||
                        "",
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                }
            );

            console.log(`${tool} response:`, response.data);

            setAiResult({
                tool,
                data: response.data,
            });

        } catch (err) {
            console.error(
                `${tool} error:`,
                err.response?.data || err.message
            );

            const toolNames = {
                summary: "summary",
                explanation: "explanation",
                sentiment: "sentiment analysis",
                keywords: "keywords",
                categorization: "category",
            };

            setAiError(
                `Unable to generate ${toolNames[tool] || "AI result"}.`
            );

        } finally {
            setAiLoading("");
        }
    };

    // ============================================================
    // AI RESULT
    // ============================================================

    const renderAIResult = () => {
        if (!aiResult) {
            return null;
        }

        const { tool, data } = aiResult;

        if (tool === "summary") {
            return (
                <div className="ai-result summary-result">
                    <div className="result-title">
                        🤖 AI Summary
                    </div>

                    <p>
                        {data.summary ||
                            data.result ||
                            data.message ||
                            "No summary returned."}
                    </p>
                </div>
            );
        }

        if (tool === "explanation") {
            return (
                <div className="ai-result explanation-result">
                    <div className="result-title">
                        💡 AI Explanation
                    </div>

                    <p>
                        {data.explanation ||
                            data.result ||
                            data.message ||
                            "No explanation returned."}
                    </p>
                </div>
            );
        }

        if (tool === "sentiment") {
            return (
                <div className="ai-result">
                    <div className="result-title">
                        😊 Sentiment Analysis
                    </div>

                    <div className="sentiment-value">
                        {data.sentiment ||
                            data.label ||
                            data.result ||
                            "Unknown"}
                    </div>

                    {data.score !== undefined && (
                        <p className="confidence-text">
                            Confidence Score: {data.score}
                        </p>
                    )}
                </div>
            );
        }

        if (tool === "keywords") {
            const keywords =
                data.keywords ||
                data.results ||
                [];

            return (
                <div className="ai-result">
                    <div className="result-title">
                        🔑 Extracted Keywords
                    </div>

                    <div className="keywords-list">
                        {Array.isArray(keywords) &&
                            keywords.length > 0 ? (
                            keywords.map((keyword, index) => (
                                <span
                                    key={index}
                                    className="keyword-tag"
                                >
                                    {typeof keyword === "string"
                                        ? keyword
                                        : keyword.keyword ||
                                        keyword.text ||
                                        JSON.stringify(keyword)}
                                </span>
                            ))
                        ) : (
                            <span className="no-result">
                                No keywords found.
                            </span>
                        )}
                    </div>
                </div>
            );
        }

        if (tool === "categorization") {
            return (
                <div className="ai-result">
                    <div className="result-title">
                        🏷️ AI Category
                    </div>

                    <div className="category-result">
                        {data.category ||
                            data.result ||
                            data.label ||
                            "Uncategorized"}
                    </div>
                </div>
            );
        }

        return null;
    };

    // ============================================================
    // LOADING
    // ============================================================

    if (loading) {
        return (
            <div className="details-message">
                <div className="details-spinner"></div>

                <h2>Loading Article...</h2>
            </div>
        );
    }

    // ============================================================
    // ERROR
    // ============================================================

    if (error || !article) {
        return (
            <div className="details-message">
                <div className="message-icon">
                    ⚠️
                </div>

                <h2>Unable to Load News</h2>

                <p>
                    {error || "Article not found."}
                </p>

                <button
                    className="primary-button"
                    onClick={() => navigate("/news")}
                >
                    ← Back to News
                </button>
            </div>
        );
    }

    // ============================================================
    // PAGE
    // ============================================================

    return (
        <div className="news-details-page">

            <div className="details-container">

                {/* BACK BUTTON */}

                <button
                    className="back-button"
                    onClick={() => navigate("/news")}
                >
                    ← Back to News
                </button>

                {/* ==================================================
                    ARTICLE
                ================================================== */}

                <article className="article-card">

                    <div className="article-top">

                        <span className="article-category">
                            {article.category ||
                                "Uncategorized"}
                        </span>

                        <span className="article-source">
                            📰{" "}
                            {article.source ||
                                "Unknown Source"}
                        </span>

                    </div>

                    <h1>
                        {article.title}
                    </h1>

                    <div className="article-meta">

                        {article.author && (
                            <span>
                                ✍️ By {article.author}
                            </span>
                        )}

                        {article.published_at && (
                            <span>
                                🕒{" "}
                                {new Date(
                                    article.published_at
                                ).toLocaleString()}
                            </span>
                        )}

                    </div>

                    {article.image_url && (
                        <img
                            src={article.image_url}
                            alt={article.title}
                            className="article-image"
                        />
                    )}

                    {article.description && (
                        <div className="article-description">
                            {article.description}
                        </div>
                    )}

                    {article.content && (
                        <div className="article-content">
                            {article.content}
                        </div>
                    )}

                    {/* ==================================================
                        ACTION BUTTONS
                    ================================================== */}

                    <div className="article-actions">

                        <button
                            className={
                                bookmarked
                                    ? "action-button bookmark saved"
                                    : "action-button bookmark"
                            }
                            onClick={handleBookmark}
                            disabled={bookmarkLoading}
                        >
                            {bookmarkLoading
                                ? "Saving..."
                                : bookmarked
                                    ? "🔖 Saved"
                                    : "🔖 Bookmark"}
                        </button>

                        <button
                            className="action-button chat"
                            onClick={openAIChat}
                        >
                            💬 Chat About Article
                        </button>

                        {article.url && (
                            <button
                                className="action-button source"
                                onClick={() =>
                                    window.open(
                                        article.url,
                                        "_blank",
                                        "noopener,noreferrer"
                                    )
                                }
                            >
                                🔗 Open Original
                            </button>
                        )}

                    </div>

                    {/* HISTORY */}

                    {getToken() && (
                        <div className="history-status">

                            <span
                                className={
                                    historyLoading
                                        ? "history-dot loading"
                                        : "history-dot"
                                }
                            ></span>

                            {historyLoading
                                ? "Saving to reading history..."
                                : "Added to reading history"}

                        </div>
                    )}

                </article>

                {/* ==================================================
                    AI SECTION
                ================================================== */}

                <section className="ai-section">

                    <div className="ai-header">

                        <div>
                            <span className="ai-label">
                                ARTIFICIAL INTELLIGENCE
                            </span>

                            <h2>
                                Analyze This Article
                            </h2>

                            <p>
                                Use AI-powered tools to
                                understand this news article.
                            </p>
                        </div>

                        <div className="ai-icon">
                            ✨
                        </div>

                    </div>

                    {/* AI TOOLS */}

                    <div className="ai-tools-grid">

                        <button
                            className="ai-tool summary-tool"
                            onClick={() =>
                                runAITool("summary")
                            }
                            disabled={!!aiLoading}
                        >
                            <span className="tool-icon">
                                🤖
                            </span>

                            <strong>
                                AI Summarization
                            </strong>

                            <small>
                                Get a concise summary
                            </small>
                        </button>

                        <button
                            className="ai-tool explanation-tool"
                            onClick={() =>
                                runAITool("explanation")
                            }
                            disabled={!!aiLoading}
                        >
                            <span className="tool-icon">
                                💡
                            </span>

                            <strong>
                                AI Explanation
                            </strong>

                            <small>
                                Understand the article
                            </small>
                        </button>

                        <button
                            className="ai-tool sentiment-tool"
                            onClick={() =>
                                runAITool("sentiment")
                            }
                            disabled={!!aiLoading}
                        >
                            <span className="tool-icon">
                                😊
                            </span>

                            <strong>
                                Sentiment Analysis
                            </strong>

                            <small>
                                Analyze article tone
                            </small>
                        </button>

                        <button
                            className="ai-tool keyword-tool"
                            onClick={() =>
                                runAITool("keywords")
                            }
                            disabled={!!aiLoading}
                        >
                            <span className="tool-icon">
                                🔑
                            </span>

                            <strong>
                                Keyword Extraction
                            </strong>

                            <small>
                                Find important keywords
                            </small>
                        </button>

                        <button
                            className="ai-tool category-tool"
                            onClick={() =>
                                runAITool("categorization")
                            }
                            disabled={!!aiLoading}
                        >
                            <span className="tool-icon">
                                🏷️
                            </span>

                            <strong>
                                News Categorization
                            </strong>

                            <small>
                                Detect article category
                            </small>
                        </button>

                    </div>

                    {/* AI LOADING */}

                    {aiLoading && (
                        <div className="ai-loading">
                            <div className="small-spinner"></div>

                            <div>
                                <strong>
                                    AI is analyzing...
                                </strong>

                                <small>
                                    Please wait for the result.
                                </small>
                            </div>
                        </div>
                    )}

                    {/* AI ERROR */}

                    {aiError && (
                        <div className="ai-error">
                            ⚠️ {aiError}
                        </div>
                    )}

                    {/* AI RESULT */}

                    {renderAIResult()}

                </section>

            </div>

            {/* ======================================================
                PAGE CSS
            ====================================================== */}

            <style>{`

                * {
                    box-sizing: border-box;
                }

                body {
                    margin: 0;
                }

                .news-details-page {
                    min-height: 100vh;
                    background:
                        radial-gradient(
                            circle at top left,
                            #1e1b4b 0%,
                            #0f172a 38%,
                            #020617 100%
                        );
                    color: #f8fafc;
                    padding: 45px 6%;
                }

                .details-container {
                    max-width: 1150px;
                    margin: auto;
                }

                /* BACK */

                .back-button {
                    border: 1px solid #334155;
                    background: rgba(15, 23, 42, 0.8);
                    color: #c4b5fd;
                    padding: 11px 17px;
                    border-radius: 10px;
                    font-size: 14px;
                    font-weight: 800;
                    cursor: pointer;
                    margin-bottom: 25px;
                    transition: 0.2s;
                }

                .back-button:hover {
                    background: #312e81;
                    border-color: #8b5cf6;
                    color: white;
                    transform: translateX(-3px);
                }

                /* ARTICLE */

                .article-card {
                    background:
                        linear-gradient(
                            145deg,
                            rgba(30, 41, 59, 0.95),
                            rgba(15, 23, 42, 0.98)
                        );
                    border: 1px solid #334155;
                    border-radius: 24px;
                    padding: 38px;
                    box-shadow:
                        0 25px 70px
                        rgba(0, 0, 0, 0.35);
                }

                .article-top {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: 15px;
                    flex-wrap: wrap;
                    margin-bottom: 22px;
                }

                .article-category {
                    background: #312e81;
                    color: #c4b5fd;
                    border: 1px solid #4f46e5;
                    padding: 7px 13px;
                    border-radius: 20px;
                    font-size: 12px;
                    font-weight: 800;
                }

                .article-source {
                    color: #94a3b8;
                    font-size: 13px;
                    font-weight: 600;
                }

                .article-card h1 {
                    font-size: clamp(30px, 5vw, 48px);
                    line-height: 1.12;
                    letter-spacing: -1px;
                    margin: 0 0 18px;
                }

                .article-meta {
                    display: flex;
                    gap: 18px;
                    flex-wrap: wrap;
                    color: #94a3b8;
                    font-size: 13px;
                    margin-bottom: 28px;
                }

                .article-image {
                    width: 100%;
                    max-height: 520px;
                    object-fit: cover;
                    border-radius: 18px;
                    margin-bottom: 28px;
                    border: 1px solid #334155;
                }

                .article-description {
                    color: #e2e8f0;
                    font-size: 19px;
                    line-height: 1.8;
                    font-weight: 600;
                    margin-bottom: 22px;
                }

                .article-content {
                    color: #cbd5e1;
                    font-size: 16px;
                    line-height: 1.9;
                    white-space: pre-line;
                }

                /* ACTIONS */

                .article-actions {
                    display: flex;
                    gap: 12px;
                    flex-wrap: wrap;
                    margin-top: 32px;
                    padding-top: 25px;
                    border-top: 1px solid #334155;
                }

                .action-button {
                    border: none;
                    padding: 13px 19px;
                    border-radius: 10px;
                    font-weight: 800;
                    cursor: pointer;
                    transition: 0.2s;
                }

                .action-button:hover {
                    transform: translateY(-2px);
                }

                .action-button:disabled {
                    opacity: 0.6;
                    cursor: not-allowed;
                    transform: none;
                }

                .bookmark {
                    background: #2563eb;
                    color: white;
                }

                .bookmark:hover {
                    background: #1d4ed8;
                }

                .bookmark.saved {
                    background: #16a34a;
                }

                .chat {
                    background: #7c3aed;
                    color: white;
                }

                .chat:hover {
                    background: #6d28d9;
                }

                .source {
                    background: #1e293b;
                    color: #67e8f9;
                    border: 1px solid #334155;
                }

                .source:hover {
                    background: #334155;
                }

                /* HISTORY */

                .history-status {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    margin-top: 18px;
                    color: #64748b;
                    font-size: 12px;
                }

                .history-dot {
                    width: 8px;
                    height: 8px;
                    background: #22c55e;
                    border-radius: 50%;
                }

                .history-dot.loading {
                    background: #f59e0b;
                    animation: historyPulse 1s infinite;
                }

                @keyframes historyPulse {
                    0% {
                        opacity: 1;
                    }

                    50% {
                        opacity: 0.3;
                    }

                    100% {
                        opacity: 1;
                    }
                }

                /* AI SECTION */

                .ai-section {
                    margin-top: 30px;
                    background:
                        linear-gradient(
                            145deg,
                            rgba(30, 27, 75, 0.95),
                            rgba(15, 23, 42, 0.98)
                        );
                    border: 1px solid #4338ca;
                    border-radius: 24px;
                    padding: 32px;
                    box-shadow:
                        0 25px 70px
                        rgba(0, 0, 0, 0.25);
                }

                .ai-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: 20px;
                    margin-bottom: 28px;
                }

                .ai-label {
                    color: #a78bfa;
                    font-size: 11px;
                    font-weight: 900;
                    letter-spacing: 2px;
                }

                .ai-header h2 {
                    font-size: 30px;
                    margin: 8px 0;
                }

                .ai-header p {
                    color: #94a3b8;
                    margin: 0;
                    line-height: 1.6;
                }

                .ai-icon {
                    width: 68px;
                    height: 68px;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    background:
                        linear-gradient(
                            135deg,
                            #4c1d95,
                            #312e81
                        );
                    border: 1px solid #7c3aed;
                    border-radius: 18px;
                    font-size: 30px;
                    box-shadow:
                        0 10px 30px
                        rgba(124, 58, 237, 0.25);
                }

                /* AI GRID */

                .ai-tools-grid {
                    display: grid;
                    grid-template-columns:
                        repeat(5, minmax(0, 1fr));
                    gap: 13px;
                }

                .ai-tool {
                    min-height: 165px;
                    padding: 21px 17px;
                    border: 1px solid #334155;
                    border-radius: 16px;
                    background: rgba(15, 23, 42, 0.85);
                    color: #f8fafc;
                    cursor: pointer;
                    display: flex;
                    flex-direction: column;
                    align-items: flex-start;
                    text-align: left;
                    gap: 9px;
                    transition: 0.25s;
                }

                .ai-tool:hover {
                    transform: translateY(-5px);
                    border-color: #8b5cf6;
                    background: #1e1b4b;
                    box-shadow:
                        0 12px 30px
                        rgba(124, 58, 237, 0.18);
                }

                .ai-tool:disabled {
                    opacity: 0.55;
                    cursor: not-allowed;
                    transform: none;
                }

                .tool-icon {
                    font-size: 30px;
                }

                .ai-tool strong {
                    font-size: 14px;
                    line-height: 1.3;
                }

                .ai-tool small {
                    color: #94a3b8;
                    line-height: 1.45;
                }

                /* TOOL HIGHLIGHTS */

                .summary-tool:hover {
                    border-color: #38bdf8;
                }

                .explanation-tool:hover {
                    border-color: #fbbf24;
                }

                .sentiment-tool:hover {
                    border-color: #fb7185;
                }

                .keyword-tool:hover {
                    border-color: #22d3ee;
                }

                .category-tool:hover {
                    border-color: #a78bfa;
                }

                /* LOADING */

                .ai-loading {
                    display: flex;
                    align-items: center;
                    gap: 13px;
                    margin-top: 22px;
                    padding: 17px;
                    background: #1e1b4b;
                    border: 1px solid #4338ca;
                    border-radius: 12px;
                    color: #c4b5fd;
                }

                .ai-loading strong {
                    display: block;
                    margin-bottom: 3px;
                }

                .ai-loading small {
                    color: #94a3b8;
                }

                .small-spinner {
                    width: 22px;
                    height: 22px;
                    border: 3px solid #334155;
                    border-top-color: #a78bfa;
                    border-radius: 50%;
                    animation: aiSpin 0.8s linear infinite;
                    flex-shrink: 0;
                }

                @keyframes aiSpin {
                    to {
                        transform: rotate(360deg);
                    }
                }

                /* ERROR */

                .ai-error {
                    margin-top: 22px;
                    padding: 16px;
                    background: #450a0a;
                    border: 1px solid #7f1d1d;
                    border-radius: 12px;
                    color: #fca5a5;
                }

                /* RESULT */

                .ai-result {
                    margin-top: 22px;
                    padding: 24px;
                    background: rgba(15, 23, 42, 0.95);
                    border: 1px solid #475569;
                    border-radius: 16px;
                }

                .result-title {
                    color: #a78bfa;
                    font-size: 17px;
                    font-weight: 900;
                    margin-bottom: 14px;
                }

                .ai-result p {
                    color: #cbd5e1;
                    line-height: 1.8;
                    margin: 0;
                    white-space: pre-line;
                }

                .confidence-text {
                    margin-top: 12px !important;
                    color: #94a3b8 !important;
                    font-size: 13px;
                }

                .sentiment-value,
                .category-result {
                    display: inline-block;
                    padding: 11px 18px;
                    border-radius: 10px;
                    background: #312e81;
                    border: 1px solid #4f46e5;
                    color: #c4b5fd;
                    font-weight: 900;
                }

                .keywords-list {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 9px;
                }

                .keyword-tag {
                    padding: 8px 12px;
                    border-radius: 20px;
                    background: #164e63;
                    border: 1px solid #0891b2;
                    color: #67e8f9;
                    font-size: 12px;
                    font-weight: 800;
                }

                .no-result {
                    color: #64748b;
                    font-size: 14px;
                }

                /* MESSAGE */

                .details-message {
                    min-height: 80vh;
                    display: flex;
                    flex-direction: column;
                    justify-content: center;
                    align-items: center;
                    text-align: center;
                    background: #020617;
                    color: #f8fafc;
                    padding: 30px;
                }

                .message-icon {
                    font-size: 50px;
                    margin-bottom: 15px;
                }

                .details-message p {
                    color: #94a3b8;
                    margin-bottom: 20px;
                }

                .primary-button {
                    border: none;
                    padding: 13px 23px;
                    border-radius: 10px;
                    background: #4f46e5;
                    color: white;
                    font-weight: 800;
                    cursor: pointer;
                }

                .primary-button:hover {
                    background: #4338ca;
                }

                /* LOADING */

                .details-spinner {
                    width: 48px;
                    height: 48px;
                    border: 4px solid #334155;
                    border-top-color: #8b5cf6;
                    border-radius: 50%;
                    animation: detailsSpin 1s linear infinite;
                    margin-bottom: 20px;
                }

                @keyframes detailsSpin {
                    to {
                        transform: rotate(360deg);
                    }
                }

                /* RESPONSIVE */

                @media (max-width: 1050px) {
                    .ai-tools-grid {
                        grid-template-columns:
                            repeat(3, 1fr);
                    }
                }

                @media (max-width: 750px) {
                    .ai-tools-grid {
                        grid-template-columns:
                            repeat(2, 1fr);
                    }

                    .article-card,
                    .ai-section {
                        padding: 24px;
                    }
                }

                @media (max-width: 550px) {

                    .news-details-page {
                        padding: 25px 14px;
                    }

                    .article-card,
                    .ai-section {
                        padding: 20px;
                    }

                    .article-card h1 {
                        font-size: 30px;
                    }

                    .article-description {
                        font-size: 16px;
                    }

                    .ai-header {
                        align-items: flex-start;
                    }

                    .ai-icon {
                        display: none;
                    }

                    .ai-tools-grid {
                        grid-template-columns: 1fr;
                    }

                    .ai-tool {
                        min-height: auto;
                    }

                    .article-actions {
                        flex-direction: column;
                    }

                    .action-button {
                        width: 100%;
                    }
                }

            `}</style>

        </div>
    );
}

export default NewsDetails;

