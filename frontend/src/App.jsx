import React from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

// ============================================================
// AUTH
// ============================================================

import Login from "./pages/Login";
import Register from "./pages/Register";

// ============================================================
// DASHBOARD
// ============================================================

import Dashboard from "./pages/Dashboard";

// ============================================================
// NEWS
// ============================================================

import News from "./pages/News";
import NewsDetails from "./pages/NewsDetails";

// ============================================================
// OTHER PAGES
// ============================================================

import Recommendations from "./pages/Recommendations";
import Bookmarks from "./pages/Bookmarks";
import History from "./pages/History";
import Profile from "./pages/Profile";
import Notifications from "./pages/Notifications";

// ============================================================
// AI CHAT
// ============================================================

import Chat from "./pages/Chat";
import AIChatHistory from "./pages/AIChatHistory";

// ============================================================
// 404 PAGE
// ============================================================

function NotFound() {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        background: "#0f172a",
        color: "white",
        textAlign: "center",
        padding: "30px",
      }}
    >
      <h1
        style={{
          fontSize: "70px",
          margin: 0,
        }}
      >
        404
      </h1>

      <h2>Page Not Found</h2>

      <p
        style={{
          color: "#94a3b8",
          marginBottom: "25px",
        }}
      >
        The page you are looking for does not exist.
      </p>

      <button
        onClick={() => {
          window.location.href = "/dashboard";
        }}
        style={{
          padding: "12px 20px",
          border: "none",
          borderRadius: "8px",
          background: "#2563eb",
          color: "white",
          cursor: "pointer",
          fontWeight: "700",
        }}
      >
        Go to Dashboard
      </button>
    </div>
  );
}

// ============================================================
// APP
// ============================================================

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* ==================================================
            ROOT
        ================================================== */}

        <Route
          path="/"
          element={
            <Navigate
              to="/dashboard"
              replace
            />
          }
        />

        {/* ==================================================
            AUTH
        ================================================== */}

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/register"
          element={<Register />}
        />

        {/* ==================================================
            DASHBOARD
        ================================================== */}

        <Route
          path="/dashboard"
          element={<Dashboard />}
        />

        {/* ==================================================
            NEWS
        ================================================== */}

        <Route
          path="/news"
          element={<News />}
        />

        <Route
          path="/news/:id"
          element={<NewsDetails />}
        />

        {/* ==================================================
            RECOMMENDATIONS
        ================================================== */}

        <Route
          path="/recommendations"
          element={<Recommendations />}
        />

        {/* ==================================================
            BOOKMARKS
        ================================================== */}

        <Route
          path="/bookmarks"
          element={<Bookmarks />}
        />

        {/* ==================================================
            READING HISTORY
        ================================================== */}

        <Route
          path="/history"
          element={<History />}
        />

        {/* ==================================================
            NOTIFICATIONS
        ================================================== */}

        <Route
          path="/notifications"
          element={<Notifications />}
        />

        {/* ==================================================
            PROFILE
        ================================================== */}

        <Route
          path="/profile"
          element={<Profile />}
        />

        {/* ==================================================
            AI CHAT
        ================================================== */}

        <Route
          path="/chat"
          element={<Chat />}
        />

        <Route
          path="/chat/:id"
          element={<Chat />}
        />

        {/* ==================================================
            AI CHAT HISTORY
        ================================================== */}

        <Route
          path="/ai-chat-history"
          element={<AIChatHistory />}
        />

        {/* ==================================================
            404
        ================================================== */}

        <Route
          path="*"
          element={<NotFound />}
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;

