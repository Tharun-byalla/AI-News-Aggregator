from django.urls import path
from .views import NewsSummaryAPIView

urlpatterns = [
    path("", NewsSummaryAPIView.as_view(), name="news-summary"),
]