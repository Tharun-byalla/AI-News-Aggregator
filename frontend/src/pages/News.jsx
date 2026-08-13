import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

function News() {
    const navigate = useNavigate();

    // =====================================================
    // STATE
    // =====================================================

    const [news, setNews] = useState([]);
    const [bookmarks, setBookmarks] = useState([]);

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const [bookmarkLoading, setBookmarkLoading] = useState({});

    const [error, setError] = useState("");
    const [errorDetails, setErrorDetails] = useState("");

    // =====================================================
    // SEARCH / FILTER / SORT
    // =====================================================

    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("All");
    const [sortBy, setSortBy] = useState("latest");

    // =====================================================
    // GET TOKEN
    // =====================================================

    const getToken = () => {
        return (
            localStorage.getItem("access_token") ||
            localStorage.getItem("access")
        );
    };

    // =====================================================
    // CLEAR AUTH DATA
    // =====================================================

    const clearAuth = () => {
        localStorage.removeItem("access_token");
        localStorage.removeItem("access");
        localStorage.removeItem("refresh_token");
        localStorage.removeItem("refresh");
    };

    // =====================================================
    // HANDLE AUTH ERROR
    // =====================================================

    const handleUnauthorized = () => {
        clearAuth();

        setError("Your login session has expired.");
        setErrorDetails(
            "Please login again to continue using the news section."
        );

        setTimeout(() => {
            navigate("/login");
        }, 1200);
    };

    // =====================================================
    // GET BACKEND ERROR MESSAGE
    // =====================================================

    const getErrorMessage = (err) => {
        const status = err?.response?.status;
        const data = err?.response?.data;

        if (status === 400) {
            return (
                data?.detail ||
                data?.error ||
                "The request sent to the server was invalid."
            );
        }

        if (status === 401) {
            return "Your login session has expired.";
        }

        if (status === 403) {
            return "You are not allowed to access this resource.";
        }

        if (status === 404) {
            return "The requested API endpoint was not found.";
        }

        if (status === 429) {
            return "Too many requests. Please wait a moment and try again.";
        }

        if (status >= 500) {
            return "The server encountered an error. Please try again later.";
        }

        if (err?.request && !err?.response) {
            return "Unable to connect to the Django server.";
        }

        return (
            data?.detail ||
            data?.error ||
            err?.message ||
            "Something went wrong. Please try again."
        );
    };

    // =====================================================
    // GET ERROR DETAILS
    // =====================================================

    const getErrorDetails = (err) => {
        const status = err?.response?.status;
        const data = err?.response?.data;

        if (status === 401) {
            return "Your authentication token is missing, invalid, or expired.";
        }

        if (status === 403) {
            return "The server rejected this request because you do not have permission.";
        }

        if (status === 404) {
            return "Please verify that the Django API endpoint exists.";
        }

        if (status === 429) {
            return "The API rate limit was reached.";
        }

        if (status >= 500) {
            return "The Django backend returned a server-side error.";
        }

        if (err?.request && !err?.response) {
            return "Make sure Django is running and the API server is reachable.";
        }

        if (data && typeof data === "object") {
            try {
                return JSON.stringify(data, null, 2);
            } catch {
                return "The server returned an invalid error response.";
            }
        }

        return "";
    };

    // =====================================================
    // FETCH NEWS
    // =====================================================

    const fetchNews = async (isRefresh = false) => {
        try {
            if (isRefresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            setError("");
            setErrorDetails("");

            const token = getToken();

            if (!token) {
                setError("Please login to view news articles.");
                setErrorDetails(
                    "No access token was found. Please login again."
                );

                setNews([]);

                return;
            }

            const response = await api.get("/api/news/");

            const data = response?.data;

            let articles = [];

            if (Array.isArray(data)) {
                articles = data;
            } else if (Array.isArray(data?.results)) {
                articles = data.results;
            } else if (Array.isArray(data?.news)) {
                articles = data.news;
            } else if (Array.isArray(data?.articles)) {
                articles = data.articles;
            } else {
                articles = [];
            }

            setNews(articles);

        } catch (err) {
            console.error(
                "NEWS API ERROR:",
                err?.response?.data || err?.message
            );

            const status = err?.response?.status;

            if (status === 401) {
                handleUnauthorized();
                return;
            }

            setError(getErrorMessage(err));
            setErrorDetails(getErrorDetails(err));

            setNews([]);

        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    // =====================================================
    // FETCH BOOKMARKS
    // =====================================================

    const fetchBookmarks = async () => {
        try {
            const token = getToken();

            if (!token) {
                return;
            }

            const response = await api.get("/api/bookmarks/");

            const data = response?.data;

            if (Array.isArray(data)) {
                setBookmarks(data);
            } else if (Array.isArray(data?.results)) {
                setBookmarks(data.results);
            } else if (Array.isArray(data?.bookmarks)) {
                setBookmarks(data.bookmarks);
            } else {
                setBookmarks([]);
            }

        } catch (err) {
            console.error(
                "BOOKMARK FETCH ERROR:",
                err?.response?.data || err?.message
            );

            if (err?.response?.status === 401) {
                handleUnauthorized();
                return;
            }

            // Bookmark loading should not
            // stop the complete news page.
            setBookmarks([]);
        }
    };

    // =====================================================
    // INITIAL LOAD
    // =====================================================

    useEffect(() => {
        fetchNews();
        fetchBookmarks();
    }, []);

    // =====================================================
    // GET ARTICLE URL
    // =====================================================

    const getArticleUrl = (article) => {
        return (
            article?.url ||
            article?.link ||
            ""
        );
    };

    // =====================================================
    // CHECK BOOKMARK
    // =====================================================

    const getBookmarkForArticle = (article) => {
        const articleUrl = getArticleUrl(article);

        if (!articleUrl) {
            return null;
        }

        return bookmarks.find(
            (bookmark) =>
                bookmark?.url === articleUrl
        );
    };

    // =====================================================
    // IS BOOKMARKED
    // =====================================================

    const isBookmarked = (article) => {
        return Boolean(
            getBookmarkForArticle(article)
        );
    };

    // =====================================================
    // ADD BOOKMARK
    // =====================================================

    const addBookmark = async (article) => {
        const articleUrl = getArticleUrl(article);

        if (!articleUrl) {
            alert(
                "This article does not have a valid URL."
            );

            return;
        }

        const token = getToken();

        if (!token) {
            navigate("/login");
            return;
        }

        try {
            setBookmarkLoading((previous) => ({
                ...previous,
                [article.id]: true,
            }));

            const payload = {
                title:
                    article?.title ||
                    "Untitled Article",

                description:
                    article?.description ||
                    article?.summary ||
                    "",

                url: articleUrl,

                image:
                    article?.image ||
                    article?.image_url ||
                    "",

                published_at:
                    article?.published_at ||
                    null,

                source:
                    article?.source ||
                    article?.source_name ||
                    article?.author ||
                    "",
            };

            const response = await api.post(
                "/api/bookmarks/",
                payload
            );

            if (response?.data) {
                setBookmarks((previous) => [
                    response.data,
                    ...previous,
                ]);
            }

        } catch (err) {
            console.error(
                "ADD BOOKMARK ERROR:",
                err?.response?.data || err?.message
            );

            if (err?.response?.status === 401) {
                handleUnauthorized();
                return;
            }

            if (err?.response?.status === 400) {
                alert(
                    "This article could not be bookmarked. Please check the article information."
                );
                return;
            }

            if (err?.response?.status === 409) {
                alert(
                    "This article is already bookmarked."
                );

                await fetchBookmarks();
                return;
            }

            if (err?.request && !err?.response) {
                alert(
                    "Unable to connect to the server. Please make sure Django is running."
                );
                return;
            }

            alert(
                "Unable to bookmark this article. Please try again."
            );

        } finally {
            setBookmarkLoading((previous) => ({
                ...previous,
                [article.id]: false,
            }));
        }
    };

    // =====================================================
    // DELETE BOOKMARK
    // =====================================================

    const removeBookmark = async (article) => {
        const bookmark =
            getBookmarkForArticle(article);

        if (!bookmark) {
            return;
        }

        const token = getToken();

        if (!token) {
            navigate("/login");
            return;
        }

        try {
            setBookmarkLoading((previous) => ({
                ...previous,
                [article.id]: true,
            }));

            await api.delete(
                `/api/bookmarks/${bookmark.id}/`
            );

            setBookmarks((previous) =>
                previous.filter(
                    (item) =>
                        item?.id !== bookmark.id
                )
            );

        } catch (err) {
            console.error(
                "DELETE BOOKMARK ERROR:",
                err?.response?.data || err?.message
            );

            if (err?.response?.status === 401) {
                handleUnauthorized();
                return;
            }

            if (err?.response?.status === 404) {
                // Bookmark may already have been deleted.
                setBookmarks((previous) =>
                    previous.filter(
                        (item) =>
                            item?.id !== bookmark.id
                    )
                );

                return;
            }

            if (err?.request && !err?.response) {
                alert(
                    "Unable to connect to the server. Please try again."
                );
                return;
            }

            alert(
                "Unable to remove bookmark. Please try again."
            );

        } finally {
            setBookmarkLoading((previous) => ({
                ...previous,
                [article.id]: false,
            }));
        }
    };

    // =====================================================
    // TOGGLE BOOKMARK
    // =====================================================

    const toggleBookmark = async (
        event,
        article
    ) => {
        event.stopPropagation();

        if (bookmarkLoading[article.id]) {
            return;
        }

        if (isBookmarked(article)) {
            await removeBookmark(article);
        } else {
            await addBookmark(article);
        }
    };

    // =====================================================
    // CATEGORIES
    // =====================================================

    const categories = useMemo(() => {
        const categoryList = news
            .map((article) => {
                if (
                    typeof article?.category ===
                    "string"
                ) {
                    return article.category;
                }

                if (
                    article?.category &&
                    typeof article.category ===
                    "object"
                ) {
                    return (
                        article.category.name ||
                        article.category.title ||
                        null
                    );
                }

                return null;
            })
            .filter(Boolean);

        return [
            "All",
            ...new Set(categoryList),
        ];
    }, [news]);

    // =====================================================
    // FILTER + SORT
    // =====================================================

    const filteredNews = useMemo(() => {
        const searchText =
            search.toLowerCase().trim();

        let result = news.filter((article) => {
            const title = String(
                article?.title || ""
            ).toLowerCase();

            const description = String(
                article?.description ||
                article?.summary ||
                ""
            ).toLowerCase();

            let articleCategory =
                "Uncategorized";

            if (
                typeof article?.category ===
                "string"
            ) {
                articleCategory =
                    article.category;
            }

            if (
                article?.category &&
                typeof article.category ===
                "object"
            ) {
                articleCategory =
                    article.category.name ||
                    article.category.title ||
                    "Uncategorized";
            }

            const matchesSearch =
                title.includes(searchText) ||
                description.includes(searchText);

            const matchesCategory =
                category === "All" ||
                articleCategory === category;

            return (
                matchesSearch &&
                matchesCategory
            );
        });

        result.sort((a, b) => {
            if (sortBy === "latest") {
                return (
                    new Date(
                        b?.published_at || 0
                    ) -
                    new Date(
                        a?.published_at || 0
                    )
                );
            }

            if (sortBy === "oldest") {
                return (
                    new Date(
                        a?.published_at || 0
                    ) -
                    new Date(
                        b?.published_at || 0
                    )
                );
            }

            if (sortBy === "az") {
                return String(
                    a?.title || ""
                ).localeCompare(
                    String(b?.title || "")
                );
            }

            if (sortBy === "za") {
                return String(
                    b?.title || ""
                ).localeCompare(
                    String(a?.title || "")
                );
            }

            return 0;
        });

        return result;
    }, [
        news,
        search,
        category,
        sortBy,
    ]);

    // =====================================================
    // OPEN NEWS
    // =====================================================

    const openNews = (article) => {
        const id =
            article?.id ||
            article?.news_id ||
            article?.article_id;

        if (!id) {
            alert(
                "Article ID not found."
            );

            return;
        }

        navigate(`/news/${id}`);
    };

    // =====================================================
    // CLEAR FILTERS
    // =====================================================

    const clearFilters = () => {
        setSearch("");
        setCategory("All");
        setSortBy("latest");
    };

    // =====================================================
    // FORMAT DATE
    // =====================================================

    const formatDate = (date) => {
        if (!date) {
            return "Date unavailable";
        }

        const parsedDate =
            new Date(date);

        if (
            Number.isNaN(
                parsedDate.getTime()
            )
        ) {
            return "Date unavailable";
        }

        return parsedDate.toLocaleDateString(
            "en-IN",
            {
                day: "2-digit",
                month: "short",
                year: "numeric",
            }
        );
    };

    // =====================================================
    // GET SOURCE
    // =====================================================

    const getSource = (article) => {
        return (
            article?.source ||
            article?.source_name ||
            article?.publisher ||
            "AI News"
        );
    };

    // =====================================================
    // GET IMAGE
    // =====================================================

    const getImage = (article) => {
        return (
            article?.image ||
            article?.image_url ||
            article?.thumbnail ||
            ""
        );
    };

    // =====================================================
    // LOADING
    // =====================================================

    if (loading) {
        return (
            <div className="news-loading">

                <div className="loading-spinner"></div>

                <h2>
                    Loading AI News...
                </h2>

                <p>
                    Fetching the latest articles.
                </p>

                <style>{`
                    .news-loading {
                        min-height: 100vh;
                        display: flex;
                        flex-direction: column;
                        justify-content: center;
                        align-items: center;
                        background: #f8fafc;
                        color: #0f172a;
                    }

                    .loading-spinner {
                        width: 48px;
                        height: 48px;
                        border: 5px solid #e2e8f0;
                        border-top-color: #2563eb;
                        border-radius: 50%;
                        animation: newsSpin 0.9s linear infinite;
                        margin-bottom: 20px;
                    }

                    .news-loading h2 {
                        margin: 0 0 7px;
                    }

                    .news-loading p {
                        color: #64748b;
                    }

                    @keyframes newsSpin {
                        to {
                            transform: rotate(360deg);
                        }
                    }
                `}</style>

            </div>
        );
    }

    // =====================================================
    // ERROR PAGE
    // =====================================================

    if (error) {
        return (
            <div className="news-error-page">

                <div className="news-error-card">

                    <div className="error-icon">
                        ⚠️
                    </div>

                    <h1>
                        Unable to Load News
                    </h1>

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
                                fetchNews(false)
                            }
                            disabled={loading}
                        >
                            {loading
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
                    .news-error-page {
                        min-height: 100vh;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        background: #f8fafc;
                        padding: 30px;
                    }

                    .news-error-card {
                        width: 100%;
                        max-width: 600px;
                        background: white;
                        border: 1px solid #e2e8f0;
                        border-radius: 18px;
                        padding: 40px;
                        text-align: center;
                        box-shadow:
                            0 10px 35px
                            rgba(15,23,42,0.08);
                    }

                    .error-icon {
                        font-size: 52px;
                        margin-bottom: 12px;
                    }

                    .news-error-card h1 {
                        margin: 0 0 10px;
                        color: #0f172a;
                        font-size: 28px;
                    }

                    .error-message {
                        color: #475569;
                        font-size: 16px;
                        margin-bottom: 15px;
                    }

                    .error-details {
                        background: #fef2f2;
                        border: 1px solid #fecaca;
                        color: #991b1b;
                        border-radius: 10px;
                        padding: 12px;
                        margin: 15px 0 22px;
                        font-size: 12px;
                        text-align: left;
                        white-space: pre-wrap;
                        word-break: break-word;
                        max-height: 180px;
                        overflow: auto;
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

                    .login-button {
                        background: #e2e8f0;
                        color: #0f172a;
                    }

                    .try-button:hover {
                        background: #1d4ed8;
                    }

                    .try-button:disabled {
                        opacity: 0.6;
                        cursor: not-allowed;
                    }
                `}</style>

            </div>
        );
    }

    // =====================================================
    // MAIN
    // =====================================================

    return (
        <div className="news-page">

            <div className="news-container">

                {/* HEADER */}

                <div className="news-header">

                    <div>

                        <div className="page-label">
                            📰 AI NEWS
                        </div>

                        <h1>
                            Latest News
                        </h1>

                        <p>
                            Discover the latest articles
                            powered by your AI News Aggregator.
                        </p>

                    </div>

                    <button
                        className="refresh-button"
                        onClick={() => {
                            fetchNews(true);
                            fetchBookmarks();
                        }}
                        disabled={refreshing}
                    >
                        {refreshing
                            ? "⏳ Refreshing..."
                            : "↻ Refresh"}
                    </button>

                </div>

                {/* SEARCH */}

                <div className="search-box">

                    <span>
                        🔎
                    </span>

                    <input
                        type="text"
                        placeholder="Search AI news..."
                        value={search}
                        onChange={(e) =>
                            setSearch(
                                e.target.value
                            )
                        }
                    />

                    {search && (
                        <button
                            onClick={() =>
                                setSearch("")
                            }
                            aria-label="Clear search"
                        >
                            ×
                        </button>
                    )}

                </div>

                {/* FILTERS */}

                <div className="filter-row">

                    <div className="filter-group">

                        <label>
                            Category
                        </label>

                        <div className="category-filter">

                            {categories.map(
                                (itemCategory) => (
                                    <button
                                        key={
                                            itemCategory
                                        }
                                        className={
                                            category ===
                                                itemCategory
                                                ? "active"
                                                : ""
                                        }
                                        onClick={() =>
                                            setCategory(
                                                itemCategory
                                            )
                                        }
                                    >
                                        {itemCategory}
                                    </button>
                                )
                            )}

                        </div>

                    </div>

                    <div className="sort-group">

                        <label>
                            Sort By
                        </label>

                        <select
                            value={sortBy}
                            onChange={(e) =>
                                setSortBy(
                                    e.target.value
                                )
                            }
                        >
                            <option value="latest">
                                Latest
                            </option>

                            <option value="oldest">
                                Oldest
                            </option>

                            <option value="az">
                                A - Z
                            </option>

                            <option value="za">
                                Z - A
                            </option>
                        </select>

                    </div>

                </div>

                {/* RESULT BAR */}

                <div className="result-bar">

                    <span>
                        Showing{" "}
                        <strong>
                            {filteredNews.length}
                        </strong>{" "}
                        articles
                    </span>

                    {(search ||
                        category !== "All" ||
                        sortBy !== "latest") && (
                            <button
                                className="clear-button"
                                onClick={
                                    clearFilters
                                }
                            >
                                Clear Filters
                            </button>
                        )}

                </div>

                {/* EMPTY */}

                {filteredNews.length === 0 ? (

                    <div className="empty-news">

                        <div className="empty-icon">
                            📰
                        </div>

                        <h2>
                            No Articles Found
                        </h2>

                        <p>
                            There are currently no
                            articles matching your filters.
                        </p>

                        <button
                            onClick={
                                clearFilters
                            }
                        >
                            Clear Filters
                        </button>

                    </div>

                ) : (

                    <div className="news-grid">

                        {filteredNews.map(
                            (article, index) => {

                                const articleId =
                                    article?.id ||
                                    article?.news_id ||
                                    article?.article_id ||
                                    index;

                                const image =
                                    getImage(article);

                                const source =
                                    getSource(article);

                                const bookmarked =
                                    isBookmarked(
                                        article
                                    );

                                const bookmarkBusy =
                                    bookmarkLoading[
                                    article?.id
                                    ];

                                let articleCategory =
                                    "Uncategorized";

                                if (
                                    typeof article?.category ===
                                    "string"
                                ) {
                                    articleCategory =
                                        article.category;
                                }

                                if (
                                    article?.category &&
                                    typeof article.category ===
                                    "object"
                                ) {
                                    articleCategory =
                                        article.category.name ||
                                        article.category.title ||
                                        "Uncategorized";
                                }

                                return (
                                    <article
                                        className="news-card"
                                        key={articleId}
                                        onClick={() =>
                                            openNews(
                                                article
                                            )
                                        }
                                    >

                                        {/* IMAGE */}

                                        <div className="news-image-container">

                                            {image ? (
                                                <img
                                                    src={image}
                                                    alt={
                                                        article?.title ||
                                                        "News article"
                                                    }
                                                    className="news-image"
                                                    onError={(
                                                        e
                                                    ) => {
                                                        e.currentTarget.style.display =
                                                            "none";

                                                        if (
                                                            e.currentTarget
                                                                .nextSibling
                                                        ) {
                                                            e.currentTarget
                                                                .nextSibling
                                                                .style
                                                                .display =
                                                                "flex";
                                                        }
                                                    }}
                                                />
                                            ) : null}

                                            <div
                                                className="news-image-placeholder"
                                                style={{
                                                    display:
                                                        image
                                                            ? "none"
                                                            : "flex",
                                                }}
                                            >
                                                📰
                                            </div>

                                            {/* BOOKMARK */}

                                            <button
                                                className={
                                                    bookmarked
                                                        ? "bookmark-button bookmarked"
                                                        : "bookmark-button"
                                                }
                                                onClick={(
                                                    event
                                                ) =>
                                                    toggleBookmark(
                                                        event,
                                                        article
                                                    )
                                                }
                                                disabled={
                                                    bookmarkBusy
                                                }
                                                title={
                                                    bookmarked
                                                        ? "Remove bookmark"
                                                        : "Save bookmark"
                                                }
                                            >
                                                {bookmarkBusy
                                                    ? "⏳"
                                                    : bookmarked
                                                        ? "🔖"
                                                        : "♡"}
                                            </button>

                                        </div>

                                        {/* CARD BODY */}

                                        <div className="news-card-body">

                                            {/* TOP META */}

                                            <div className="news-card-meta">

                                                <span className="news-category">
                                                    {
                                                        articleCategory
                                                    }
                                                </span>

                                                <span className="article-number">
                                                    #
                                                    {
                                                        articleId
                                                    }
                                                </span>

                                            </div>

                                            {/* TITLE */}

                                            <h2>
                                                {article?.title ||
                                                    "Untitled Article"}
                                            </h2>

                                            {/* DESCRIPTION */}

                                            <p className="news-description">
                                                {article?.description ||
                                                    article?.summary ||
                                                    "No description available."}
                                            </p>

                                            {/* SOURCE + DATE */}

                                            <div className="news-meta">

                                                <span>
                                                    📰{" "}
                                                    {source}
                                                </span>

                                                <span>
                                                    📅{" "}
                                                    {formatDate(
                                                        article?.published_at
                                                    )}
                                                </span>

                                            </div>

                                            {/* FOOTER */}

                                            <div className="news-card-footer">

                                                <span>
                                                    Read article
                                                </span>

                                                <span>
                                                    →
                                                </span>

                                            </div>

                                        </div>

                                    </article>
                                );
                            }
                        )}

                    </div>
                )}

            </div>

            <style>{`

                * {
                    box-sizing: border-box;
                }

                .news-page {
                    min-height: 100vh;
                    background: #f8fafc;
                    color: #0f172a;
                    padding: 45px 6%;
                }

                .news-container {
                    max-width: 1250px;
                    margin: auto;
                }

                /* HEADER */

                .news-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-end;
                    gap: 25px;
                    margin-bottom: 30px;
                }

                .page-label {
                    color: #2563eb;
                    font-size: 12px;
                    font-weight: 900;
                    letter-spacing: 2px;
                }

                .news-header h1 {
                    margin: 8px 0;
                    font-size: 38px;
                    color: #0f172a;
                }

                .news-header p {
                    margin: 0;
                    color: #64748b;
                }

                /* REFRESH */

                .refresh-button {
                    padding: 11px 17px;
                    border: none;
                    border-radius: 9px;
                    background: #2563eb;
                    color: white;
                    cursor: pointer;
                    font-weight: 700;
                }

                .refresh-button:hover {
                    background: #1d4ed8;
                }

                .refresh-button:disabled {
                    opacity: 0.6;
                    cursor: not-allowed;
                }

                /* SEARCH */

                .search-box {
                    max-width: 700px;
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    padding: 0 14px;
                    background: white;
                    border: 1px solid #e2e8f0;
                    border-radius: 10px;
                    margin-bottom: 25px;
                    box-shadow:
                        0 3px 10px
                        rgba(15,23,42,0.03);
                }

                .search-box:focus-within {
                    border-color: #2563eb;
                    box-shadow:
                        0 0 0 3px
                        rgba(37,99,235,0.1);
                }

                .search-box input {
                    width: 100%;
                    height: 48px;
                    border: none;
                    outline: none;
                    background: transparent;
                    color: #0f172a;
                    font-size: 14px;
                }

                .search-box button {
                    border: none;
                    background: transparent;
                    color: #64748b;
                    font-size: 20px;
                    cursor: pointer;
                }

                /* FILTERS */

                .filter-row {
                    display: flex;
                    align-items: flex-end;
                    justify-content: space-between;
                    gap: 25px;
                    margin-bottom: 20px;
                }

                .filter-group {
                    flex: 1;
                }

                .filter-group label,
                .sort-group label {
                    display: block;
                    margin-bottom: 8px;
                    color: #475569;
                    font-size: 12px;
                    font-weight: 800;
                }

                .category-filter {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 8px;
                }

                .category-filter button {
                    padding: 8px 14px;
                    border: 1px solid #e2e8f0;
                    border-radius: 20px;
                    background: white;
                    color: #64748b;
                    cursor: pointer;
                    transition: 0.2s;
                }

                .category-filter button:hover {
                    border-color: #93c5fd;
                    color: #2563eb;
                }

                .category-filter button.active {
                    color: white;
                    border-color: #2563eb;
                    background: #2563eb;
                }

                .sort-group {
                    min-width: 180px;
                }

                .sort-group select {
                    width: 100%;
                    height: 40px;
                    padding: 0 12px;
                    border: 1px solid #e2e8f0;
                    border-radius: 8px;
                    background: white;
                    color: #0f172a;
                    outline: none;
                    cursor: pointer;
                }

                /* RESULT */

                .result-bar {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    margin-bottom: 20px;
                    color: #64748b;
                    font-size: 13px;
                }

                .result-bar strong {
                    color: #0f172a;
                }

                .clear-button {
                    border: none;
                    background: transparent;
                    color: #2563eb;
                    cursor: pointer;
                    font-weight: 700;
                }

                /* GRID */

                .news-grid {
                    display: grid;
                    grid-template-columns:
                        repeat(3, minmax(0, 1fr));
                    gap: 22px;
                }

                /* CARD */

                .news-card {
                    overflow: hidden;
                    display: flex;
                    flex-direction: column;
                    background: white;
                    border: 1px solid #e2e8f0;
                    border-radius: 16px;
                    cursor: pointer;
                    transition:
                        transform 0.2s,
                        box-shadow 0.2s,
                        border-color 0.2s;
                    box-shadow:
                        0 5px 20px
                        rgba(15,23,42,0.04);
                }

                .news-card:hover {
                    transform: translateY(-5px);
                    border-color: #93c5fd;
                    box-shadow:
                        0 15px 35px
                        rgba(15,23,42,0.10);
                }

                /* IMAGE */

                .news-image-container {
                    position: relative;
                    width: 100%;
                    height: 190px;
                    background: #e2e8f0;
                    overflow: hidden;
                }

                .news-image {
                    width: 100%;
                    height: 100%;
                    display: block;
                    object-fit: cover;
                    transition: transform 0.3s ease;
                }

                .news-card:hover .news-image {
                    transform: scale(1.04);
                }

                .news-image-placeholder {
                    width: 100%;
                    height: 100%;
                    align-items: center;
                    justify-content: center;
                    background:
                        linear-gradient(
                            135deg,
                            #dbeafe,
                            #eff6ff
                        );
                    color: #2563eb;
                    font-size: 50px;
                }

                /* BOOKMARK */

                .bookmark-button {
                    position: absolute;
                    top: 12px;
                    right: 12px;
                    width: 42px;
                    height: 42px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border: none;
                    border-radius: 50%;
                    background: rgba(
                        255,
                        255,
                        255,
                        0.94
                    );
                    color: #334155;
                    font-size: 21px;
                    cursor: pointer;
                    box-shadow:
                        0 4px 12px
                        rgba(15,23,42,0.15);
                    transition:
                        transform 0.2s,
                        background 0.2s;
                }

                .bookmark-button:hover {
                    transform: scale(1.08);
                    background: white;
                }

                .bookmark-button.bookmarked {
                    background: #2563eb;
                    color: white;
                }

                .bookmark-button:disabled {
                    opacity: 0.7;
                    cursor: wait;
                }

                /* BODY */

                .news-card-body {
                    display: flex;
                    flex-direction: column;
                    flex: 1;
                    padding: 20px;
                }

                /* META */

                .news-card-meta {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 10px;
                    margin-bottom: 13px;
                }

                .news-category {
                    display: inline-block;
                    padding: 5px 9px;
                    background: #eff6ff;
                    border: 1px solid #dbeafe;
                    border-radius: 5px;
                    color: #2563eb;
                    font-size: 10px;
                    font-weight: 800;
                }

                .article-number {
                    color: #94a3b8;
                    font-size: 11px;
                }

                /* TITLE */

                .news-card h2 {
                    display: -webkit-box;
                    -webkit-line-clamp: 3;
                    -webkit-box-orient: vertical;
                    overflow: hidden;
                    color: #0f172a;
                    font-size: 19px;
                    line-height: 1.4;
                    margin: 0 0 12px;
                }

                /* DESCRIPTION */

                .news-description {
                    display: -webkit-box;
                    -webkit-line-clamp: 3;
                    -webkit-box-orient: vertical;
                    overflow: hidden;
                    color: #64748b;
                    font-size: 13px;
                    line-height: 1.7;
                    margin: 0;
                }

                /* SOURCE / DATE */

                .news-meta {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 10px;
                    margin-top: 18px;
                    padding-top: 14px;
                    border-top:
                        1px solid #f1f5f9;
                    color: #64748b;
                    font-size: 11px;
                }

                .news-meta span {
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }

                /* FOOTER */

                .news-card-footer {
                    margin-top: auto;
                    padding-top: 17px;
                    display: flex;
                    justify-content: space-between;
                    border-top:
                        1px solid #e2e8f0;
                    color: #2563eb;
                    font-size: 12px;
                    font-weight: 700;
                }

                /* EMPTY */

                .empty-news {
                    padding: 70px 20px;
                    text-align: center;
                    background: white;
                    border: 1px solid #e2e8f0;
                    border-radius: 14px;
                }

                .empty-icon {
                    font-size: 45px;
                }

                .empty-news h2 {
                    color: #0f172a;
                }

                .empty-news p {
                    color: #64748b;
                }

                .empty-news button {
                    padding: 10px 16px;
                    border: none;
                    border-radius: 8px;
                    background: #2563eb;
                    color: white;
                    cursor: pointer;
                    font-weight: 700;
                }

                /* TABLET */

                @media (max-width: 1000px) {

                    .news-grid {
                        grid-template-columns:
                            repeat(2, minmax(0, 1fr));
                    }
                }

                /* MOBILE */

                @media (max-width: 700px) {

                    .news-page {
                        padding: 30px 4%;
                    }

                    .news-header {
                        flex-direction: column;
                        align-items: flex-start;
                    }

                    .refresh-button {
                        width: 100%;
                    }

                    .filter-row {
                        flex-direction: column;
                        align-items: stretch;
                    }

                    .sort-group {
                        width: 100%;
                    }

                    .news-grid {
                        grid-template-columns: 1fr;
                    }

                    .result-bar {
                        align-items: flex-start;
                        gap: 10px;
                        flex-direction: column;
                    }

                    .news-image-container {
                        height: 210px;
                    }

                    .news-error-card {
                        padding: 28px 20px;
                    }

                    .news-error-card h1 {
                        font-size: 24px;
                    }
                }

            `}</style>

        </div>
    );
}

export default News;