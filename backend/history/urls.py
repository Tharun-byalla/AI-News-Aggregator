from django.urls import path
from .views import (
    ReadingHistoryListCreateAPIView,
    ReadingHistoryDetailAPIView,
)


urlpatterns = [
    path(
        "",
        ReadingHistoryListCreateAPIView.as_view(),
        name="reading-history-list-create",
    ),

    path(
        "<int:pk>/",
        ReadingHistoryDetailAPIView.as_view(),
        name="reading-history-detail",
    ),
]