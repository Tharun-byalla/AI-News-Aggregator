from django.urls import path

from .views import (
    RecentNewsAPIView,
    NewsDetailAPIView,
)


urlpatterns = [
    # GET /api/news/
    path(
        "",
        RecentNewsAPIView.as_view(),
        name="news-list",
    ),

    # GET /api/news/recent/
    path(
        "recent/",
        RecentNewsAPIView.as_view(),
        name="recent-news",
    ),

    # GET /api/news/1/
    path(
        "<int:pk>/",
        NewsDetailAPIView.as_view(),
        name="news-detail",
    ),
]