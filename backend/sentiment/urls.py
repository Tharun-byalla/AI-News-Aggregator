from django.urls import path

from .views import SentimentAPIView


urlpatterns = [
    path(
        "",
        SentimentAPIView.as_view(),
        name="sentiment"
    ),
]

