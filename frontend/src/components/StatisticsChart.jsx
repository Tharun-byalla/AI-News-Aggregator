import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    CartesianGrid,
} from "recharts";

function StatisticsChart({ dashboard }) {

    const data = [
        {
            name: "Users",
            value: dashboard.total_users,
        },
        {
            name: "News",
            value: dashboard.total_news,
        },
        {
            name: "Bookmarks",
            value: dashboard.total_bookmarks,
        },
        {
            name: "History",
            value: dashboard.total_reading_history,
        },
        {
            name: "Recommendations",
            value: dashboard.total_recommendations,
        },
    ];

    return (
        <div
            style={{
                background: "#fff",
                padding: "20px",
                borderRadius: "10px",
                boxShadow: "0 2px 8px rgba(0,0,0,.1)",
            }}
        >
            <h2>Platform Statistics</h2>

            <ResponsiveContainer width="100%" height={350}>
                <BarChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" />

                    <XAxis dataKey="name" />

                    <YAxis />

                    <Tooltip />

                    <Bar dataKey="value" fill="#2563EB" />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}

export default StatisticsChart;