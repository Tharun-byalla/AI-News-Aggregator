from django.urls import path

from .views import NewsExplanationAPIView


urlpatterns = [
    path(
        "",
        NewsExplanationAPIView.as_view(),
        name="news-explanation",
    ),
]
