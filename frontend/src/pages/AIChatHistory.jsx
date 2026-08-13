import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import Sidebar from "../components/Sidebar";

function AIChatHistory() {

    const navigate = useNavigate();

    const [chats, setChats] = useState([]);

    const [loading, setLoading] = useState(true);

    const [deleting, setDeleting] = useState(null);

    const [error, setError] = useState("");

    // ============================================================
    // CHECK TOKEN
    // ============================================================

    const getToken = () => {
        return (
            localStorage.getItem("access_token") ||
            localStorage.getItem("access")
        );
    };

    // ============================================================
    // LOAD CHAT HISTORY
    // ============================================================

    useEffect(() => {
        loadChatHistory();
    }, []);

    const loadChatHistory = async () => {

        const token = getToken();

        if (!token) {
            navigate("/login");
            return;
        }

        try {

            setLoading(true);

            setError("");

            const response = await api.get(
                "/api/ai-chat/history/"
            );

            console.log(
                "AI Chat History:",
                response.data
            );

            const data =
                Array.isArray(response.data)
                    ? response.data
                    : response.data?.results || [];

            setChats(data);

        } catch (err) {

            console.error(
                "AI Chat History Error:",
                err.response?.data ||
                err.message
            );

            setError(
                err.customMessage ||
                err.response?.data?.detail ||
                err.response?.data?.error ||
                "Unable to load AI chat history. Please try again."
            );

        } finally {

            setLoading(false);
        }
    };

    // ============================================================
    // DELETE CHAT
    // ============================================================

    const deleteChat = async (chatId) => {

        const token = getToken();

        if (!token) {
            navigate("/login");
            return;
        }

        const confirmed = window.confirm(
            "Are you sure you want to delete this chat?"
        );

        if (!confirmed) {
            return;
        }

        try {

            setDeleting(chatId);

            setError("");

            await api.delete(
                `/api/ai-chat/${chatId}/`
            );

            setChats((previousChats) =>
                previousChats.filter(
                    (chat) =>
                        chat.id !== chatId
                )
            );

        } catch (err) {

            console.error(
                "Delete chat error:",
                err.response?.data ||
                err.message
            );

            alert(
                err.customMessage ||
                err.response?.data?.error ||
                err.response?.data?.detail ||
                "Unable to delete chat. Please try again."
            );

        } finally {

            setDeleting(null);
        }
    };

    // ============================================================
    // OPEN ARTICLE
    // ============================================================

    const openArticle = (chat) => {

        if (!chat.news) {
            return;
        }

        const newsId =
            typeof chat.news === "object"
                ? chat.news?.id
                : chat.news;

        if (newsId) {
            navigate(`/news/${newsId}`);
        }
    };

    // ============================================================
    // FORMAT DATE
    // ============================================================

    const formatDate = (date) => {

        if (!date) {
            return "";
        }

        try {

            return new Date(
                date
            ).toLocaleString();

        } catch {

            return "";
        }
    };

    // ============================================================
    // LOADING
    // ============================================================

    if (loading) {

        return (
            <div className="chat-history-layout">

                <Sidebar />

                <main className="chat-history-main">

                    <div className="loading-container">

                        <div className="spinner"></div>

                        <h2>
                            Loading AI Chat History...
                        </h2>

                        <p>
                            Fetching your conversations.
                        </p>

                    </div>

                </main>

                <style>{styles}</style>

            </div>
        );
    }

    // ============================================================
    // PAGE
    // ============================================================

    return (
        <div className="chat-history-layout">

            <Sidebar />

            <main className="chat-history-main">

                <div className="chat-history-container">

                    {/* ==================================================
                        HEADER
                    ================================================== */}

                    <div className="page-header">

                        <div>

                            <span className="page-label">
                                ARTIFICIAL INTELLIGENCE
                            </span>

                            <h1>
                                AI Chat History
                            </h1>

                            <p>
                                View your previous conversations
                                about news articles.
                            </p>

                        </div>

                        <button
                            className="refresh-button"
                            onClick={loadChatHistory}
                            disabled={loading}
                        >
                            🔄 Refresh
                        </button>

                    </div>

                    {/* ==================================================
                        ERROR
                    ================================================== */}

                    {error && (

                        <div className="error-card">

                            <div>
                                ⚠️
                            </div>

                            <div>
                                <strong>
                                    Something went wrong
                                </strong>

                                <p>
                                    {error}
                                </p>
                            </div>

                            <button
                                onClick={loadChatHistory}
                            >
                                Try Again
                            </button>

                        </div>
                    )}

                    {/* ==================================================
                        CHAT COUNT
                    ================================================== */}

                    {!error &&
                        chats.length > 0 && (

                            <div className="chat-count">

                                <span>
                                    💬 Conversations
                                </span>

                                <strong>
                                    {chats.length}
                                </strong>

                            </div>
                        )}

                    {/* ==================================================
                        EMPTY
                    ================================================== */}

                    {!error &&
                        chats.length === 0 && (

                            <div className="empty-card">

                                <div className="empty-icon">
                                    💬
                                </div>

                                <h2>
                                    No AI Chat History
                                </h2>

                                <p>
                                    You haven't started any
                                    conversations about news
                                    articles yet.
                                </p>

                                <button
                                    className="primary-button"
                                    onClick={() =>
                                        navigate("/news")
                                    }
                                >
                                    Explore News →
                                </button>

                            </div>
                        )}

                    {/* ==================================================
                        CHAT LIST
                    ================================================== */}

                    {chats.length > 0 && (

                        <div className="chat-list">

                            {chats.map((chat) => {

                                const news =
                                    typeof chat.news ===
                                        "object"
                                        ? chat.news
                                        : null;

                                const articleTitle =
                                    news?.title ||
                                    chat.news_title ||
                                    "News Article";

                                return (

                                    <article
                                        className="chat-card"
                                        key={chat.id}
                                    >

                                        {/* ==================================
                                            ARTICLE HEADER
                                        ================================== */}

                                        <div className="chat-card-header">

                                            <div className="article-info">

                                                <div className="article-icon">
                                                    📰
                                                </div>

                                                <div>

                                                    <span className="article-label">
                                                        NEWS ARTICLE
                                                    </span>

                                                    <h2>
                                                        {articleTitle}
                                                    </h2>

                                                </div>

                                            </div>

                                            <button
                                                className="delete-button"
                                                onClick={() =>
                                                    deleteChat(
                                                        chat.id
                                                    )
                                                }
                                                disabled={
                                                    deleting ===
                                                    chat.id
                                                }
                                            >

                                                {deleting ===
                                                    chat.id
                                                    ? "Deleting..."
                                                    : "🗑 Delete"}

                                            </button>

                                        </div>

                                        {/* ==================================
                                            DATE
                                        ================================== */}

                                        {chat.created_at && (

                                            <div className="chat-date">

                                                🕒{" "}

                                                {formatDate(
                                                    chat.created_at
                                                )}

                                            </div>
                                        )}

                                        {/* ==================================
                                            QUESTION
                                        ================================== */}

                                        <div className="message question">

                                            <div className="message-label">

                                                <span className="message-icon question-icon">
                                                    ❓
                                                </span>

                                                <strong>
                                                    Your Question
                                                </strong>

                                            </div>

                                            <p>
                                                {chat.question ||
                                                    "No question available."}
                                            </p>

                                        </div>

                                        {/* ==================================
                                            ANSWER
                                        ================================== */}

                                        <div className="message answer">

                                            <div className="message-label">

                                                <span className="message-icon answer-icon">
                                                    🤖
                                                </span>

                                                <strong>
                                                    AI Answer
                                                </strong>

                                            </div>

                                            <p>
                                                {chat.answer ||
                                                    "No answer available."}
                                            </p>

                                        </div>

                                        {/* ==================================
                                            OPEN ARTICLE
                                        ================================== */}

                                        {(news?.id ||
                                            chat.news) && (

                                                <button
                                                    className="article-button"
                                                    onClick={() =>
                                                        openArticle(
                                                            chat
                                                        )
                                                    }
                                                >
                                                    📖 Open Article →
                                                </button>
                                            )}

                                    </article>
                                );
                            })}

                        </div>
                    )}

                </div>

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

.chat-history-layout {
    min-height: 100vh;
    background: #f8fafc;
}

.chat-history-main {
    margin-left: 250px;
    min-height: 100vh;
    padding: 40px;
}

.chat-history-container {
    max-width: 1100px;
    margin: 0 auto;
}

/* ============================================================
   HEADER
============================================================ */

.page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 20px;
    margin-bottom: 30px;
}

.page-label {
    color: #7c3aed;
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 2px;
}

.page-header h1 {
    margin: 8px 0;
    color: #0f172a;
    font-size: 34px;
}

.page-header p {
    margin: 0;
    color: #64748b;
}

.refresh-button {
    border: none;
    background: #7c3aed;
    color: white;
    padding: 12px 18px;
    border-radius: 10px;
    font-weight: 700;
    cursor: pointer;
}

.refresh-button:hover {
    background: #6d28d9;
}

.refresh-button:disabled {
    opacity: 0.6;
    cursor: not-allowed;
}

/* ============================================================
   ERROR
============================================================ */

.error-card {
    display: flex;
    align-items: center;
    gap: 14px;
    margin-bottom: 20px;
    padding: 15px;
    background: #fef2f2;
    border: 1px solid #fecaca;
    color: #991b1b;
    border-radius: 10px;
}

.error-card p {
    margin: 4px 0 0;
    font-size: 13px;
}

.error-card button {
    margin-left: auto;
    border: none;
    background: #dc2626;
    color: white;
    padding: 8px 13px;
    border-radius: 7px;
    font-size: 12px;
    font-weight: 700;
    cursor: pointer;
}

.error-card button:hover {
    background: #b91c1c;
}

/* ============================================================
   COUNT
============================================================ */

.chat-count {
    display: inline-flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 20px;
    padding: 10px 15px;
    background: #ede9fe;
    color: #6d28d9;
    border-radius: 20px;
    font-size: 13px;
    font-weight: 700;
}

.chat-count strong {
    background: #7c3aed;
    color: white;
    padding: 3px 9px;
    border-radius: 15px;
}

/* ============================================================
   CHAT LIST
============================================================ */

.chat-list {
    display: flex;
    flex-direction: column;
    gap: 20px;
}

.chat-card {
    background: white;
    border: 1px solid #e2e8f0;
    border-radius: 18px;
    padding: 25px;
    transition: 0.2s;
}

.chat-card:hover {
    border-color: #c4b5fd;
    box-shadow:
        0 10px 30px
        rgba(15, 23, 42, 0.08);
}

/* ============================================================
   CARD HEADER
============================================================ */

.chat-card-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 20px;
}

.article-info {
    display: flex;
    align-items: center;
    gap: 13px;
    min-width: 0;
}

.article-icon {
    width: 48px;
    height: 48px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #ede9fe;
    border-radius: 12px;
    font-size: 22px;
}

.article-label {
    color: #7c3aed;
    font-size: 10px;
    font-weight: 800;
    letter-spacing: 1.3px;
}

.article-info h2 {
    margin: 5px 0 0;
    color: #0f172a;
    font-size: 18px;
    line-height: 1.4;
}

/* ============================================================
   DELETE
============================================================ */

.delete-button {
    border: 1px solid #fecaca;
    background: #fef2f2;
    color: #dc2626;
    padding: 9px 13px;
    border-radius: 8px;
    font-size: 12px;
    font-weight: 700;
    cursor: pointer;
    white-space: nowrap;
}

.delete-button:hover {
    background: #fee2e2;
}

.delete-button:disabled {
    opacity: 0.6;
    cursor: not-allowed;
}

/* ============================================================
   DATE
============================================================ */

.chat-date {
    margin-top: 15px;
    color: #94a3b8;
    font-size: 12px;
}

/* ============================================================
   MESSAGE
============================================================ */

.message {
    margin-top: 18px;
    padding: 18px;
    border-radius: 12px;
}

.message-label {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 10px;
    color: #334155;
    font-size: 13px;
}

.message-icon {
    width: 30px;
    height: 30px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 8px;
}

.question-icon {
    background: #dbeafe;
}

.answer-icon {
    background: #ede9fe;
}

.message p {
    margin: 0;
    color: #475569;
    line-height: 1.7;
    white-space: pre-line;
}

.question {
    background: #f8fafc;
    border: 1px solid #e2e8f0;
}

.answer {
    background: #faf5ff;
    border: 1px solid #e9d5ff;
}

/* ============================================================
   ARTICLE BUTTON
============================================================ */

.article-button {
    margin-top: 18px;
    border: none;
    background: #7c3aed;
    color: white;
    padding: 10px 15px;
    border-radius: 8px;
    font-size: 12px;
    font-weight: 700;
    cursor: pointer;
}

.article-button:hover {
    background: #6d28d9;
}

/* ============================================================
   EMPTY
============================================================ */

.empty-card {
    background: white;
    border: 1px dashed #cbd5e1;
    border-radius: 18px;
    padding: 70px 25px;
    text-align: center;
}

.empty-icon {
    font-size: 55px;
    margin-bottom: 15px;
}

.empty-card h2 {
    color: #334155;
    margin: 10px 0;
}

.empty-card p {
    color: #64748b;
    max-width: 500px;
    margin: 0 auto 22px;
    line-height: 1.6;
}

.primary-button {
    border: none;
    background: #7c3aed;
    color: white;
    padding: 12px 20px;
    border-radius: 9px;
    font-weight: 700;
    cursor: pointer;
}

.primary-button:hover {
    background: #6d28d9;
}

/* ============================================================
   LOADING
============================================================ */

.loading-container {
    min-height: 70vh;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    text-align: center;
}

.loading-container h2 {
    color: #0f172a;
    margin: 20px 0 8px;
}

.loading-container p {
    color: #64748b;
}

.spinner {
    width: 45px;
    height: 45px;
    border: 4px solid #ddd6fe;
    border-top-color: #7c3aed;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
}

@keyframes spin {
    to {
        transform: rotate(360deg);
    }
}

/* ============================================================
   RESPONSIVE
============================================================ */

@media (max-width: 800px) {

    .chat-history-main {
        margin-left: 70px;
        padding: 25px 18px;
    }

    .page-header {
        align-items: flex-start;
        flex-direction: column;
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
}

@media (max-width: 600px) {

    .chat-card {
        padding: 18px;
    }

    .chat-card-header {
        flex-direction: column;
    }

    .delete-button {
        width: 100%;
    }

    .article-info {
        align-items: flex-start;
    }

    .article-info h2 {
        font-size: 16px;
    }

    .page-header h1 {
        font-size: 28px;
    }
}

`;

export default AIChatHistory;