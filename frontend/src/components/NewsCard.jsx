import { useState } from "react";
import api from "../services/api";

import {
    FaBookmark,
    FaExternalLinkAlt,
    FaRobot,
    FaSmile,
    FaTags,
} from "react-icons/fa";

export default function NewsCard({ article, handleBookmark }) {

    const [summary, setSummary] = useState("");
    const [loading, setLoading] = useState(false);

    const handleAISummary = async () => {
        try {
            setLoading(true);

            const response = await api.post("ai/summary/", {
                content: article.content || article.description || article.title,
            });

            setSummary(response.data.summary);

        } catch (error) {
            console.log(error);
            alert("Unable to generate AI Summary");
        } finally {
            setLoading(false);
        }
    };

    const handleReadMore = async () => {
        try {
            await api.post("history/", {
                title: article.title,
                description: article.description,
                url: article.url,
                image: article.image_url,
                source: article.source,
                category: article.category || "General",
            });

            window.open(article.url, "_blank");
        } catch (error) {
            window.open(article.url, "_blank");
        }
    };

    return (
        <div
            style={{
                background: "#fff",
                borderRadius: "12px",
                overflow: "hidden",
                boxShadow: "0 5px 12px rgba(0,0,0,0.12)",
                marginBottom: "25px",
            }}
        >

            {article.image_url && (
                <img
                    src={article.image_url}
                    alt={article.title}
                    style={{
                        width: "100%",
                        height: "250px",
                        objectFit: "cover",
                    }}
                />
            )}

            <div style={{ padding: "20px" }}>

                <h2>{article.title}</h2>

                <p style={{ color: "gray" }}>
                    <b>{article.source}</b>
                </p>

                <p>{article.description}</p>

                <div
                    style={{
                        display: "flex",
                        gap: "12px",
                        flexWrap: "wrap",
                        marginTop: "20px",
                    }}
                >

                    <button onClick={() => handleBookmark(article)}>
                        <FaBookmark /> Bookmark
                    </button>

                    <button onClick={handleAISummary}>
                        <FaRobot />
                        {loading ? " Generating..." : " AI Summary"}
                    </button>

                    <button>
                        <FaSmile /> Sentiment
                    </button>

                    <button>
                        <FaTags /> Keywords
                    </button>

                    <button onClick={handleReadMore}>
                        <FaExternalLinkAlt /> Read Full Article
                    </button>

                </div>

                {summary && (
                    <div
                        style={{
                            marginTop: "20px",
                            background: "#eef6ff",
                            border: "1px solid #90caf9",
                            borderRadius: "10px",
                            padding: "15px",
                        }}
                    >
                        <h3>🤖 AI Summary</h3>

                        <p>{summary}</p>
                    </div>
                )}

            </div>

        </div>
    );
}