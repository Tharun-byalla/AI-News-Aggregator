from django.urls import path
from .views import KeywordAPIView

urlpatterns = [
    path("", KeywordAPIView.as_view(), name="keyword-extraction"),
]