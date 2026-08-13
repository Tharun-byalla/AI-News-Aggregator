from django.urls import path

from .views import (
    NewsSummaryAPIView,
    NewsExplanationAPIView,
    NewsSentimentAPIView,
    NewsKeywordsAPIView,
    NewsCategorizationAPIView,
)


urlpatterns = [

    path(
        "summary/",
        NewsSummaryAPIView.as_view(),
        name="ai-summary"
    ),

    path(
        "explanation/",
        NewsExplanationAPIView.as_view(),
        name="ai-explanation"
    ),

    path(
        "sentiment/",
        NewsSentimentAPIView.as_view(),
        name="ai-sentiment"
    ),

    path(
        "keywords/",
        NewsKeywordsAPIView.as_view(),
        name="ai-keywords"
    ),

    path(
        "categorize/",
        NewsCategorizationAPIView.as_view(),
        name="ai-categorization"
    ),

]