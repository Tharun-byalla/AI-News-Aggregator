import api from "../api/axios";

export const getNews = async () => {
    const response = await api.get("news/");
    return response.data;
};