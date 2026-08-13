import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function Home() {
    const navigate = useNavigate();

    const [news, setNews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        fetchRecentNews();
    }, []);

    const fetchRecentNews = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await axios.get(
                "http://127.0.0.1:8000/api/news/recent/"
            );

            console.log("Recent news:", response.data);

            setNews(response.data || []);
        } catch (err) {
            console.error(
                "Recent news error:",
                err.response?.data || err.message
            );

            setError("Unable to load recent news.");
        } finally {
            setLoading(false);
        }
    };

    const openArticle = (id) => {
        navigate(`/news/${id}`);
    };

    return (
        <div className="home-page">

            {/* HERO SECTION */}

            <section className="hero-section">

                <div className="hero-content">

                    <span className="hero-label">
                        ARTIFICIAL INTELLIGENCE
                    </span>

                    <h1>
                        Stay Updated With
                        <span> AI-Powered News</span>
                    </h1>

                    <p>
                        Discover the latest news and understand it better
                        with AI-powered summaries, explanations, sentiment
                        analysis and personalized recommendations.
                    </p>

                    <div className="hero-buttons">

                        <button
                            className="primary-button"
                            onClick={() => {
                                document
                                    .getElementById("latest-news")
                                    ?.scrollIntoView({
                                        behavior: "smooth"
                                    });
                            }}
                        >
                            📰 Explore Latest News
                        </button>

                        <button
                            className="secondary-button"
                            onClick={() =>
                                navigate("/recommendations")
                            }
                        >
                            💡 Recommendations
                        </button>

                    </div>

                </div>

                <div className="hero-card">

                    <div className="hero-icon">
                        🤖
                    </div>

                    <h3>
                        AI News Assistant
                    </h3>

                    <p>
                        Read smarter. Understand faster.
                    </p>

                    <div className="ai-features">

                        <span>🤖 AI Summary</span>

                        <span>💡 Explanation</span>

                        <span>😊 Sentiment</span>

                        <span>🔑 Keywords</span>

                    </div>

                </div>

            </section>


            {/* LATEST NEWS */}

            <section
                className="latest-news"
                id="latest-news"
            >

                <div className="section-header">

                    <div>

                        <span className="section-label">
                            NEWS
                        </span>

                        <h2>
                            Latest News
                        </h2>

                        <p>
                            Stay updated with the latest articles.
                        </p>

                    </div>

                    <button
                        className="view-all-button"
                        onClick={() => navigate("/recommendations")}
                    >
                        View All News →
                    </button>

                </div>


                {/* LOADING */}

                {loading && (

                    <div className="loading-box">

                        <div className="spinner"></div>

                        <h3>
                            Loading latest news...
                        </h3>

                    </div>

                )}


                {/* ERROR */}

                {!loading && error && (

                    <div className="error-box">

                        <div className="error-icon">
                            ⚠️
                        </div>

                        <h3>
                            Unable to load news
                        </h3>

                        <p>
                            {error}
                        </p>

                        <button
                            onClick={fetchRecentNews}
                        >
                            Try Again
                        </button>

                    </div>

                )}


                {/* EMPTY */}

                {!loading &&
                    !error &&
                    news.length === 0 && (

                        <div className="empty-box">

                            <div>
                                📰
                            </div>

                            <h3>
                                No News Available
                            </h3>

                            <p>
                                Your latest news articles will appear here.
                            </p>

                        </div>

                    )}


                {/* NEWS GRID */}

                {!loading &&
                    !error &&
                    news.length > 0 && (

                        <div className="news-grid">

                            {news.map((article) => (

                                <article
                                    className="news-card"
                                    key={article.id}
                                >

                                    <div className="news-card-top">

                                        <span className="news-icon">
                                            📰
                                        </span>

                                        <span className="category">
                                            {article.category ||
                                                "Uncategorized"}
                                        </span>

                                    </div>


                                    <h3>
                                        {article.title}
                                    </h3>


                                    <p>

                                        {article.description ||
                                            "No description available for this article."}

                                    </p>


                                    <div className="news-card-bottom">

                                        <span>
                                            Article #{article.id}
                                        </span>

                                        <button
                                            onClick={() =>
                                                openArticle(article.id)
                                            }
                                        >
                                            Read Article →
                                        </button>

                                    </div>

                                </article>

                            ))}

                        </div>

                    )}

            </section>


            {/* AI FEATURES */}

            <section className="features-section">

                <div className="features-header">

                    <span className="section-label">
                        ARTIFICIAL INTELLIGENCE
                    </span>

                    <h2>
                        Understand News With AI
                    </h2>

                    <p>
                        Powerful AI tools to help you understand every article.
                    </p>

                </div>


                <div className="features-grid">

                    <div
                        className="feature-card"
                        onClick={() => navigate("/dashboard")}
                    >

                        <div className="feature-icon">
                            🤖
                        </div>

                        <h3>
                            AI Summarization
                        </h3>

                        <p>
                            Generate simple summaries from long news articles.
                        </p>

                    </div>


                    <div
                        className="feature-card"
                        onClick={() => navigate("/dashboard")}
                    >

                        <div className="feature-icon">
                            😊
                        </div>

                        <h3>
                            Sentiment Analysis
                        </h3>

                        <p>
                            Understand whether news is positive, negative or neutral.
                        </p>

                    </div>


                    <div
                        className="feature-card"
                        onClick={() => navigate("/dashboard")}
                    >

                        <div className="feature-icon">
                            🔑
                        </div>

                        <h3>
                            Keyword Extraction
                        </h3>

                        <p>
                            Automatically identify important keywords.
                        </p>

                    </div>


                    <div
                        className="feature-card"
                        onClick={() => navigate("/dashboard")}
                    >

                        <div className="feature-icon">
                            🏷️
                        </div>

                        <h3>
                            News Categorization
                        </h3>

                        <p>
                            Automatically classify articles into categories.
                        </p>

                    </div>


                    <div
                        className="feature-card"
                        onClick={() => navigate("/dashboard")}
                    >

                        <div className="feature-icon">
                            💡
                        </div>

                        <h3>
                            AI Explanation
                        </h3>

                        <p>
                            Get easy-to-understand explanations of complex news.
                        </p>

                    </div>


                    <div
                        className="feature-card"
                        onClick={() => navigate("/dashboard")}
                    >

                        <div className="feature-icon">
                            🔖
                        </div>

                        <h3>
                            Save Articles
                        </h3>

                        <p>
                            Bookmark important news and access it from your dashboard.
                        </p>

                    </div>

                </div>

            </section>


            {/* FOOTER */}

            <footer className="home-footer">

                <h3>
                    📰 AI News
                </h3>

                <p>
                    Your intelligent platform for discovering and understanding news.
                </p>

                <span>
                    © 2026 AI News Aggregator
                </span>

            </footer>


            {/* CSS */}

            <style>{`

                * {
                    box-sizing: border-box;
                }

                .home-page {
                    min-height: 100vh;
                    background: #f8fafc;
                    color: #0f172a;
                }


                /* HERO */

                .hero-section {
                    min-height: 570px;
                    padding: 80px 7%;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 60px;

                    background:
                        linear-gradient(
                            135deg,
                            #eff6ff 0%,
                            #f8fafc 55%,
                            #eef2ff 100%
                        );
                }


                .hero-content {
                    max-width: 680px;
                }


                .hero-label {
                    display: inline-block;
                    color: #2563eb;
                    font-size: 12px;
                    font-weight: 800;
                    letter-spacing: 3px;
                    margin-bottom: 18px;
                }


                .hero-content h1 {
                    font-size: 54px;
                    line-height: 1.1;
                    margin: 0;
                    font-weight: 850;
                    letter-spacing: -2px;
                }


                .hero-content h1 span {
                    color: #2563eb;
                }


                .hero-content p {
                    margin-top: 25px;
                    font-size: 18px;
                    line-height: 1.8;
                    color: #64748b;
                    max-width: 620px;
                }


                .hero-buttons {
                    display: flex;
                    gap: 15px;
                    margin-top: 30px;
                    flex-wrap: wrap;
                }


                .primary-button,
                .secondary-button {
                    border: none;
                    padding: 14px 22px;
                    border-radius: 10px;
                    font-size: 14px;
                    font-weight: 700;
                    cursor: pointer;
                    transition: 0.2s;
                }


                .primary-button {
                    background: #2563eb;
                    color: white;
                }


                .primary-button:hover {
                    background: #1d4ed8;
                    transform: translateY(-2px);
                }


                .secondary-button {
                    background: white;
                    color: #2563eb;
                    border: 1px solid #dbeafe;
                }


                .secondary-button:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 8px 20px rgba(15,23,42,0.08);
                }


                /* HERO CARD */

                .hero-card {
                    width: 350px;
                    min-width: 300px;
                    padding: 38px;
                    background: white;
                    border: 1px solid #e2e8f0;
                    border-radius: 25px;
                    text-align: center;
                    box-shadow: 0 20px 50px rgba(15,23,42,0.08);
                }


                .hero-icon {
                    width: 80px;
                    height: 80px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin: auto;
                    border-radius: 22px;
                    background: #eff6ff;
                    font-size: 42px;
                }


                .hero-card h3 {
                    margin: 20px 0 8px;
                    font-size: 23px;
                }


                .hero-card p {
                    color: #64748b;
                }


                .ai-features {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 10px;
                    margin-top: 25px;
                }


                .ai-features span {
                    padding: 10px;
                    background: #f8fafc;
                    border-radius: 8px;
                    font-size: 12px;
                    font-weight: 700;
                    color: #475569;
                }


                /* LATEST NEWS */

                .latest-news {
                    padding: 80px 7%;
                    max-width: 1400px;
                    margin: auto;
                }


                .section-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-end;
                    gap: 30px;
                    margin-bottom: 35px;
                }


                .section-label {
                    color: #2563eb;
                    font-size: 11px;
                    font-weight: 800;
                    letter-spacing: 2px;
                }


                .section-header h2 {
                    font-size: 34px;
                    margin: 8px 0;
                }


                .section-header p {
                    margin: 0;
                    color: #64748b;
                }


                .view-all-button {
                    border: none;
                    background: transparent;
                    color: #2563eb;
                    font-weight: 700;
                    cursor: pointer;
                    font-size: 14px;
                }


                .news-grid {
                    display: grid;
                    grid-template-columns:
                        repeat(3, minmax(0, 1fr));
                    gap: 22px;
                }


                .news-card {
                    background: white;
                    border: 1px solid #e2e8f0;
                    border-radius: 18px;
                    padding: 25px;
                    display: flex;
                    flex-direction: column;
                    min-height: 320px;
                    transition: 0.2s;
                }


                .news-card:hover {
                    transform: translateY(-4px);
                    box-shadow: 0 15px 35px rgba(15,23,42,0.08);
                }


                .news-card-top {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 20px;
                }


                .news-icon {
                    font-size: 24px;
                }


                .category {
                    background: #eff6ff;
                    color: #2563eb;
                    padding: 6px 10px;
                    border-radius: 20px;
                    font-size: 11px;
                    font-weight: 700;
                }


                .news-card h3 {
                    font-size: 19px;
                    line-height: 1.45;
                    margin: 0;
                    color: #0f172a;
                }


                .news-card p {
                    color: #64748b;
                    line-height: 1.65;
                    margin-top: 15px;
                    flex: 1;
                }


                .news-card-bottom {
                    border-top: 1px solid #e2e8f0;
                    padding-top: 18px;
                    margin-top: 20px;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 10px;
                }


                .news-card-bottom span {
                    color: #94a3b8;
                    font-size: 12px;
                }


                .news-card-bottom button {
                    border: none;
                    background: #2563eb;
                    color: white;
                    padding: 9px 13px;
                    border-radius: 8px;
                    cursor: pointer;
                    font-size: 12px;
                    font-weight: 700;
                }


                .news-card-bottom button:hover {
                    background: #1d4ed8;
                }


                /* LOADING */

                .loading-box {
                    background: white;
                    border: 1px solid #e2e8f0;
                    border-radius: 18px;
                    padding: 60px;
                    text-align: center;
                }


                .spinner {
                    width: 42px;
                    height: 42px;
                    border: 4px solid #e2e8f0;
                    border-top: 4px solid #2563eb;
                    border-radius: 50%;
                    animation: spin 1s linear infinite;
                    margin: auto auto 15px;
                }


                @keyframes spin {
                    to {
                        transform: rotate(360deg);
                    }
                }


                /* ERROR */

                .error-box {
                    background: white;
                    border: 1px solid #fecaca;
                    border-radius: 18px;
                    padding: 50px;
                    text-align: center;
                }


                .error-icon {
                    font-size: 40px;
                }


                .error-box p {
                    color: #64748b;
                }


                .error-box button {
                    border: none;
                    background: #2563eb;
                    color: white;
                    padding: 11px 20px;
                    border-radius: 8px;
                    cursor: pointer;
                    font-weight: 700;
                }


                /* EMPTY */

                .empty-box {
                    background: white;
                    border: 1px solid #e2e8f0;
                    border-radius: 18px;
                    padding: 60px;
                    text-align: center;
                }


                .empty-box div {
                    font-size: 45px;
                }


                .empty-box p {
                    color: #64748b;
                }


                /* FEATURES */

                .features-section {
                    padding: 80px 7%;
                    background: white;
                }


                .features-header {
                    text-align: center;
                    max-width: 650px;
                    margin: auto auto 45px;
                }


                .features-header h2 {
                    font-size: 34px;
                    margin: 10px 0;
                }


                .features-header p {
                    color: #64748b;
                }


                .features-grid {
                    max-width: 1200px;
                    margin: auto;
                    display: grid;
                    grid-template-columns:
                        repeat(3, minmax(0, 1fr));
                    gap: 20px;
                }


                .feature-card {
                    border: 1px solid #e2e8f0;
                    border-radius: 17px;
                    padding: 27px;
                    cursor: pointer;
                    transition: 0.2s;
                    background: #ffffff;
                }


                .feature-card:hover {
                    transform: translateY(-4px);
                    border-color: #bfdbfe;
                    box-shadow: 0 12px 30px rgba(15,23,42,0.07);
                }


                .feature-icon {
                    font-size: 30px;
                    margin-bottom: 15px;
                }


                .feature-card h3 {
                    margin: 0 0 10px;
                    font-size: 18px;
                }


                .feature-card p {
                    margin: 0;
                    color: #64748b;
                    line-height: 1.6;
                    font-size: 14px;
                }


                /* FOOTER */

                .home-footer {
                    background: #0f172a;
                    color: white;
                    text-align: center;
                    padding: 45px 20px;
                }


                .home-footer h3 {
                    margin: 0 0 10px;
                }


                .home-footer p {
                    color: #94a3b8;
                    margin-bottom: 20px;
                }


                .home-footer span {
                    color: #64748b;
                    font-size: 12px;
                }


                /* RESPONSIVE */

                @media (max-width: 1000px) {

                    .hero-section {
                        flex-direction: column;
                        align-items: flex-start;
                    }

                    .hero-card {
                        width: 100%;
                    }

                    .news-grid {
                        grid-template-columns: repeat(2, 1fr);
                    }

                    .features-grid {
                        grid-template-columns: repeat(2, 1fr);
                    }

                }


                @media (max-width: 650px) {

                    .hero-section {
                        padding: 55px 5%;
                    }

                    .hero-content h1 {
                        font-size: 38px;
                    }

                    .latest-news {
                        padding: 55px 5%;
                    }

                    .section-header {
                        flex-direction: column;
                        align-items: flex-start;
                    }

                    .news-grid {
                        grid-template-columns: 1fr;
                    }

                    .features-grid {
                        grid-template-columns: 1fr;
                    }

                }

            `}</style>

        </div>
    );
}

export default Home;