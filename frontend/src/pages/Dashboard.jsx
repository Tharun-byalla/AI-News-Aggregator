import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import Sidebar from "../components/Sidebar";

function Dashboard() {

    const navigate = useNavigate();

    // ============================================================
    // STATE
    // ============================================================

    const [stats, setStats] = useState({
        users: 0,
        news: 0,
        bookmarks: 0,
        history: 0,
        recommendations: 0,
        top_category: "N/A",
    });

    const [analytics, setAnalytics] = useState([]);

    const [news, setNews] = useState([]);

    const [loading, setLoading] = useState(true);

    const [refreshing, setRefreshing] = useState(false);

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
    // LOAD DASHBOARD
    // ============================================================

    useEffect(() => {
        loadDashboard();
    }, []);

    const loadDashboard = async () => {

        const token = getToken();

        if (!token) {
            navigate("/login");
            return;
        }

        try {

            if (loading) {
                setLoading(true);
            } else {
                setRefreshing(true);
            }

            setError("");

            // ====================================================
            // DASHBOARD API
            // ====================================================

            const dashboardResponse = await api.get(
                "/api/dashboard/"
            );

            console.log(
                "Dashboard API:",
                dashboardResponse.data
            );

            const data =
                dashboardResponse.data || {};

            // ====================================================
            // CATEGORY ANALYTICS
            // ====================================================

            const categoryAnalytics =
                Array.isArray(data.analytics)
                    ? data.analytics
                    : [];

            // ====================================================
            // FIND TOP CATEGORY
            // ====================================================

            let topCategory = "N/A";

            if (
                categoryAnalytics.length > 0
            ) {

                const sortedCategories = [
                    ...categoryAnalytics,
                ].sort(
                    (a, b) =>
                        Number(b.count || 0) -
                        Number(a.count || 0)
                );

                topCategory =
                    sortedCategories[0]
                        ?.category ||
                    "N/A";
            }

            // ====================================================
            // SET STATS
            // ====================================================

            setStats({
                users:
                    data.total_users ??
                    data.users ??
                    0,

                news:
                    data.total_news ??
                    data.news ??
                    0,

                bookmarks:
                    data.total_bookmarks ??
                    data.bookmarks ??
                    0,

                history:
                    data.total_reading_history ??
                    data.history ??
                    0,

                recommendations:
                    data.recommendations ??
                    0,

                top_category:
                    topCategory,
            });

            // ====================================================
            // SET ANALYTICS
            // ====================================================

            setAnalytics(
                categoryAnalytics
            );

            // ====================================================
            // LOAD NEWS
            // ====================================================

            try {

                const newsResponse =
                    await api.get(
                        "/api/news/"
                    );

                const newsData =
                    Array.isArray(
                        newsResponse.data
                    )
                        ? newsResponse.data
                        : newsResponse.data
                            ?.results || [];

                setNews(
                    newsData.slice(0, 6)
                );

            } catch (newsError) {

                console.error(
                    "News loading error:",
                    newsError.response
                        ?.data ||
                    newsError.message
                );

                // Dashboard can still work
                // even if news API fails.

                setNews([]);

                if (
                    newsError.response?.status !==
                    401
                ) {
                    setError(
                        newsError.customMessage ||
                        "Dashboard loaded, but latest news could not be loaded."
                    );
                }
            }

        } catch (err) {

            console.error(
                "Dashboard error:",
                err.response?.data ||
                err.message
            );

            // ====================================================
            // ERROR MESSAGE
            // ====================================================

            setError(
                err.customMessage ||
                err.response?.data?.detail ||
                err.response?.data?.error ||
                "Unable to load dashboard data. Please try again."
            );

        } finally {

            setLoading(false);

            setRefreshing(false);
        }
    };

    // ============================================================
    // LOADING SCREEN
    // ============================================================

    if (loading) {

        return (
            <div className="dashboard-layout">

                <Sidebar />

                <main className="dashboard-main">

                    <div className="dashboard-loading">

                        <div className="spinner"></div>

                        <h2>
                            Loading Dashboard...
                        </h2>

                        <p>
                            Preparing your personalized
                            news dashboard.
                        </p>

                    </div>

                </main>

                <style>{styles}</style>

            </div>
        );
    }

    // ============================================================
    // DASHBOARD
    // ============================================================

    return (
        <div className="dashboard-layout">

            <Sidebar />

            <main className="dashboard-main">

                {/* ==================================================
                    HEADER
                ================================================== */}

                <div className="dashboard-header">

                    <div>

                        <span className="dashboard-label">
                            AI NEWS AGGREGATOR
                        </span>

                        <h1>
                            Welcome Back 👋
                        </h1>

                        <p>
                            Discover personalized news
                            and stay informed.
                        </p>

                    </div>

                    <button
                        className="refresh-button"
                        onClick={loadDashboard}
                        disabled={refreshing}
                    >

                        {refreshing
                            ? "⏳ Refreshing..."
                            : "🔄 Refresh"}

                    </button>

                </div>

                {/* ==================================================
                    ERROR
                ================================================== */}

                {error && (

                    <div className="error-card">

                        <div className="error-icon">
                            ⚠️
                        </div>

                        <div className="error-content">

                            <strong>
                                Something went wrong
                            </strong>

                            <p>
                                {error}
                            </p>

                        </div>

                        <button
                            onClick={loadDashboard}
                            disabled={refreshing}
                        >
                            Try Again
                        </button>

                    </div>
                )}

                {/* ==================================================
                    STAT CARDS
                ================================================== */}

                <div className="stats-grid">

                    <div
                        className="stat-card"
                        onClick={() =>
                            navigate("/news")
                        }
                    >

                        <div className="stat-icon blue">
                            📰
                        </div>

                        <div>

                            <span>
                                Total News
                            </span>

                            <strong>
                                {stats.news}
                            </strong>

                        </div>

                    </div>

                    <div
                        className="stat-card"
                        onClick={() =>
                            navigate("/bookmarks")
                        }
                    >

                        <div className="stat-icon purple">
                            🔖
                        </div>

                        <div>

                            <span>
                                Bookmarks
                            </span>

                            <strong>
                                {stats.bookmarks}
                            </strong>

                        </div>

                    </div>

                    <div
                        className="stat-card"
                        onClick={() =>
                            navigate("/history")
                        }
                    >

                        <div className="stat-icon green">
                            📖
                        </div>

                        <div>

                            <span>
                                Reading History
                            </span>

                            <strong>
                                {stats.history}
                            </strong>

                        </div>

                    </div>

                    <div
                        className="stat-card"
                        onClick={() =>
                            navigate(
                                "/recommendations"
                            )
                        }
                    >

                        <div className="stat-icon orange">
                            🤖
                        </div>

                        <div>

                            <span>
                                Recommendations
                            </span>

                            <strong>
                                {stats.recommendations}
                            </strong>

                        </div>

                    </div>

                </div>

                {/* ==================================================
                    TOP CATEGORY
                ================================================== */}

                <div className="category-card">

                    <div className="category-icon">
                        📊
                    </div>

                    <div>

                        <span>
                            Your Top Category
                        </span>

                        <h2>
                            {stats.top_category}
                        </h2>

                    </div>

                </div>

                {/* ==================================================
                    ANALYTICS
                ================================================== */}

                <section className="analytics-section">

                    <div className="analytics-header">

                        <div>

                            <span>
                                NEWS ANALYTICS
                            </span>

                            <h2>
                                Category Analytics
                            </h2>

                            <p>
                                Distribution of news
                                articles by category.
                            </p>

                        </div>

                        <div className="analytics-total">

                            <span>
                                Total Articles
                            </span>

                            <strong>

                                {analytics.reduce(
                                    (total, item) =>
                                        total +
                                        Number(
                                            item.count ||
                                            0
                                        ),
                                    0
                                )}

                            </strong>

                        </div>

                    </div>

                    {analytics.length === 0 ? (

                        <div className="analytics-empty">

                            <div className="analytics-empty-icon">
                                📊
                            </div>

                            <h3>
                                No category data
                            </h3>

                            <p>
                                Category analytics will
                                appear when news articles
                                are available.
                            </p>

                        </div>

                    ) : (

                        <div className="analytics-grid">

                            {analytics.map(
                                (item, index) => {

                                    const count =
                                        Number(
                                            item.count ||
                                            0
                                        );

                                    const total =
                                        analytics.reduce(
                                            (
                                                sum,
                                                category
                                            ) =>
                                                sum +
                                                Number(
                                                    category.count ||
                                                    0
                                                ),
                                            0
                                        );

                                    const percentage =
                                        total > 0
                                            ? (
                                                (count /
                                                    total) *
                                                100
                                            ).toFixed(1)
                                            : 0;

                                    return (

                                        <div
                                            className="analytics-card"
                                            key={
                                                item.category ||
                                                index
                                            }
                                        >

                                            <div className="analytics-card-top">

                                                <div className="analytics-category-icon">
                                                    📰
                                                </div>

                                                <div className="analytics-category-info">

                                                    <h3>
                                                        {item.category ||
                                                            "Uncategorized"}
                                                    </h3>

                                                    <span>
                                                        {count}{" "}
                                                        article
                                                        {count !== 1
                                                            ? "s"
                                                            : ""}
                                                    </span>

                                                </div>

                                                <strong className="analytics-percentage">
                                                    {percentage}%
                                                </strong>

                                            </div>

                                            <div className="progress-background">

                                                <div
                                                    className="progress-bar"
                                                    style={{
                                                        width:
                                                            `${percentage}%`,
                                                    }}
                                                ></div>

                                            </div>

                                        </div>
                                    );
                                }
                            )}

                        </div>
                    )}

                </section>

                {/* ==================================================
                    LATEST NEWS
                ================================================== */}

                <section className="dashboard-section">

                    <div className="section-header">

                        <div>

                            <span>
                                LATEST
                            </span>

                            <h2>
                                Latest News
                            </h2>

                        </div>

                        <button
                            onClick={() =>
                                navigate("/news")
                            }
                        >
                            View All →
                        </button>

                    </div>

                    {news.length === 0 ? (

                        <div className="empty-card">

                            <div>
                                📰
                            </div>

                            <h3>
                                No news available
                            </h3>

                            <p>
                                News articles could not
                                be loaded at this time.
                            </p>

                            <button
                                className="empty-action"
                                onClick={loadDashboard}
                            >
                                🔄 Try Again
                            </button>

                        </div>

                    ) : (

                        <div className="news-grid">

                            {news.map((article) => (

                                <article
                                    key={article.id}
                                    className="news-card"
                                    onClick={() =>
                                        navigate(
                                            `/news/${article.id}`
                                        )
                                    }
                                >

                                    <div className="news-image">

                                        {article.image_url ||
                                            article.image ? (

                                            <img
                                                src={
                                                    article.image_url ||
                                                    article.image
                                                }
                                                alt={
                                                    article.title ||
                                                    "News"
                                                }
                                                onError={(
                                                    event
                                                ) => {

                                                    event
                                                        .currentTarget
                                                        .style
                                                        .display =
                                                        "none";

                                                    event
                                                        .currentTarget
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

                                    </div>

                                    <div className="news-content">

                                        {article.category && (

                                            <span className="category-tag">
                                                {
                                                    article.category
                                                }
                                            </span>
                                        )}

                                        <h3>
                                            {article.title ||
                                                "Untitled Article"}
                                        </h3>

                                        {article.description && (

                                            <p>
                                                {
                                                    article.description
                                                }
                                            </p>
                                        )}

                                        <button
                                            onClick={(event) => {

                                                event.stopPropagation();

                                                navigate(
                                                    `/news/${article.id}`
                                                );
                                            }}
                                        >
                                            Read Article →
                                        </button>

                                    </div>

                                </article>
                            ))}

                        </div>
                    )}

                </section>

                {/* ==================================================
                    RECOMMENDATIONS
                ================================================== */}

                <section className="recommendation-banner">

                    <div>

                        <span>
                            🤖 AI POWERED
                        </span>

                        <h2>
                            Get Personalized
                            Recommendations
                        </h2>

                        <p>
                            Discover articles based
                            on your reading and
                            bookmark activity.
                        </p>

                    </div>

                    <button
                        onClick={() =>
                            navigate(
                                "/recommendations"
                            )
                        }
                    >
                        Explore Recommendations →
                    </button>

                </section>

            </main>

            <style>{styles}</style>

        </div>
    );
}

// ============================================================
// CSS
// ============================================================

const styles = `

* {
    box-sizing: border-box;
}

.dashboard-layout {
    min-height: 100vh;
    background: #f8fafc;
}

.dashboard-main {
    margin-left: 250px;
    min-height: 100vh;
    padding: 40px;
}

/* ============================================================
   HEADER
============================================================ */

.dashboard-header {
    max-width: 1250px;
    margin: 0 auto 30px;

    display: flex;
    justify-content: space-between;
    align-items: center;

    gap: 20px;
}

.dashboard-label {
    color: #2563eb;
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 2px;
}

.dashboard-header h1 {
    margin: 8px 0;
    font-size: 34px;
    color: #0f172a;
}

.dashboard-header p {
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

.refresh-button:disabled {
    opacity: 0.6;
    cursor: not-allowed;
}

/* ============================================================
   ERROR
============================================================ */

.error-card {
    max-width: 1250px;
    margin: 0 auto 20px;

    padding: 15px;

    display: flex;
    align-items: center;

    gap: 14px;

    background: #fef2f2;

    border: 1px solid #fecaca;

    color: #991b1b;

    border-radius: 10px;
}

.error-icon {
    font-size: 22px;
}

.error-content {
    flex: 1;
}

.error-content strong {
    display: block;
    color: #991b1b;
}

.error-content p {
    margin: 4px 0 0;
    color: #b91c1c;
    font-size: 13px;
}

.error-card button {
    border: none;
    background: #dc2626;
    color: white;

    padding: 9px 14px;

    border-radius: 7px;

    font-size: 12px;

    font-weight: 700;

    cursor: pointer;
}

.error-card button:hover {
    background: #b91c1c;
}

.error-card button:disabled {
    opacity: 0.6;
}

/* ============================================================
   STATS
============================================================ */

.stats-grid {
    max-width: 1250px;
    margin: auto;

    display: grid;

    grid-template-columns:
        repeat(4, 1fr);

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

    cursor: pointer;

    transition: 0.2s;
}

.stat-card:hover {
    transform:
        translateY(-3px);

    box-shadow:
        0 10px 25px
        rgba(
            15,
            23,
            42,
            0.08
        );
}

.stat-icon {
    width: 50px;
    height: 50px;

    display: flex;

    align-items: center;
    justify-content: center;

    border-radius: 13px;

    font-size: 23px;
}

.stat-icon.blue {
    background: #dbeafe;
}

.stat-icon.purple {
    background: #ede9fe;
}

.stat-icon.green {
    background: #dcfce7;
}

.stat-icon.orange {
    background: #ffedd5;
}

.stat-card span {
    display: block;

    color: #64748b;

    font-size: 12px;

    margin-bottom: 5px;
}

.stat-card strong {
    display: block;

    color: #0f172a;

    font-size: 25px;
}

/* ============================================================
   TOP CATEGORY
============================================================ */

.category-card {
    max-width: 1250px;

    margin: 20px auto 30px;

    padding: 22px;

    background:
        linear-gradient(
            135deg,
            #172554,
            #1e3a8a
        );

    color: white;

    border-radius: 16px;

    display: flex;

    align-items: center;

    gap: 15px;
}

.category-icon {
    width: 50px;
    height: 50px;

    display: flex;

    align-items: center;
    justify-content: center;

    background:
        rgba(
            255,
            255,
            255,
            0.12
        );

    border-radius: 12px;

    font-size: 23px;
}

.category-card span {
    color: #bfdbfe;
    font-size: 12px;
}

.category-card h2 {
    margin: 5px 0 0;
    font-size: 23px;
}

/* ============================================================
   ANALYTICS
============================================================ */

.analytics-section {
    max-width: 1250px;

    margin: 0 auto 35px;

    background: white;

    border:
        1px solid
        #e2e8f0;

    border-radius: 18px;

    padding: 25px;
}

.analytics-header {
    display: flex;

    align-items: center;

    justify-content: space-between;

    gap: 20px;

    margin-bottom: 25px;
}

.analytics-header span {
    color: #2563eb;

    font-size: 10px;

    font-weight: 800;

    letter-spacing: 1.5px;
}

.analytics-header h2 {
    margin: 5px 0;

    color: #0f172a;

    font-size: 25px;
}

.analytics-header p {
    margin: 0;

    color: #64748b;

    font-size: 13px;
}

.analytics-total {
    min-width: 130px;

    padding: 15px;

    text-align: center;

    background: #eff6ff;

    border-radius: 12px;
}

.analytics-total span {
    display: block;

    color: #64748b;

    font-size: 10px;

    letter-spacing: 0;
}

.analytics-total strong {
    display: block;

    color: #2563eb;

    font-size: 25px;

    margin-top: 3px;
}

.analytics-grid {
    display: grid;

    grid-template-columns:
        repeat(2, 1fr);

    gap: 15px;
}

.analytics-card {
    padding: 18px;

    border:
        1px solid
        #e2e8f0;

    border-radius: 13px;

    transition: 0.2s;
}

.analytics-card:hover {
    border-color: #bfdbfe;

    box-shadow:
        0 5px 15px
        rgba(
            37,
            99,
            235,
            0.08
        );
}

.analytics-card-top {
    display: flex;

    align-items: center;

    gap: 12px;

    margin-bottom: 13px;
}

.analytics-category-icon {
    width: 42px;
    height: 42px;

    flex-shrink: 0;

    display: flex;

    align-items: center;
    justify-content: center;

    background: #eff6ff;

    border-radius: 10px;

    font-size: 18px;
}

.analytics-category-info {
    flex: 1;
}

.analytics-category-info h3 {
    margin: 0 0 3px;

    color: #0f172a;

    font-size: 15px;
}

.analytics-category-info span {
    color: #64748b;

    font-size: 11px;
}

.analytics-percentage {
    color: #2563eb;

    font-size: 15px;
}

.progress-background {
    width: 100%;

    height: 8px;

    background: #e2e8f0;

    border-radius: 20px;

    overflow: hidden;
}

.progress-bar {
    height: 100%;

    background:
        linear-gradient(
            90deg,
            #2563eb,
            #60a5fa
        );

    border-radius: 20px;

    transition:
        width 0.5s ease;
}

.analytics-empty {
    padding: 45px 20px;

    text-align: center;

    border:
        1px dashed
        #cbd5e1;

    border-radius: 12px;
}

.analytics-empty-icon {
    font-size: 40px;

    margin-bottom: 10px;
}

.analytics-empty h3 {
    color: #334155;

    margin: 5px 0;
}

.analytics-empty p {
    color: #64748b;

    margin: 0;

    font-size: 13px;
}

/* ============================================================
   LATEST NEWS
============================================================ */

.dashboard-section {
    max-width: 1250px;

    margin: auto;
}

.section-header {
    display: flex;

    align-items: center;

    justify-content: space-between;

    margin-bottom: 18px;
}

.section-header span {
    color: #2563eb;

    font-size: 10px;

    font-weight: 800;

    letter-spacing: 1.5px;
}

.section-header h2 {
    margin: 5px 0 0;

    color: #0f172a;

    font-size: 25px;
}

.section-header button {
    border: none;

    background: transparent;

    color: #2563eb;

    font-weight: 700;

    cursor: pointer;
}

/* ============================================================
   NEWS
============================================================ */

.news-grid {
    display: grid;

    grid-template-columns:
        repeat(3, 1fr);

    gap: 20px;
}

.news-card {
    overflow: hidden;

    background: white;

    border:
        1px solid
        #e2e8f0;

    border-radius: 16px;

    cursor: pointer;

    transition: 0.2s;
}

.news-card:hover {
    transform:
        translateY(-4px);

    box-shadow:
        0 12px 30px
        rgba(
            15,
            23,
            42,
            0.1
        );
}

.news-image {
    height: 180px;

    background: #e2e8f0;

    overflow: hidden;
}

.news-image img {
    width: 100%;
    height: 100%;

    object-fit: cover;
}

.image-fallback {
    height: 100%;

    display: flex;

    align-items: center;
    justify-content: center;

    font-size: 50px;

    color: #94a3b8;
}

.news-content {
    padding: 18px;
}

.category-tag {
    display: inline-block;

    padding: 5px 9px;

    background: #eff6ff;

    color: #2563eb;

    border-radius: 20px;

    font-size: 10px;

    font-weight: 800;
}

.news-content h3 {
    margin: 10px 0;

    color: #0f172a;

    font-size: 17px;

    line-height: 1.4;

    display: -webkit-box;

    -webkit-line-clamp: 2;

    -webkit-box-orient: vertical;

    overflow: hidden;
}

.news-content p {
    color: #64748b;

    font-size: 12px;

    line-height: 1.5;

    display: -webkit-box;

    -webkit-line-clamp: 3;

    -webkit-box-orient: vertical;

    overflow: hidden;
}

.news-content button {
    border: none;

    background: #2563eb;

    color: white;

    padding: 9px 13px;

    border-radius: 8px;

    font-size: 12px;

    font-weight: 700;

    cursor: pointer;
}

/* ============================================================
   EMPTY
============================================================ */

.empty-card {
    background: white;

    border:
        1px dashed
        #cbd5e1;

    border-radius: 16px;

    padding: 50px;

    text-align: center;
}

.empty-card div {
    font-size: 45px;
}

.empty-card h3 {
    color: #334155;
}

.empty-card p {
    color: #64748b;
}

.empty-action {
    border: none;

    background: #2563eb;

    color: white;

    padding: 10px 16px;

    border-radius: 8px;

    font-weight: 700;

    cursor: pointer;
}

.empty-action:hover {
    background: #1d4ed8;
}

/* ============================================================
   RECOMMENDATION
============================================================ */

.recommendation-banner {
    max-width: 1250px;

    margin: 30px auto 0;

    padding: 28px;

    background:
        linear-gradient(
            135deg,
            #111827,
            #1e1b4b
        );

    color: white;

    border-radius: 18px;

    display: flex;

    align-items: center;

    justify-content: space-between;

    gap: 20px;
}

.recommendation-banner span {
    color: #a78bfa;

    font-size: 10px;

    font-weight: 800;

    letter-spacing: 1.5px;
}

.recommendation-banner h2 {
    margin: 8px 0;

    font-size: 23px;
}

.recommendation-banner p {
    margin: 0;

    color: #94a3b8;

    font-size: 13px;
}

.recommendation-banner button {
    border: none;

    background: #7c3aed;

    color: white;

    padding: 12px 18px;

    border-radius: 9px;

    font-weight: 700;

    cursor: pointer;

    white-space: nowrap;
}

.recommendation-banner button:hover {
    background: #6d28d9;
}

/* ============================================================
   LOADING
============================================================ */

.dashboard-loading {
    min-height: 70vh;

    display: flex;
    flex-direction: column;

    justify-content: center;
    align-items: center;

    text-align: center;
}

.dashboard-loading h2 {
    color: #0f172a;

    margin: 20px 0 8px;
}

.dashboard-loading p {
    color: #64748b;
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

@keyframes spin {

    to {
        transform: rotate(360deg);
    }

}

/* ============================================================
   RESPONSIVE
============================================================ */

@media (max-width: 1100px) {

    .stats-grid {
        grid-template-columns:
            repeat(2, 1fr);
    }

    .news-grid {
        grid-template-columns:
            repeat(2, 1fr);
    }

    .analytics-grid {
        grid-template-columns: 1fr;
    }
}

@media (max-width: 800px) {

    .dashboard-main {
        margin-left: 70px;

        padding:
            25px 18px;
    }

    .dashboard-header {
        align-items:
            flex-start;

        flex-direction:
            column;
    }

    .refresh-button {
        width: 100%;
    }

    .error-card {
        align-items: flex-start;
        flex-wrap: wrap;
    }

    .error-card button {
        width: 100%;
        margin-left: 0;
    }

    .analytics-header {
        align-items:
            flex-start;

        flex-direction:
            column;
    }

    .analytics-total {
        width: 100%;
    }

    .recommendation-banner {
        flex-direction:
            column;

        align-items:
            flex-start;
    }

    .recommendation-banner button {
        width: 100%;
    }
}

@media (max-width: 550px) {

    .stats-grid {
        grid-template-columns: 1fr;
    }

    .news-grid {
        grid-template-columns: 1fr;
    }

    .dashboard-header h1 {
        font-size: 27px;
    }

    .analytics-section {
        padding: 18px;
    }

}

`;

export default Dashboard;

