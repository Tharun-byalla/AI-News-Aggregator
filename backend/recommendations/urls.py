from django.urls import path

from .views import (
    RecommendationListAPIView,
    GenerateRecommendationsAPIView,
    MarkRecommendationReadAPIView,
)


urlpatterns = [
    path(
        "",
        RecommendationListAPIView.as_view(),
        name="recommendation-list",
    ),

    path(
        "generate/",
        GenerateRecommendationsAPIView.as_view(),
        name="recommendation-generate",
    ),

    path(
        "<int:pk>/read/",
        MarkRecommendationReadAPIView.as_view(),
        name="recommendation-read",
    ),
]

