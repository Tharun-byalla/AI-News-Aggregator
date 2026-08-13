import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

const API_BASE_URL = "http://127.0.0.1:8000";

function Chat() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [article, setArticle] = useState(null);
    const [messages, setMessages] = useState([]);

    const [question, setQuestion] = useState("");

    const [articleLoading, setArticleLoading] = useState(true);
    const [historyLoading, setHistoryLoading] = useState(true);
    const [chatLoading, setChatLoading] = useState(false);

    const [deletingId, setDeletingId] = useState(null);
    const [clearingHistory, setClearingHistory] = useState(false);

    const [error, setError] = useState("");

    // ============================================================
    // GET ACCESS TOKEN
    // ============================================================

    const getToken = () => {
        return (
            localStorage.getItem("access_token") ||
            localStorage.getItem("access")
        );
    };

    // ============================================================
    // HANDLE AUTHENTICATION ERROR
    // ============================================================

    const handleUnauthorized = () => {
        localStorage.removeItem("access_token");
        localStorage.removeItem("access");

        navigate("/login");
    };

    // ============================================================
    // FETCH ARTICLE
    // ============================================================

    useEffect(() => {
        if (!id) {
            setError("No news article selected.");
            setArticleLoading(false);
            return;
        }

        fetchArticle();
    }, [id]);

    const fetchArticle = async () => {
        const token = getToken();

        if (!token) {
            setError("Please login first.");
            setArticleLoading(false);
            return;
        }

        try {
            setArticleLoading(true);
            setError("");

            const response = await fetch(
                `${API_BASE_URL}/api/news/${id}/`,
                {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (response.status === 401) {
                handleUnauthorized();
                return;
            }

            const contentType =
                response.headers.get("content-type") || "";

            if (!contentType.includes("application/json")) {
                throw new Error(
                    "Django returned HTML instead of JSON while loading the article."
                );
            }

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.detail ||
                    data.error ||
                    "Unable to load article."
                );
            }

            setArticle(data);

        } catch (err) {
            console.error("Article Error:", err);
            setError(err.message);
        } finally {
            setArticleLoading(false);
        }
    };

    // ============================================================
    // LOAD ARTICLE CHAT HISTORY
    // ============================================================

    useEffect(() => {
        if (id) {
            fetchChatHistory();
        }
    }, [id]);

    const fetchChatHistory = async () => {
        const token = getToken();

        if (!token) {
            setHistoryLoading(false);
            return;
        }

        try {
            setHistoryLoading(true);

            const response = await fetch(
                `${API_BASE_URL}/api/ai-chat/history/${id}/`,
                {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                }
            );

            if (response.status === 401) {
                handleUnauthorized();
                return;
            }

            const contentType =
                response.headers.get("content-type") || "";

            if (!contentType.includes("application/json")) {
                throw new Error(
                    "Chat history API returned HTML instead of JSON."
                );
            }

            const data = await response.json();

            if (response.status === 404) {
                setMessages([]);
                return;
            }

            if (!response.ok) {
                throw new Error(
                    data.detail ||
                    data.error ||
                    "Unable to load chat history."
                );
            }

            const history = Array.isArray(data)
                ? data
                : data.results ||
                data.history ||
                [];

            setMessages(
                history.map((item) => ({
                    id: item.id,
                    question: item.question || "",
                    answer: item.answer || "",
                    created_at: item.created_at || "",
                }))
            );

        } catch (err) {
            console.error(
                "Chat History Error:",
                err
            );

            setError(err.message);
            setMessages([]);

        } finally {
            setHistoryLoading(false);
        }
    };

    // ============================================================
    // ASK AI
    // ============================================================

    const askQuestion = async (e) => {
        e.preventDefault();

        const token = getToken();

        if (!token) {
            navigate("/login");
            return;
        }

        if (!article) {
            setError(
                "Article is not loaded yet."
            );
            return;
        }

        if (!question.trim()) {
            setError(
                "Please enter a question."
            );
            return;
        }

        const currentQuestion =
            question.trim();

        setError("");
        setChatLoading(true);

        try {
            const response = await fetch(
                `${API_BASE_URL}/api/ai-chat/`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json",

                        Authorization:
                            `Bearer ${token}`,
                    },

                    body: JSON.stringify({
                        news_id: article.id,

                        content:
                            article.content ||
                            article.description ||
                            article.title ||
                            "",

                        question:
                            currentQuestion,
                    }),
                }
            );

            if (response.status === 401) {
                handleUnauthorized();
                return;
            }

            const contentType =
                response.headers.get(
                    "content-type"
                ) || "";

            if (
                !contentType.includes(
                    "application/json"
                )
            ) {
                throw new Error(
                    "Django returned HTML instead of JSON."
                );
            }

            const data =
                await response.json();

            if (!response.ok) {
                throw new Error(
                    data.error ||
                    data.detail ||
                    data.details ||
                    "Failed to get AI response."
                );
            }

            setMessages(
                (previousMessages) => [
                    ...previousMessages,

                    {
                        id:
                            data.id ||
                            Date.now(),

                        question:
                            data.question ||
                            currentQuestion,

                        answer:
                            data.answer ||
                            "No answer returned.",

                        created_at:
                            data.created_at ||
                            new Date()
                                .toISOString(),
                    },
                ]
            );

            setQuestion("");

        } catch (err) {
            console.error(
                "AI Chat Error:",
                err
            );

            setError(
                err.message ||
                "Unable to get AI answer."
            );

        } finally {
            setChatLoading(false);
        }
    };

    // ============================================================
    // DELETE ONE CHAT
    // ============================================================

    const deleteChat = async (chatId) => {
        if (!chatId) {
            return;
        }

        const confirmed =
            window.confirm(
                "Delete this question and AI answer?"
            );

        if (!confirmed) {
            return;
        }

        const token = getToken();

        if (!token) {
            navigate("/login");
            return;
        }

        try {
            setDeletingId(chatId);
            setError("");

            const response = await fetch(
                `${API_BASE_URL}/api/ai-chat/${chatId}/`,
                {
                    method: "DELETE",

                    headers: {
                        Authorization:
                            `Bearer ${token}`,
                    },
                }
            );

            if (response.status === 401) {
                handleUnauthorized();
                return;
            }

            const contentType =
                response.headers.get(
                    "content-type"
                ) || "";

            if (
                !contentType.includes(
                    "application/json"
                )
            ) {
                throw new Error(
                    "Delete API returned HTML instead of JSON."
                );
            }

            const data =
                await response.json();

            if (!response.ok) {
                throw new Error(
                    data.error ||
                    data.detail ||
                    "Unable to delete chat."
                );
            }

            // Remove from React immediately.
            setMessages(
                (previousMessages) =>
                    previousMessages.filter(
                        (message) =>
                            message.id !== chatId
                    )
            );

        } catch (err) {
            console.error(
                "Delete Chat Error:",
                err
            );

            setError(
                err.message ||
                "Unable to delete chat."
            );

        } finally {
            setDeletingId(null);
        }
    };

    // ============================================================
    // CLEAR ALL CHAT HISTORY FOR ARTICLE
    // ============================================================

    const clearArticleHistory = async () => {
        if (!id) {
            return;
        }

        if (messages.length === 0) {
            return;
        }

        const confirmed =
            window.confirm(
                "Delete ALL AI chat history for this article? This cannot be undone."
            );

        if (!confirmed) {
            return;
        }

        const token = getToken();

        if (!token) {
            navigate("/login");
            return;
        }

        try {
            setClearingHistory(true);
            setError("");

            const response = await fetch(
                `${API_BASE_URL}/api/ai-chat/history/${id}/clear/`,
                {
                    method: "DELETE",

                    headers: {
                        Authorization:
                            `Bearer ${token}`,
                    },
                }
            );

            if (response.status === 401) {
                handleUnauthorized();
                return;
            }

            const contentType =
                response.headers.get(
                    "content-type"
                ) || "";

            if (
                !contentType.includes(
                    "application/json"
                )
            ) {
                throw new Error(
                    "Clear history API returned HTML instead of JSON."
                );
            }

            const data =
                await response.json();

            if (!response.ok) {
                throw new Error(
                    data.error ||
                    data.detail ||
                    "Unable to clear chat history."
                );
            }

            // Clear the current React view.
            setMessages([]);

        } catch (err) {
            console.error(
                "Clear History Error:",
                err
            );

            setError(
                err.message ||
                "Unable to clear chat history."
            );

        } finally {
            setClearingHistory(false);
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
    // ARTICLE LOADING
    // ============================================================

    if (articleLoading) {
        return (
            <div className="chat-page-center">

                <div className="loading-card">

                    <div className="big-spinner"></div>

                    <h2>
                        Loading Article...
                    </h2>

                    <p>
                        Please wait.
                    </p>

                </div>

                <style>{styles}</style>
            </div>
        );
    }

    // ============================================================
    // ARTICLE ERROR
    // ============================================================

    if (error && !article) {
        return (
            <div className="chat-page-center">

                <div className="error-card">

                    <div className="error-icon">
                        ⚠️
                    </div>

                    <h2>
                        Unable to Open AI Chat
                    </h2>

                    <p>
                        {error}
                    </p>

                    <button
                        onClick={() =>
                            navigate("/news")
                        }
                    >
                        ← Back to News
                    </button>

                </div>

                <style>{styles}</style>
            </div>
        );
    }

    // ============================================================
    // MAIN PAGE
    // ============================================================

    return (
        <div className="chat-page">

            {/* ==================================================
                HEADER
            ================================================== */}

            <div className="chat-header">

                <button
                    className="back-button"
                    onClick={() =>
                        navigate(
                            `/news/${id}`
                        )
                    }
                >
                    ← Back to Article
                </button>

                <div className="header-content">

                    <div>

                        <span className="ai-label">
                            AI NEWS ASSISTANT
                        </span>

                        <h1>
                            🤖 AI News Chat
                        </h1>

                        <p>
                            Ask questions about
                            this article.
                        </p>

                    </div>

                    <div className="ai-icon">
                        🤖
                    </div>

                </div>

            </div>

            {/* ==================================================
                ARTICLE
            ================================================== */}

            {article && (
                <div className="article-card">

                    {article.image_url && (
                        <img
                            src={
                                article.image_url
                            }
                            alt={
                                article.title ||
                                "News"
                            }
                            className="article-image"
                        />
                    )}

                    <div className="article-info">

                        <div className="article-meta">

                            <span className="category">
                                {article.category ||
                                    "News"}
                            </span>

                            <span className="source">
                                📰{" "}
                                {article.source ||
                                    "News Source"}
                            </span>

                        </div>

                        <h2>
                            {article.title}
                        </h2>

                        {article.description && (
                            <p>
                                {
                                    article.description
                                }
                            </p>
                        )}

                    </div>

                </div>
            )}

            {/* ==================================================
                HISTORY HEADER
            ================================================== */}

            <div className="history-header">

                <div>

                    <span className="section-label">
                        SAVED CONVERSATIONS
                    </span>

                    <h2>
                        Chat History
                    </h2>

                </div>

                {messages.length > 0 && (
                    <button
                        className="clear-history-button"
                        onClick={
                            clearArticleHistory
                        }
                        disabled={
                            clearingHistory
                        }
                    >
                        {clearingHistory
                            ? "Clearing..."
                            : "🧹 Clear Article Chat"}
                    </button>
                )}

            </div>

            {/* ==================================================
                HISTORY LOADING
            ================================================== */}

            {historyLoading && (
                <div className="status-card">

                    <div className="small-spinner"></div>

                    <span>
                        Loading saved chat history...
                    </span>

                </div>
            )}

            {/* ==================================================
                EMPTY
            ================================================== */}

            {!historyLoading &&
                messages.length === 0 && (
                    <div className="empty-chat">

                        <div className="empty-icon">
                            💬
                        </div>

                        <h3>
                            No saved conversations
                        </h3>

                        <p>
                            Ask your first question
                            about this article below.
                        </p>

                    </div>
                )}

            {/* ==================================================
                MESSAGES
            ================================================== */}

            {!historyLoading &&
                messages.length > 0 && (
                    <div className="messages-container">

                        {messages.map(
                            (message, index) => (
                                <div
                                    className="message-group"
                                    key={
                                        message.id ||
                                        index
                                    }
                                >

                                    {/* USER QUESTION */}

                                    <div className="user-message">

                                        <div className="message-top">

                                            <div className="message-label">
                                                👤 You
                                            </div>

                                            <button
                                                className="delete-button"
                                                onClick={() =>
                                                    deleteChat(
                                                        message.id
                                                    )
                                                }
                                                disabled={
                                                    deletingId ===
                                                    message.id
                                                }
                                            >
                                                {deletingId ===
                                                    message.id
                                                    ? "..."
                                                    : "🗑️"}
                                            </button>

                                        </div>

                                        <div className="message-text">
                                            {
                                                message.question
                                            }
                                        </div>

                                        {message.created_at && (
                                            <div className="message-date">
                                                {formatDate(
                                                    message.created_at
                                                )}
                                            </div>
                                        )}

                                    </div>

                                    {/* AI ANSWER */}

                                    <div className="ai-message">

                                        <div className="message-label">
                                            🤖 AI Assistant
                                        </div>

                                        <div className="message-text">
                                            {
                                                message.answer
                                            }
                                        </div>

                                    </div>

                                </div>
                            )
                        )}

                    </div>
                )}

            {/* ==================================================
                ERROR
            ================================================== */}

            {error && (
                <div className="error-message">
                    ⚠️ {error}
                </div>
            )}

            {/* ==================================================
                QUESTION FORM
            ================================================== */}

            <form
                className="question-form"
                onSubmit={askQuestion}
            >

                <input
                    type="text"
                    value={question}
                    onChange={(e) =>
                        setQuestion(
                            e.target.value
                        )
                    }
                    placeholder="Ask about this article..."
                    disabled={
                        chatLoading
                    }
                />

                <button
                    type="submit"
                    disabled={
                        chatLoading
                    }
                >
                    {chatLoading
                        ? "Thinking..."
                        : "Ask AI 🤖"}
                </button>

            </form>

            {/* ==================================================
                AI THINKING
            ================================================== */}

            {chatLoading && (
                <div className="status-card">

                    <div className="small-spinner"></div>

                    <span>
                        AI is analyzing the article...
                    </span>

                </div>
            )}

            <style>{styles}</style>

        </div>
    );
}

const styles = `

* {
    box-sizing: border-box;
}

.chat-page {
    min-height: 100vh;
    background: #0f172a;
    color: #f8fafc;
    padding: 35px 20px 70px;
}

/* ============================================================
   HEADER
============================================================ */

.chat-header {
    max-width: 1100px;
    margin: 0 auto 25px;
    padding: 25px 30px;
    background: #111827;
    border: 1px solid #334155;
    border-radius: 20px;
}

.back-button {
    border: none;
    background: transparent;
    color: #38bdf8;
    font-weight: 700;
    cursor: pointer;
    padding: 0;
    margin-bottom: 20px;
}

.back-button:hover {
    color: #7dd3fc;
}

.header-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.ai-label,
.section-label {
    color: #a78bfa;
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 2px;
}

.header-content h1 {
    margin: 8px 0;
    font-size: 32px;
}

.header-content p {
    color: #94a3b8;
    margin: 0;
}

.ai-icon {
    width: 65px;
    height: 65px;
    border-radius: 16px;
    background: #2e1065;
    display: flex;
    justify-content: center;
    align-items: center;
    font-size: 30px;
}

/* ============================================================
   ARTICLE
============================================================ */

.article-card {
    max-width: 1100px;
    margin: 0 auto 30px;
    padding: 20px;
    display: flex;
    gap: 25px;
    background: #111827;
    border: 1px solid #334155;
    border-radius: 20px;
}

.article-image {
    width: 260px;
    height: 180px;
    object-fit: cover;
    border-radius: 14px;
}

.article-info {
    flex: 1;
}

.article-meta {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 12px;
}

.category {
    background: #172554;
    color: #38bdf8;
    border-radius: 20px;
    padding: 6px 11px;
    font-size: 11px;
    font-weight: 800;
}

.source {
    color: #64748b;
    font-size: 13px;
}

.article-info h2 {
    margin: 0 0 12px;
    font-size: 25px;
    line-height: 1.4;
}

.article-info p {
    margin: 0;
    color: #94a3b8;
    line-height: 1.7;
}

/* ============================================================
   HISTORY HEADER
============================================================ */

.history-header {
    max-width: 1100px;
    margin: 0 auto 18px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 15px;
}

.history-header h2 {
    margin: 6px 0 0;
    font-size: 25px;
}

.clear-history-button {
    border: 1px solid #7f1d1d;
    background: #450a0a;
    color: #fca5a5;
    padding: 10px 15px;
    border-radius: 9px;
    cursor: pointer;
    font-weight: 800;
}

.clear-history-button:hover:not(:disabled) {
    background: #7f1d1d;
    color: white;
}

.clear-history-button:disabled {
    opacity: 0.6;
    cursor: not-allowed;
}

/* ============================================================
   STATUS
============================================================ */

.status-card {
    max-width: 1100px;
    margin: 0 auto 20px;
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 15px;
    border-radius: 12px;
    background: #172554;
    border: 1px solid #1e40af;
    color: #bae6fd;
}

/* ============================================================
   EMPTY
============================================================ */

.empty-chat {
    max-width: 1100px;
    margin: 0 auto 25px;
    padding: 50px 20px;
    text-align: center;
    background: #111827;
    border: 1px dashed #475569;
    border-radius: 18px;
}

.empty-icon {
    font-size: 45px;
}

.empty-chat h3 {
    margin: 12px 0 8px;
}

.empty-chat p {
    color: #64748b;
}

/* ============================================================
   MESSAGES
============================================================ */

.messages-container {
    max-width: 1100px;
    margin: 0 auto 25px;
    display: flex;
    flex-direction: column;
    gap: 20px;
}

.message-group {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.user-message {
    align-self: flex-end;
    width: min(80%, 750px);
    background: #1d4ed8;
    border-radius: 15px 15px 4px 15px;
    padding: 15px 18px;
}

.ai-message {
    align-self: flex-start;
    width: min(85%, 800px);
    background: #111827;
    border: 1px solid #334155;
    border-radius: 15px 15px 15px 4px;
    padding: 15px 18px;
}

.message-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.message-label {
    color: #cbd5e1;
    font-size: 12px;
    font-weight: 800;
    margin-bottom: 8px;
}

.delete-button {
    border: none;
    background: rgba(15, 23, 42, 0.35);
    color: white;
    width: 30px;
    height: 30px;
    border-radius: 7px;
    cursor: pointer;
}

.delete-button:hover:not(:disabled) {
    background: #991b1b;
}

.delete-button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
}

.message-text {
    color: #f8fafc;
    font-size: 14px;
    line-height: 1.75;
    white-space: pre-wrap;
}

.message-date {
    color: #93c5fd;
    font-size: 10px;
    margin-top: 8px;
}

/* ============================================================
   FORM
============================================================ */

.question-form {
    max-width: 1100px;
    margin: 0 auto;
    display: flex;
    gap: 10px;
    padding: 12px;
    background: #111827;
    border: 1px solid #334155;
    border-radius: 15px;
    position: sticky;
    bottom: 15px;
    box-shadow: 0 10px 35px rgba(0, 0, 0, 0.3);
}

.question-form input {
    flex: 1;
    min-width: 0;
    background: #0f172a;
    color: #f8fafc;
    border: 1px solid #475569;
    border-radius: 9px;
    padding: 13px 15px;
    outline: none;
}

.question-form input:focus {
    border-color: #38bdf8;
}

.question-form button {
    border: none;
    background: #2563eb;
    color: white;
    border-radius: 9px;
    padding: 13px 22px;
    font-weight: 800;
    cursor: pointer;
}

.question-form button:hover:not(:disabled) {
    background: #1d4ed8;
}

.question-form button:disabled {
    opacity: 0.6;
    cursor: not-allowed;
}

/* ============================================================
   ERROR
============================================================ */

.error-message {
    max-width: 1100px;
    margin: 15px auto;
    padding: 13px 15px;
    background: #450a0a;
    border: 1px solid #7f1d1d;
    border-radius: 10px;
    color: #fca5a5;
}

/* ============================================================
   LOADING
============================================================ */

.small-spinner {
    width: 19px;
    height: 19px;
    border: 3px solid #334155;
    border-top-color: #38bdf8;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
}

.big-spinner {
    width: 45px;
    height: 45px;
    border: 4px solid #334155;
    border-top-color: #38bdf8;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
}

@keyframes spin {
    to {
        transform: rotate(360deg);
    }
}

/* ============================================================
   CENTER ERROR / LOADING
============================================================ */

.chat-page-center {
    min-height: 80vh;
    background: #0f172a;
    color: #f8fafc;
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 30px;
}

.loading-card,
.error-card {
    width: min(500px, 100%);
    padding: 35px;
    text-align: center;
    background: #111827;
    border: 1px solid #334155;
    border-radius: 18px;
}

.loading-card h2,
.error-card h2 {
    margin-top: 20px;
}

.loading-card p,
.error-card p {
    color: #94a3b8;
}

.error-icon {
    font-size: 45px;
}

.error-card button {
    border: none;
    background: #2563eb;
    color: white;
    padding: 12px 20px;
    border-radius: 9px;
    cursor: pointer;
    font-weight: 700;
}

/* ============================================================
   MOBILE
============================================================ */

@media (max-width: 700px) {

    .chat-page {
        padding: 20px 12px 50px;
    }

    .header-content h1 {
        font-size: 25px;
    }

    .ai-icon {
        display: none;
    }

    .article-card {
        flex-direction: column;
    }

    .article-image {
        width: 100%;
        height: 220px;
    }

    .history-header {
        align-items: flex-start;
        flex-direction: column;
    }

    .clear-history-button {
        width: 100%;
    }

    .user-message,
    .ai-message {
        width: 100%;
    }

    .question-form {
        flex-direction: column;
    }

    .question-form button {
        width: 100%;
    }
}

`;

export default Chat;

