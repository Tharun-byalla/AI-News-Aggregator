import axios from "axios";

const API_BASE_URL = "http://127.0.0.1:8000";

const api = axios.create({
    baseURL: API_BASE_URL,

    headers: {
        "Content-Type": "application/json",
    },
});

// ============================================================
// REQUEST INTERCEPTOR
// ============================================================

api.interceptors.request.use(
    (config) => {
        const token =
            localStorage.getItem("access_token") ||
            localStorage.getItem("access");

        if (token) {
            config.headers.Authorization =
                `Bearer ${token}`;
        }

        return config;
    },

    (error) => {
        return Promise.reject(error);
    }
);

// ============================================================
// RESPONSE INTERCEPTOR
// ============================================================

api.interceptors.response.use(
    (response) => {
        return response;
    },

    (error) => {

        // ====================================================
        // NETWORK ERROR
        // ====================================================

        if (!error.response) {

            error.customMessage =
                "Unable to connect to the server. Please check whether the Django server is running.";

            return Promise.reject(error);
        }

        const status =
            error.response.status;

        // ====================================================
        // 401 - UNAUTHORIZED
        // ====================================================

        if (status === 401) {

            localStorage.removeItem(
                "access_token"
            );

            localStorage.removeItem(
                "access"
            );

            localStorage.removeItem(
                "refresh"
            );

            error.customMessage =
                "Your session has expired. Please login again.";

            window.location.href =
                "/login";

            return Promise.reject(error);
        }

        // ====================================================
        // 403 - FORBIDDEN
        // ====================================================

        if (status === 403) {

            error.customMessage =
                "You do not have permission to perform this action.";

            return Promise.reject(error);
        }

        // ====================================================
        // 404 - NOT FOUND
        // ====================================================

        if (status === 404) {

            error.customMessage =
                "The requested resource was not found.";

            return Promise.reject(error);
        }

        // ====================================================
        // 400 - BAD REQUEST
        // ====================================================

        if (status === 400) {

            error.customMessage =
                error.response.data?.error ||
                error.response.data?.detail ||
                "Invalid request. Please check your information.";

            return Promise.reject(error);
        }

        // ====================================================
        // 500 - SERVER ERROR
        // ====================================================

        if (status >= 500) {

            error.customMessage =
                "The server encountered an error. Please try again later.";

            return Promise.reject(error);
        }

        return Promise.reject(error);
    }
);

export default api;