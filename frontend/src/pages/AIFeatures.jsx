import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function AIFeatures() {
    const navigate = useNavigate();

    // =========================
    // API
    // =========================

    const API = "http://127.0.0.1:8000/api";

    // =========================
    // NEWS
    // =========================

    const [newsList, setNewsList] = useState([]);
    const [selectedNews, setSelectedNews] = useState(null);

    const [loadingNews, setLoadingNews] = useState(true);
    const [newsError, setNewsError] = useState("");

    // =========================
    // AI RESULTS
    // =========================

    const [summary, setSummary] = useState("");

    const [explanation, setExplanation] = useState("");
    const [keyPoints, setKeyPoints] = useState([]);

    const [sentiment, setSentiment] = useState(null);
    const [keywords, setKeywords] = useState([]);
    const [category, setCategory] = useState("");

    // =========================
    // AI LOADING
    // =========================

    const [summaryLoading, setSummaryLoading] = useState(false);
    const [explanationLoading, setExplanationLoading] = useState(false);
    const [sentimentLoading, setSentimentLoading] = useState(false);
    const [keywordLoading, setKeywordLoading] = useState(false);
    const [categoryLoading, setCategoryLoading] = useState(false);

    // =========================
    // AI ERRORS
    // =========================

    const [summaryError, setSummaryError] = useState("");
    const [explanationError, setExplanationError] = useState("");
    const [sentimentError, setSentimentError] = useState("");
    const [keywordError, setKeywordError] = useState("");
    const [categoryError, setCategoryError] = useState("");

    // =========================
    // GET TOKEN
    // =========================

    const getToken = () => {
        return (
            localStorage.getItem("access") ||
            localStorage.getItem("access_token")
        );
    };

    // =========================
    // FETCH NEWS
    // =========================

    useEffect(() => {
        fetchNews();
    }, []);

    const fetchNews = async () => {
        try {
            setLoadingNews(true);
            setNewsError("");

            const token = getToken();

            if (!token) {
                setNewsError(
                    "Your login session has expired. Please login again."
                );
                return;
            }

            const response = await axios.get(
                `${API}/news/`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            console.log("News API:", response.data);

            let articles = [];

            if (Array.isArray(response.data)) {
                articles = response.data;
            } else if (Array.isArray(response.data.results)) {
                articles = response.data.results;
            } else if (Array.isArray(response.data.news)) {
                articles = response.data.news;
            }

            setNewsList(articles);

        } catch (err) {
            console.error(
                "News fetch error:",
                err.response?.data || err.message
            );

            setNewsError(
                err.response?.data?.detail ||
                err.response?.data?.error ||
                "Unable to load news articles."
            );
        } finally {
            setLoadingNews(false);
        }
    };

    // =========================
    // SELECT ARTICLE
    // =========================

    const selectArticle = (article) => {
        setSelectedNews(article);

        // Clear previous AI results
        setSummary("");

        setExplanation("");
        setKeyPoints([]);

        setSentiment(null);
        setKeywords([]);
        setCategory("");

        // Clear previous errors
        setSummaryError("");
        setExplanationError("");
        setSentimentError("");
        setKeywordError("");
        setCategoryError("");
    };

    // =========================
    // ARTICLE CONTENT
    // =========================

    const getContent = () => {
        if (!selectedNews) {
            return "";
        }

        return `
Title:
${selectedNews.title || ""}

Description:
${selectedNews.description || ""}

Category:
${selectedNews.category || ""}
        `;
    };

    // =========================
    // AI SUMMARY
    // =========================

    const generateSummary = async () => {
        try {
            setSummaryLoading(true);
            setSummaryError("");
            setSummary("");

            const token = getToken();

            if (!token) {
                setSummaryError("Please login again.");
                return;
            }

            const response = await axios.post(
                `${API}/ai/summary/`,
                {
                    content: getContent(),
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                }
            );

            console.log(
                "Summary response:",
                response.data
            );

            setSummary(
                response.data.summary ||
                "No summary generated."
            );

        } catch (err) {
            console.error(
                "Summary error:",
                err.response?.data || err.message
            );

            setSummaryError(
                err.response?.data?.error ||
                err.response?.data?.detail ||
                "Unable to generate summary."
            );
        } finally {
            setSummaryLoading(false);
        }
    };

    // =========================
    // AI EXPLANATION
    // =========================

    const generateExplanation = async () => {
        try {
            setExplanationLoading(true);

            setExplanationError("");

            setExplanation("");
            setKeyPoints([]);

            const token = getToken();

            if (!token) {
                setExplanationError(
                    "Please login again."
                );
                return;
            }

            console.log(
                "Sending explanation request..."
            );

            const response = await axios.post(
                `${API}/ai/explanation/`,
                {
                    content: getContent(),
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                }
            );

            console.log(
                "Explanation response:",
                response.data
            );

            // Explanation
            setExplanation(
                response.data.explanation ||
                "No explanation generated."
            );

            // Key points
            if (
                Array.isArray(
                    response.data.key_points
                )
            ) {
                setKeyPoints(
                    response.data.key_points
                );
            } else {
                setKeyPoints([]);
            }

        } catch (err) {
            console.error(
                "Explanation error:",
                err.response?.data || err.message
            );

            setExplanationError(
                err.response?.data?.error ||
                err.response?.data?.detail ||
                "Unable to generate explanation."
            );
        } finally {
            setExplanationLoading(false);
        }
    };

    // =========================
    // SENTIMENT
    // =========================

    const analyzeSentiment = async () => {
        try {
            setSentimentLoading(true);
            setSentimentError("");
            setSentiment(null);

            const token = getToken();

            if (!token) {
                setSentimentError(
                    "Please login again."
                );
                return;
            }

            const response = await axios.post(
                `${API}/ai/sentiment/`,
                {
                    content: getContent(),
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                }
            );

            console.log(
                "Sentiment response:",
                response.data
            );

            setSentiment(response.data);

        } catch (err) {
            console.error(
                "Sentiment error:",
                err.response?.data || err.message
            );

            setSentimentError(
                err.response?.data?.error ||
                err.response?.data?.detail ||
                "Unable to analyze sentiment."
            );
        } finally {
            setSentimentLoading(false);
        }
    };

    // =========================
    // KEYWORDS
    // =========================

    const extractKeywords = async () => {
        try {
            setKeywordLoading(true);
            setKeywordError("");
            setKeywords([]);

            const token = getToken();

            if (!token) {
                setKeywordError(
                    "Please login again."
                );
                return;
            }

            const response = await axios.post(
                `${API}/ai/keywords/`,
                {
                    content: getContent(),
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                }
            );

            console.log(
                "Keywords response:",
                response.data
            );

            setKeywords(
                Array.isArray(response.data.keywords)
                    ? response.data.keywords
                    : []
            );

        } catch (err) {
            console.error(
                "Keywords error:",
                err.response?.data || err.message
            );

            setKeywordError(
                err.response?.data?.error ||
                err.response?.data?.detail ||
                "Unable to extract keywords."
            );
        } finally {
            setKeywordLoading(false);
        }
    };

    // =========================
    // CATEGORIZATION
    // =========================

    const categorizeNews = async () => {
        try {
            setCategoryLoading(true);
            setCategoryError("");
            setCategory("");

            const token = getToken();

            if (!token) {
                setCategoryError(
                    "Please login again."
                );
                return;
            }

            const response = await axios.post(
                `${API}/ai/categorize/`,
                {
                    content: getContent(),
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                }
            );

            console.log(
                "Categorization response:",
                response.data
            );

            setCategory(
                response.data.category ||
                "Uncategorized"
            );

        } catch (err) {
            console.error(
                "Categorization error:",
                err.response?.data || err.message
            );

            setCategoryError(
                err.response?.data?.error ||
                err.response?.data?.detail ||
                "Unable to categorize article."
            );
        } finally {
            setCategoryLoading(false);
        }
    };

    // =========================
    // LOADING
    // =========================

    if (loadingNews) {
        return (
            <div className="page-loading">

                <div className="spinner"></div>

                <h2>
                    Loading AI Features...
                </h2>

                <style>{`
                    .page-loading {
                        min-height: 100vh;
                        display: flex;
                        flex-direction: column;
                        justify-content: center;
                        align-items: center;
                        background: #f8fafc;
                        color: #0f172a;
                    }

                    .spinner {
                        width: 45px;
                        height: 45px;
                        border: 4px solid #e2e8f0;
                        border-top: 4px solid #7c3aed;
                        border-radius: 50%;
                        animation: spin 1s linear infinite;
                        margin-bottom: 15px;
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

    // =========================
    // MAIN UI
    // =========================

    return (
        <div className="ai-page">

            <div className="ai-container">

                {/* HEADER */}

                <div className="page-header">

                    <div>

                        <div className="page-label">
                            ARTIFICIAL INTELLIGENCE
                        </div>

                        <h1>
                            🤖 AI Features
                        </h1>

                        <p>
                            Select a news article and use AI
                            tools to understand it faster.
                        </p>

                    </div>

                    <button
                        className="back-button"
                        onClick={() => navigate("/")}
                    >
                        ← Back to Dashboard
                    </button>

                </div>

                {/* NEWS ERROR */}

                {newsError && (
                    <div className="global-error">

                        <span>
                            ⚠️ {newsError}
                        </span>

                        <button
                            onClick={fetchNews}
                        >
                            Try Again
                        </button>

                    </div>
                )}

                {/* MAIN GRID */}

                <div className="main-grid">

                    {/* =========================
                        ARTICLE LIST
                    ========================= */}

                    <section className="article-list-card">

                        <div className="section-header">

                            <h2>
                                📰 News Articles
                            </h2>

                            <span>
                                {newsList.length} articles
                            </span>

                        </div>

                        {newsList.length === 0 ? (

                            <div className="empty-state">

                                <div>
                                    📰
                                </div>

                                <h3>
                                    No Articles Found
                                </h3>

                                <p>
                                    No news articles are currently
                                    available.
                                </p>

                            </div>

                        ) : (

                            <div className="article-list">

                                {newsList.map((article) => (

                                    <button
                                        key={article.id}
                                        className={
                                            `article-item ${selectedNews?.id === article.id
                                                ? "selected"
                                                : ""
                                            }`
                                        }
                                        onClick={() =>
                                            selectArticle(article)
                                        }
                                    >

                                        <div className="article-number">
                                            #{article.id}
                                        </div>

                                        <div className="article-info">

                                            <h3>
                                                {article.title}
                                            </h3>

                                            <p>
                                                {article.description
                                                    ? article.description.substring(
                                                        0,
                                                        110
                                                    ) + "..."
                                                    : "No description available."
                                                }
                                            </p>

                                            <span className="article-category">
                                                {article.category ||
                                                    "Uncategorized"}
                                            </span>

                                        </div>

                                    </button>

                                ))}

                            </div>

                        )}

                    </section>

                    {/* =========================
                        AI WORKSPACE
                    ========================= */}

                    <section className="workspace">

                        {!selectedNews ? (

                            <div className="select-state">

                                <div className="select-icon">
                                    🤖
                                </div>

                                <h2>
                                    Select an Article
                                </h2>

                                <p>
                                    Choose a news article from
                                    the left side to use the
                                    AI tools.
                                </p>

                            </div>

                        ) : (

                            <>

                                {/* SELECTED ARTICLE */}

                                <div className="selected-card">

                                    <span>
                                        SELECTED ARTICLE
                                    </span>

                                    <h2>
                                        {selectedNews.title}
                                    </h2>

                                    <p>
                                        {selectedNews.description ||
                                            "No description available."}
                                    </p>

                                </div>

                                {/* AI TOOLS */}

                                <div className="tools-card">

                                    <h2>
                                        🤖 AI Tools
                                    </h2>

                                    <p className="tools-description">
                                        Choose an AI feature below.
                                    </p>

                                    <div className="tools-grid">

                                        {/* SUMMARY */}

                                        <button
                                            className="tool summary-tool"
                                            onClick={
                                                generateSummary
                                            }
                                            disabled={
                                                summaryLoading
                                            }
                                        >

                                            <span className="tool-icon">
                                                🤖
                                            </span>

                                            <span>
                                                {summaryLoading
                                                    ? "Generating..."
                                                    : "AI Summary"}
                                            </span>

                                        </button>

                                        {/* EXPLANATION */}

                                        <button
                                            className="tool explanation-tool"
                                            onClick={
                                                generateExplanation
                                            }
                                            disabled={
                                                explanationLoading
                                            }
                                        >

                                            <span className="tool-icon">
                                                💡
                                            </span>

                                            <span>
                                                {explanationLoading
                                                    ? "Generating..."
                                                    : "AI Explanation"}
                                            </span>

                                        </button>

                                        {/* SENTIMENT */}

                                        <button
                                            className="tool sentiment-tool"
                                            onClick={
                                                analyzeSentiment
                                            }
                                            disabled={
                                                sentimentLoading
                                            }
                                        >

                                            <span className="tool-icon">
                                                😊
                                            </span>

                                            <span>
                                                {sentimentLoading
                                                    ? "Analyzing..."
                                                    : "Sentiment Analysis"}
                                            </span>

                                        </button>

                                        {/* KEYWORDS */}

                                        <button
                                            className="tool keywords-tool"
                                            onClick={
                                                extractKeywords
                                            }
                                            disabled={
                                                keywordLoading
                                            }
                                        >

                                            <span className="tool-icon">
                                                🔑
                                            </span>

                                            <span>
                                                {keywordLoading
                                                    ? "Extracting..."
                                                    : "Keyword Extraction"}
                                            </span>

                                        </button>

                                        {/* CATEGORY */}

                                        <button
                                            className="tool category-tool"
                                            onClick={
                                                categorizeNews
                                            }
                                            disabled={
                                                categoryLoading
                                            }
                                        >

                                            <span className="tool-icon">
                                                🏷️
                                            </span>

                                            <span>
                                                {categoryLoading
                                                    ? "Categorizing..."
                                                    : "News Categorization"}
                                            </span>

                                        </button>

                                    </div>

                                </div>

                                {/* =========================
                                    SUMMARY RESULT
                                ========================= */}

                                {summaryError && (
                                    <div className="result-error">
                                        ⚠️ {summaryError}
                                    </div>
                                )}

                                {summary && (
                                    <div className="result-card summary-result">

                                        <h2>
                                            🤖 AI Summary
                                        </h2>

                                        <p>
                                            {summary}
                                        </p>

                                    </div>
                                )}

                                {/* =========================
                                    EXPLANATION RESULT
                                ========================= */}

                                {explanationError && (
                                    <div className="result-error">
                                        ⚠️ {explanationError}
                                    </div>
                                )}

                                {explanation && (
                                    <div className="result-card explanation-result">

                                        <h2>
                                            💡 AI Explanation
                                        </h2>

                                        <p>
                                            {explanation}
                                        </p>

                                        {/* KEY POINTS */}

                                        {keyPoints.length > 0 && (

                                            <div className="key-points">

                                                <h3>
                                                    📌 Key Points
                                                </h3>

                                                <ul>

                                                    {keyPoints.map(
                                                        (
                                                            point,
                                                            index
                                                        ) => (

                                                            <li
                                                                key={
                                                                    index
                                                                }
                                                            >
                                                                {point}
                                                            </li>

                                                        )
                                                    )}

                                                </ul>

                                            </div>

                                        )}

                                    </div>
                                )}

                                {/* =========================
                                    SENTIMENT RESULT
                                ========================= */}

                                {sentimentError && (
                                    <div className="result-error">
                                        ⚠️ {sentimentError}
                                    </div>
                                )}

                                {sentiment && (
                                    <div className="result-card sentiment-result">

                                        <h2>
                                            😊 Sentiment Analysis
                                        </h2>

                                        <div className="sentiment-value">
                                            {sentiment.sentiment ||
                                                "Unknown"}
                                        </div>

                                        {sentiment.confidence !==
                                            undefined && (

                                                <div className="confidence">

                                                    Confidence:{" "}

                                                    {Math.round(
                                                        Number(
                                                            sentiment.confidence
                                                        ) * 100
                                                    )}

                                                    %

                                                </div>

                                            )}

                                        {sentiment.reason && (
                                            <p>
                                                {sentiment.reason}
                                            </p>
                                        )}

                                    </div>
                                )}

                                {/* =========================
                                    KEYWORDS RESULT
                                ========================= */}

                                {keywordError && (
                                    <div className="result-error">
                                        ⚠️ {keywordError}
                                    </div>
                                )}

                                {keywords.length > 0 && (
                                    <div className="result-card keywords-result">

                                        <h2>
                                            🔑 Extracted Keywords
                                        </h2>

                                        <div className="keyword-list">

                                            {keywords.map(
                                                (keyword, index) => (

                                                    <span
                                                        key={
                                                            `${keyword}-${index}`
                                                        }
                                                    >
                                                        {keyword}
                                                    </span>

                                                )
                                            )}

                                        </div>

                                    </div>
                                )}

                                {/* =========================
                                    CATEGORY RESULT
                                ========================= */}

                                {categoryError && (
                                    <div className="result-error">
                                        ⚠️ {categoryError}
                                    </div>
                                )}

                                {category && (
                                    <div className="result-card category-result">

                                        <h2>
                                            🏷️ AI Category
                                        </h2>

                                        <div className="category-value">
                                            {category}
                                        </div>

                                    </div>
                                )}

                            </>

                        )}

                    </section>

                </div>

            </div>

            {/* =========================
                CSS
            ========================= */}

            <style>{`

                * {
                    box-sizing: border-box;
                }

                .ai-page {
                    min-height: 100vh;
                    background: #f8fafc;
                    padding: 40px 5%;
                    color: #0f172a;
                }

                .ai-container {
                    max-width: 1250px;
                    margin: auto;
                }

                /* HEADER */

                .page-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-start;
                    gap: 20px;
                    margin-bottom: 35px;
                }

                .page-label {
                    color: #7c3aed;
                    font-size: 12px;
                    font-weight: 800;
                    letter-spacing: 2px;
                    margin-bottom: 8px;
                }

                .page-header h1 {
                    margin: 0;
                    font-size: 38px;
                    font-weight: 800;
                }

                .page-header p {
                    margin-top: 10px;
                    color: #64748b;
                    font-size: 16px;
                }

                .back-button {
                    border: none;
                    background: white;
                    color: #475569;
                    padding: 12px 18px;
                    border-radius: 10px;
                    font-weight: 700;
                    cursor: pointer;
                    box-shadow:
                        0 4px 15px rgba(
                            15,
                            23,
                            42,
                            0.06
                        );
                }

                .back-button:hover {
                    color: #7c3aed;
                    transform: translateY(-2px);
                }

                /* ERROR */

                .global-error,
                .result-error {
                    background: #fef2f2;
                    border: 1px solid #fecaca;
                    color: #dc2626;
                    padding: 14px 18px;
                    border-radius: 10px;
                    margin-bottom: 20px;
                    font-weight: 600;
                }

                .global-error {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: 15px;
                }

                .global-error button {
                    border: none;
                    background: #dc2626;
                    color: white;
                    padding: 7px 14px;
                    border-radius: 7px;
                    cursor: pointer;
                    font-weight: 700;
                }

                /* MAIN GRID */

                .main-grid {
                    display: grid;
                    grid-template-columns: 380px 1fr;
                    gap: 25px;
                    align-items: start;
                }

                /* CARDS */

                .article-list-card,
                .tools-card,
                .selected-card,
                .result-card {
                    background: white;
                    border: 1px solid #e2e8f0;
                    border-radius: 18px;
                    box-shadow:
                        0 8px 25px rgba(
                            15,
                            23,
                            42,
                            0.05
                        );
                }

                /* ARTICLE LIST */

                .article-list-card {
                    overflow: hidden;
                }

                .section-header {
                    padding: 20px;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    border-bottom: 1px solid #e2e8f0;
                }

                .section-header h2 {
                    margin: 0;
                    font-size: 19px;
                }

                .section-header span {
                    color: #64748b;
                    font-size: 13px;
                }

                .article-list {
                    max-height: 650px;
                    overflow-y: auto;
                }

                .article-item {
                    width: 100%;
                    border: none;
                    border-bottom: 1px solid #e2e8f0;
                    background: white;
                    padding: 17px;
                    display: flex;
                    gap: 12px;
                    text-align: left;
                    cursor: pointer;
                    transition: 0.2s;
                }

                .article-item:hover {
                    background: #f8fafc;
                }

                .article-item.selected {
                    background: #f5f3ff;
                    border-left: 4px solid #7c3aed;
                }

                .article-number {
                    color: #94a3b8;
                    font-size: 12px;
                    font-weight: 800;
                    min-width: 35px;
                }

                .article-info {
                    min-width: 0;
                }

                .article-info h3 {
                    margin: 0 0 7px;
                    font-size: 14px;
                    line-height: 1.4;
                    color: #0f172a;
                }

                .article-info p {
                    margin: 0 0 9px;
                    color: #64748b;
                    font-size: 12px;
                    line-height: 1.5;
                }

                .article-category {
                    display: inline-block;
                    background: #eff6ff;
                    color: #2563eb;
                    padding: 4px 9px;
                    border-radius: 15px;
                    font-size: 11px;
                    font-weight: 700;
                }

                /* EMPTY */

                .empty-state {
                    text-align: center;
                    padding: 60px 20px;
                    color: #64748b;
                }

                .empty-state div {
                    font-size: 45px;
                }

                /* WORKSPACE */

                .workspace {
                    display: flex;
                    flex-direction: column;
                    gap: 20px;
                }

                .select-state {
                    background: white;
                    min-height: 350px;
                    border-radius: 18px;
                    border: 1px solid #e2e8f0;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    text-align: center;
                    padding: 40px;
                }

                .select-icon {
                    font-size: 60px;
                    margin-bottom: 15px;
                }

                .select-state h2 {
                    margin: 0 0 10px;
                }

                .select-state p {
                    color: #64748b;
                    max-width: 400px;
                    line-height: 1.6;
                }

                /* SELECTED */

                .selected-card {
                    padding: 25px;
                    border-left: 5px solid #7c3aed;
                }

                .selected-card > span {
                    color: #7c3aed;
                    font-size: 11px;
                    font-weight: 800;
                    letter-spacing: 1.5px;
                }

                .selected-card h2 {
                    margin: 10px 0;
                    font-size: 22px;
                    line-height: 1.4;
                }

                .selected-card p {
                    color: #64748b;
                    line-height: 1.6;
                    margin-bottom: 0;
                }

                /* TOOLS */

                .tools-card {
                    padding: 25px;
                }

                .tools-card h2 {
                    margin: 0;
                    font-size: 22px;
                }

                .tools-description {
                    color: #64748b;
                    margin: 7px 0 20px;
                }

                .tools-grid {
                    display: grid;
                    grid-template-columns: repeat(
                        2,
                        1fr
                    );
                    gap: 12px;
                }

                .tool {
                    border: 1px solid #e2e8f0;
                    border-radius: 12px;
                    padding: 17px;
                    background: #f8fafc;
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    cursor: pointer;
                    font-weight: 700;
                    color: #334155;
                    transition: 0.2s;
                }

                .tool:hover {
                    transform: translateY(-2px);
                    box-shadow:
                        0 7px 18px rgba(
                            15,
                            23,
                            42,
                            0.07
                        );
                }

                .tool:disabled {
                    opacity: 0.6;
                    cursor: not-allowed;
                    transform: none;
                }

                .tool-icon {
                    font-size: 23px;
                }

                .summary-tool:hover {
                    background: #eff6ff;
                    color: #2563eb;
                }

                .explanation-tool:hover {
                    background: #f5f3ff;
                    color: #7c3aed;
                }

                .sentiment-tool:hover {
                    background: #fdf2f8;
                    color: #db2777;
                }

                .keywords-tool:hover {
                    background: #ecfdf5;
                    color: #059669;
                }

                .category-tool:hover {
                    background: #fff7ed;
                    color: #ea580c;
                }

                /* RESULTS */

                .result-card {
                    padding: 25px;
                }

                .result-card h2 {
                    margin: 0 0 15px;
                    font-size: 20px;
                }

                .result-card p {
                    color: #475569;
                    line-height: 1.8;
                    margin: 0;
                    white-space: pre-line;
                }

                .summary-result {
                    border-left: 5px solid #2563eb;
                }

                .explanation-result {
                    border-left: 5px solid #7c3aed;
                }

                .sentiment-result {
                    border-left: 5px solid #db2777;
                }

                .keywords-result {
                    border-left: 5px solid #059669;
                }

                .category-result {
                    border-left: 5px solid #ea580c;
                }

                /* KEY POINTS */

                .key-points {
                    margin-top: 25px;
                    padding-top: 20px;
                    border-top: 1px solid #e2e8f0;
                }

                .key-points h3 {
                    margin: 0 0 15px;
                    color: #7c3aed;
                    font-size: 17px;
                }

                .key-points ul {
                    margin: 0;
                    padding-left: 22px;
                }

                .key-points li {
                    margin-bottom: 10px;
                    color: #475569;
                    line-height: 1.6;
                }

                /* SENTIMENT */

                .sentiment-value {
                    display: inline-block;
                    padding: 9px 18px;
                    border-radius: 20px;
                    background: #fdf2f8;
                    color: #db2777;
                    font-weight: 800;
                    margin-bottom: 10px;
                }

                .confidence {
                    color: #64748b;
                    font-size: 14px;
                    margin-bottom: 12px;
                }

                /* KEYWORDS */

                .keyword-list {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 10px;
                }

                .keyword-list span {
                    background: #ecfdf5;
                    color: #047857;
                    border: 1px solid #a7f3d0;
                    padding: 8px 14px;
                    border-radius: 20px;
                    font-size: 13px;
                    font-weight: 700;
                }

                /* CATEGORY */

                .category-value {
                    display: inline-block;
                    padding: 10px 18px;
                    background: #fff7ed;
                    color: #ea580c;
                    border-radius: 20px;
                    font-weight: 800;
                }

                /* RESPONSIVE */

                @media (max-width: 900px) {

                    .main-grid {
                        grid-template-columns: 1fr;
                    }

                    .article-list {
                        max-height: 400px;
                    }

                }

                @media (max-width: 600px) {

                    .ai-page {
                        padding: 25px 4%;
                    }

                    .page-header {
                        flex-direction: column;
                    }

                    .page-header h1 {
                        font-size: 30px;
                    }

                    .tools-grid {
                        grid-template-columns: 1fr;
                    }

                }

            `}</style>

        </div>
    );
}

export default AIFeatures;