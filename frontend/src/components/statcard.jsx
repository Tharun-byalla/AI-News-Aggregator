import "../styles/dashboard.css";

function StatCard({ title, value, icon }) {
    return (
        <div className="card">

            <h3>{icon} {title}</h3>

            <h1>{value}</h1>

        </div>
    );
}

export default StatCard;